// Vehicle type system — see specs/001-vehicle-type-system/data-model.md

// ---------------------------------------------------------------------------
// Enumerations (T006)
// ---------------------------------------------------------------------------

/** Canonical supplier codes — matches FR-005 */
export type SupplierCode = 'YOLCU360' | 'RENTICAR' | 'ENTERPRISE';

/** Consumer roles — drives pricing projection (FR-007, FR-008) */
export type UserRole = 'TRAVELER' | 'SUBAGENT' | 'ADMIN';

/** Vehicle transmission options — ACRISS position 3 */
export type Transmission = 'manual' | 'automatic' | 'manual_4wd' | 'automatic_4wd';

/** Currency codes — matches constitution (EUR | USD | TRY) */
export type Currency = 'EUR' | 'USD' | 'TRY';

// ---------------------------------------------------------------------------
// ACRISS Types (T007)
// ---------------------------------------------------------------------------

/** Parsed breakdown of a 4-character ACRISS code — FR-003 */
/** Position 1: Vehicle category */
export type AcrissCategory =
  | 'Mini'
  | 'Economy'
  | 'Compact'
  | 'Standard'
  | 'Fullsize'
  | 'Premium'
  | 'Luxury'
  | 'Special'
  | 'Other';

/** Position 2: Vehicle body type */
export type AcrissVehicleType =
  | '2-3 Door'
  | '2/4 Door'
  | '4-5 Door'
  | 'Wagon/Estate'
  | 'Passenger Van'
  | 'Limousine'
  | 'Sport'
  | 'Convertible'
  | 'SUV'
  | 'Open Air All Terrain'
  | 'Special'
  | 'Other';

/** Positions 3+4 decoded into Transmission (above) + airConditioning flag */
export interface AcrissBreakdown {
  raw: string;                     // original 4-char code, always preserved
  category: AcrissCategory;        // position 1
  vehicleType: AcrissVehicleType;  // position 2
  transmission: Transmission;      // position 3
  airConditioning: boolean;        // position 4 (true if AC present)
}

// ---------------------------------------------------------------------------
// Vehicle Sub-Types (T008)
// ---------------------------------------------------------------------------

/** Physical and mechanical specs — FR-002, FR-003, FR-010 */
export interface VehicleSpecs {
  acrissCode: string;           // raw 4-char ACRISS, always stored (FR-002)
  acriss: AcrissBreakdown;      // parsed breakdown (FR-003)
  seats: number;                // passenger seat count
  doors: number;                // door count
  luggageLarge: number;         // large bags capacity
  luggageSmall: number;         // small bags capacity
  transmission: Transmission;
  airConditioning: boolean;
  fuelPolicy: string;           // human-readable, e.g. "Full-to-Full"
}

/** Imagery — FR-004, capped at 1 primary + 4 gallery */
export interface VehicleImagery {
  primary: string;              // URL — placeholder used if supplier sends none
  gallery: string[];            // 0–4 additional URLs; extras discarded
}

/** Mileage policy — FR-013 (unlimited vs. numeric must be distinct) */
export type MileagePolicy =
  | { type: 'unlimited' }
  | { type: 'limited'; kmPerDay: number };

/** Supplier identification — FR-005 */
export interface SupplierInfo {
  code: SupplierCode;
  displayName: string;          // e.g. "Yolcu360", "Renticar", "Enterprise"
}

/** Availability window — FR-011 */
export interface VehicleAvailability {
  pickupLocationCode: string;   // IATA or Turevweb location code
  dropoffLocationCode: string;
  pickupDatetime: string;       // ISO 8601
  dropoffDatetime: string;      // ISO 8601
}

// ---------------------------------------------------------------------------
// Pricing Types — Discriminated Union (T009)
// ---------------------------------------------------------------------------

/** Base fields — visible to ALL roles (FR-006, FR-007, FR-008) */
interface VehiclePricingBase {
  finalPriceCents: number;      // integer cents — what the customer pays
  displayPrice: string;         // formatted, e.g. "€ 142.00"
  currency: Currency;
}

/** TRAVELER — sees final price only */
export interface VehiclePricingTraveler extends VehiclePricingBase {
  role: 'TRAVELER';
}

/** SUBAGENT — sees final price + their own commission (FR-008) */
export interface VehiclePricingSubAgent extends VehiclePricingBase {
  role: 'SUBAGENT';
  commissionCents: number;      // integer cents — sub-agent's earned amount
  commissionPct: number;        // their commission rate, e.g. 10 = 10%
}

/** ADMIN — full visibility including net rate and markup (FR-007) */
export interface VehiclePricingAdmin extends VehiclePricingBase {
  role: 'ADMIN';
  netRateCents: number;         // integer cents — what we pay the supplier
  markupAmountCents: number;    // integer cents — our management fee amount
  spreadCents: number;          // finalPriceCents - netRateCents
}

/** Union type — use this everywhere in components and handlers */
export type VehiclePricing =
  | VehiclePricingTraveler
  | VehiclePricingSubAgent
  | VehiclePricingAdmin;

// ---------------------------------------------------------------------------
// Root Vehicle Type (T010)
// ---------------------------------------------------------------------------

/** Canonical, supplier-agnostic vehicle record — FR-001 */
export interface Vehicle {
  id: string;                         // FR-014: "{SupplierCode}::{vehicleCode}::{rateCode}"
  name: string;                       // human-readable name, e.g. "Toyota Corolla or similar"
  supplier: SupplierInfo;             // FR-005
  specs: VehicleSpecs;                // FR-002, FR-003, FR-010
  imagery: VehicleImagery;            // FR-004
  mileage: MileagePolicy;             // FR-013
  cancellationPolicy: string;         // FR-012 — human-readable string
  availability: VehicleAvailability;  // FR-011
  pricing: VehiclePricing;            // FR-006, FR-007, FR-008 — role-projected
}

// ---------------------------------------------------------------------------
// Search Response Envelope (T010)
// ---------------------------------------------------------------------------

/** Wraps search results with partial-failure metadata — FR-016, SC-007 */
export interface SearchResult {
  vehicles: Vehicle[];               // max 50 (SC-007), ordered by finalPriceCents asc
  failedSuppliers: SupplierCode[];   // empty = all suppliers responded successfully
  totalCount: number;                // vehicles.length after 50-cap applied
}

// ---------------------------------------------------------------------------
// Bridge Types (T006) — feature 002-turevweb-bridge
// ---------------------------------------------------------------------------

/** Input to the bridge — mirrors SearchParams but typed explicitly for the bridge boundary */
export interface BridgeSearchRequest {
  pickupLocationCode: string;    // IATA or canonical label
  dropoffLocationCode: string;
  pickupDatetime: string;        // ISO 8601
  dropoffDatetime: string;       // ISO 8601
  driverAgeGroup: '18-25' | '26-65' | '65+';
  currency: Currency;
}

/** Bridge success result — identical shape to SearchResult */
export type BridgeSearchResult = SearchResult;

/** Returned instead of BridgeSearchResult when every configured supplier fails */
export interface BridgeAllFailed {
  type: 'ALL_SUPPLIERS_UNAVAILABLE';
}

/** Union — the bridge always returns one of these two shapes */
export type BridgeResult = BridgeSearchResult | BridgeAllFailed;
