import { z } from 'zod';
import type {
  Vehicle,
  SearchResult,
  SupplierCode,
  VehicleImagery,
  MileagePolicy,
  VehiclePricingAdmin,
  Currency,
} from '@/types/index';
import { parseAcriss } from './acriss';

// ---------------------------------------------------------------------------
// T011: Internal Raw Types — never exported from types/index.ts
// Represents the shape of data after fast-xml-parser processes Turevweb XML
// ---------------------------------------------------------------------------

interface RawTurevwebVehicle {
  VehicleCode: string;
  RateCode: string;
  VehicleName: string;
  AcrissCode: string;
  SeatCount: string;            // XML delivers numbers as strings
  DoorCount: string;
  LuggageLarge: string;
  LuggageSmall: string;
  Transmission: string;
  AirCon: string;               // "true" | "false"
  FuelPolicy: string;
  CancellationPolicy: string;
  Images: { Image: string | string[] }; // XML array quirk
  NetRate: string;              // decimal string, e.g. "142.50"
  Currency: string;
  PickupDateTime: string;
  DropoffDateTime: string;
  PickupLocation: string;
  DropoffLocation: string;
  KmIncluded: string;           // "Unlimited" or numeric string
  MarkupAmountCents: number;    // computed by pricing engine before normalization
  CommissionPct: number;        // computed by pricing engine before normalization
}

// ---------------------------------------------------------------------------
// T015: SearchParamsSchema — Zod schema for API boundary validation
// Exact shape from specs/001-vehicle-type-system/data-model.md § Validation Schema
// ---------------------------------------------------------------------------

export const SearchParamsSchema = z.object({
  pickupLocationCode:  z.string().min(3).max(10),
  dropoffLocationCode: z.string().min(3).max(10),
  pickupDatetime:      z.string().datetime(),
  dropoffDatetime:     z.string().datetime(),
  driverAgeGroup:      z.enum(['18-25', '26-65', '65+']),
  currency:            z.enum(['EUR', 'USD', 'TRY']).default('EUR'),
});

export type SearchParams = z.infer<typeof SearchParamsSchema>;

// ---------------------------------------------------------------------------
// T029: Placeholder constant — defined here, not hardcoded inline
// ---------------------------------------------------------------------------

export const VEHICLE_IMAGE_PLACEHOLDER =
  'https://cdn.anex.com/assets/vehicle-placeholder.jpg';

// ---------------------------------------------------------------------------
// T018: deriveVehicleId — deterministic ID from supplier + vehicle + rate codes
// Per specs/001-vehicle-type-system/research.md § Decision 3
// ---------------------------------------------------------------------------

function deriveVehicleId(
  supplierCode: SupplierCode,
  vehicleCode: string,
  rateCode: string,
): string {
  return `${supplierCode}::${vehicleCode}::${rateCode}`;
}

// ---------------------------------------------------------------------------
// T019: normalizeImagery — handle XML array quirk, cap gallery at 4
// ---------------------------------------------------------------------------

function normalizeImagery(raw: RawTurevwebVehicle): VehicleImagery {
  const imageData = raw.Images?.Image;

  let allImages: string[];
  if (!imageData) {
    allImages = [];
  } else if (Array.isArray(imageData)) {
    allImages = imageData;
  } else {
    allImages = [imageData];
  }

  const primary = allImages[0] ?? VEHICLE_IMAGE_PLACEHOLDER;
  const gallery = allImages.slice(1, 5); // max 4 gallery images (indices 1–4)

  return { primary, gallery };
}

// ---------------------------------------------------------------------------
// T020: normalizeMileage — unlimited vs. numeric km per day
// ---------------------------------------------------------------------------

function normalizeMileage(kmIncluded: string): MileagePolicy {
  if (kmIncluded === 'Unlimited') {
    return { type: 'unlimited' };
  }
  return { type: 'limited', kmPerDay: Math.round(Number(kmIncluded)) };
}

// ---------------------------------------------------------------------------
// T021: toCents — the ONLY place parseFloat is permitted in this file
// ---------------------------------------------------------------------------

function toCents(decimalString: string): number {
  return Math.round(parseFloat(decimalString) * 100);
}

// ---------------------------------------------------------------------------
// T022: normalizeVehicle — compose all sub-functions into a Vehicle
// Always produces VehiclePricingAdmin with full pricing data.
// Never accepts a role parameter — role projection is projectPricing()'s job.
// ---------------------------------------------------------------------------

/**
 * Maps raw Turevweb XML-parsed data into a canonical Vehicle record.
 * Always produces VehiclePricingAdmin pricing — call projectPricing() before
 * sending the vehicle in an API response.
 *
 * @param raw - Raw vehicle record from fast-xml-parser
 * @param supplierCode - The supplier this record came from
 * @returns Vehicle with VehiclePricingAdmin pricing
 */
export function normalizeVehicle(raw: RawTurevwebVehicle, supplierCode: SupplierCode): Vehicle {
  const netRateCents = toCents(raw.NetRate);
  const markupAmountCents = raw.MarkupAmountCents ?? 0;
  const finalPriceCents = netRateCents + markupAmountCents;
  const currency = raw.Currency as Currency;

  const displayPrice = formatDisplayPrice(finalPriceCents, currency);

  const pricing: VehiclePricingAdmin = {
    role: 'ADMIN',
    finalPriceCents,
    displayPrice,
    currency,
    netRateCents,
    markupAmountCents,
    spreadCents: finalPriceCents - netRateCents,
  };

  const acriss = parseAcriss(raw.AcrissCode);

  return {
    id: deriveVehicleId(supplierCode, raw.VehicleCode, raw.RateCode),
    name: raw.VehicleName,
    supplier: {
      code: supplierCode,
      displayName: supplierDisplayName(supplierCode),
    },
    specs: {
      acrissCode: raw.AcrissCode,
      acriss,
      seats: parseInt(raw.SeatCount, 10),
      doors: parseInt(raw.DoorCount, 10),
      luggageLarge: parseInt(raw.LuggageLarge, 10),
      luggageSmall: parseInt(raw.LuggageSmall, 10),
      transmission: acriss.transmission,
      airConditioning: acriss.airConditioning,
      fuelPolicy: raw.FuelPolicy,
    },
    imagery: normalizeImagery(raw),
    mileage: normalizeMileage(raw.KmIncluded),
    cancellationPolicy: raw.CancellationPolicy,
    availability: {
      pickupLocationCode: raw.PickupLocation,
      dropoffLocationCode: raw.DropoffLocation,
      pickupDatetime: raw.PickupDateTime,
      dropoffDatetime: raw.DropoffDateTime,
    },
    pricing,
  };
}

// ---------------------------------------------------------------------------
// T023: assembleSearchResult — apply 50-vehicle cap, return SearchResult
// ---------------------------------------------------------------------------

/**
 * Assembles a SearchResult from normalized vehicles and failed supplier list.
 * Enforces the 50-vehicle cap (SC-007).
 *
 * @param vehicles - Normalized Vehicle array (may exceed 50)
 * @param failedSuppliers - Supplier codes that failed to respond
 * @returns SearchResult with vehicles capped at 50
 */
export function assembleSearchResult(
  vehicles: Vehicle[],
  failedSuppliers: SupplierCode[],
): SearchResult {
  const capped = vehicles.slice(0, 50);
  return {
    vehicles: capped,
    failedSuppliers,
    totalCount: capped.length,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function supplierDisplayName(code: SupplierCode): string {
  const names: Record<SupplierCode, string> = {
    YOLCU360: 'Yolcu360',
    RENTICAR: 'Renticar',
    ENTERPRISE: 'Enterprise',
  };
  return names[code];
}

function formatDisplayPrice(cents: number, currency: Currency): string {
  const symbol: Record<Currency, string> = {
    EUR: '€',
    USD: '$',
    TRY: '₺',
  };
  const amount = (cents / 100).toFixed(2);
  return `${symbol[currency]} ${amount}`;
}
