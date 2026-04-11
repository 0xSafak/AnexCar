import type {
  BridgeSearchRequest,
  BridgeResult,
  BridgeSearchResult,
  BridgeAllFailed,
  Vehicle,
  SupplierCode,
  VehiclePricingAdmin,
} from '@/types/index';
import { SUPPLIER_CONFIGS, fetchSupplierInventory } from './client';
import type { SupplierConfig } from './client';
import { mapLocationId } from './mapper';
import { normalizeVehicle, assembleSearchResult } from './normalizer';

// ---------------------------------------------------------------------------
// T012 + T015 + T017 + T019: searchInventory — parallel orchestrator
// ---------------------------------------------------------------------------

/**
 * Fetches real-time vehicle inventory from all configured Turevweb suppliers in parallel.
 * Applies location ID mapping, normalizes each record, sorts by price, and caps at 50.
 * Always returns VehiclePricingAdmin pricing — caller must call projectPricing() before response.
 *
 * @param params - Normalized search parameters (IATA location codes, ISO dates, etc.)
 * @returns BridgeSearchResult on partial/full success, BridgeAllFailed if every supplier fails
 */
export async function searchInventory(params: BridgeSearchRequest): Promise<BridgeResult> {
  // T012: Fire all supplier requests in parallel (Promise.allSettled — never short-circuits)
  const settledResults = await Promise.allSettled(
    SUPPLIER_CONFIGS.map(config =>
      Promise.race([
        fetchSupplierInventory(config, params),
        rejectAfter(config.timeoutMs, config.supplierCode),
      ]).then(rawRecords => ({ rawRecords, supplierCode: config.supplierCode })),
    ),
  );

  const failedSuppliers: SupplierCode[] = [];
  const allVehicles: Vehicle[] = [];

  for (let i = 0; i < settledResults.length; i++) {
    const result = settledResults[i];
    const supplierCode = SUPPLIER_CONFIGS[i].supplierCode;

    if (result.status === 'rejected') {
      // T017: Add failed supplier to list; log but do not throw
      failedSuppliers.push(supplierCode);
      console.debug(`[bridge] Supplier ${supplierCode} failed:`, result.reason);
      continue;
    }

    // T015: Apply location mapper before normalization
    const normalizedRecords = result.value.rawRecords
      .map(raw => applyLocationMapping(raw))
      .filter(raw => isValidNetRate(raw, supplierCode)) // T017: skip zero/missing NetRate
      .map(raw => normalizeVehicle(raw as Parameters<typeof normalizeVehicle>[0], supplierCode));

    allVehicles.push(...normalizedRecords);
  }

  // T017: All suppliers failed → return sentinel
  if (failedSuppliers.length === SUPPLIER_CONFIGS.length) {
    const allFailed: BridgeAllFailed = { type: 'ALL_SUPPLIERS_UNAVAILABLE' };
    return allFailed;
  }

  // T019: Sort by finalPriceCents ascending before cap
  const sorted = allVehicles.sort(
    (a, b) =>
      (a.pricing as VehiclePricingAdmin).finalPriceCents -
      (b.pricing as VehiclePricingAdmin).finalPriceCents,
  );

  // assembleSearchResult enforces the 50-vehicle cap (from feature 001)
  const result: BridgeSearchResult = assembleSearchResult(sorted, failedSuppliers);
  return result;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Rejects after timeoutMs — used in Promise.race per supplier */
function rejectAfter(ms: number, supplierCode: SupplierCode): Promise<never> {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Supplier ${supplierCode} timed out after ${ms}ms`)), ms),
  );
}

/** T015: Spread raw record, replacing PickupLocation/DropoffLocation with IATA codes */
function applyLocationMapping(raw: unknown): unknown {
  const r = raw as Record<string, unknown>;
  return {
    ...r,
    PickupLocation: mapLocationId(String(r.PickupLocation ?? '')),
    DropoffLocation: mapLocationId(String(r.DropoffLocation ?? '')),
  };
}

/** T017: Skip vehicle records with zero, missing, or unparseable NetRate */
function isValidNetRate(raw: unknown, supplierCode: SupplierCode): boolean {
  const r = raw as Record<string, unknown>;
  const netRate = parseFloat(String(r.NetRate ?? '0'));
  if (!netRate || netRate <= 0 || isNaN(netRate)) {
    console.debug(`[bridge] Skipping ${supplierCode} record with invalid NetRate:`, r.VehicleCode);
    return false;
  }
  return true;
}
