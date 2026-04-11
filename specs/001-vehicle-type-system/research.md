# Research: Vehicle Universal Type System

**Phase**: 0 | **Date**: 2026-04-11 | **Plan**: [plan.md](plan.md)

---

## Decision 1 — ACRISS Code Parsing Strategy

**Decision**: Implement a lookup-table parser in `lib/turevweb/acriss.ts`.
The ACRISS standard defines exactly 4 character positions, each with a fixed
set of valid values. A static record map per position is the correct approach.

**Rationale**: ACRISS is a closed, stable standard maintained by ACRISS POOL AISBL.
The full character set fits in a small lookup object (~150 entries total across 4
positions). A lookup table is O(1), fully typeable with TypeScript literal unions,
and trivially unit-testable. Regex or string-splitting without a lookup would
produce untyped strings — violating the strict-mode requirement.

**Alternatives considered**:
- External ACRISS npm package — rejected; adds a dependency for trivial lookup
  logic, and available packages are not actively maintained.
- Runtime API call for ACRISS decoding — rejected; ACRISS codes are static
  and do not change between requests.

**ACRISS positions (canonical)**:

| Position | Meaning | Example values |
|----------|---------|----------------|
| 1 | Vehicle Category | M=Mini, E=Economy, C=Compact, S=Standard, F=Fullsize, P=Premium, L=Luxury, X=Special |
| 2 | Vehicle Type | B=2-3 door, C=2/4 door, D=4-5 door, W=Wagon/Estate, V=Passenger Van, L=Limousine, S=Sport, T=Convertible, F=SUV, J=Open Air All Terrain, X=Special |
| 3 | Transmission & Drive | M=Manual, A=Auto, N=Auto 4WD, C=Manual 4WD |
| 4 | Fuel/AC | R=AC-Petrol, N=No AC-Petrol, D=AC-Diesel, Q=No AC-Diesel, H=AC-Hybrid, E=AC-Electric |

**Unknown code handling**: If a character falls outside the known set, the field
returns `'Other'` (string) rather than throwing. The raw ACRISS code is always
preserved in `VehicleSpecs.acrissCode` for diagnostic purposes.

---

## Decision 2 — Role-Based Pricing Projection (Type-Safe, No `any`)

**Decision**: Use a TypeScript discriminated union on `VehiclePricing` with a
`role` discriminant field. A `projectPricing()` pure function accepts
`VehiclePricingAdmin` (the full internal type) + a `UserRole` enum and returns
the narrowed union member — typed, with no `any` or type assertions.

**Rationale**: A discriminated union is the standard TypeScript pattern for
exhaustive, type-safe role-based data shapes. The compiler enforces that every
call site handles all union members. This is the only approach that satisfies
the `no any` / `no as unknown` constitution rule while giving the API layer
a single projection point to audit.

**Type structure**:
```
VehiclePricingBase        — fields all roles see (finalPriceCents, displayPrice, currency)
VehiclePricingTraveler    — extends Base, role: 'TRAVELER'
VehiclePricingSubAgent    — extends Base, role: 'SUBAGENT', + commissionCents, commissionPct
VehiclePricingAdmin       — extends Base, role: 'ADMIN', + netRateCents, markupAmountCents
VehiclePricing            = VehiclePricingTraveler | VehiclePricingSubAgent | VehiclePricingAdmin
```

**Alternatives considered**:
- Partial<> with optional fields — rejected; allows accidental inclusion of
  sensitive fields without compile-time enforcement.
- Runtime `delete obj.field` stripping — rejected; mutates objects, fragile,
  not type-safe.
- Separate DTO classes per role — rejected; unnecessary OOP overhead in a
  functional Next.js codebase.

---

## Decision 3 — Stable Vehicle Identifier Strategy

**Decision**: Derive the vehicle ID as a deterministic string:
`${supplierCode}::${supplierVehicleCode}::${rateCode}` where `supplierVehicleCode`
and `rateCode` come directly from the Turevweb XML response fields.

**Rationale**: FR-014 requires the ID to be stable for the duration of a search
session and derived from supplier + native vehicle code (clarification Q1). A
deterministic concatenation is reproducible from any search response without a
hash function, is human-readable for debugging, and avoids UUID generation overhead.
The `::` separator is chosen because it cannot appear in supplier codes or vehicle
codes (which are alphanumeric).

**Alternatives considered**:
- SHA-256 hash of fields — rejected; adds crypto module dependency and produces
  opaque IDs that are harder to debug.
- Platform-generated UUID — explicitly rejected by spec clarification (FR-014).
- Supplier native ID alone — rejected; same vehicle can appear from two suppliers;
  the supplier prefix is mandatory for uniqueness.

---

## Decision 4 — Partial Supplier Failure Flag Shape

**Decision**: The search API response wraps the vehicle list in a `SearchResult`
envelope with a `failedSuppliers` field typed as `SupplierCode[]`.

**Rationale**: A typed array of failed supplier codes (FR-016) gives the UI
exactly what it needs to render a targeted notice (e.g., "Enterprise results
temporarily unavailable") without interpreting an opaque error string. The
envelope also carries `totalCount` for downstream use and keeps the vehicle
array itself clean (no metadata mixed into Vehicle objects).

**Shape**:
```ts
interface SearchResult {
  vehicles: Vehicle[];
  failedSuppliers: SupplierCode[];   // empty array = all suppliers responded
  totalCount: number;                // vehicles.length after 50-cap applied
}
```

**Alternatives considered**:
- Boolean `partialResults: true` flag — rejected; doesn't tell the UI *which*
  supplier failed, preventing targeted messaging.
- Error objects per supplier — rejected; over-engineered for a non-blocking notice.
- Metadata in HTTP headers — rejected; requires client-side header parsing,
  more complex than a typed response field.

---

## All NEEDS CLARIFICATION — Resolved

| Topic | Resolution |
|-------|-----------|
| Vehicle persistence | Ephemeral — never written to DB |
| Supplier failure mode | Partial results + `failedSuppliers` array |
| Result set cap | 50 vehicles max, flat list |
| Canonical price term | "Final Price" / `finalPriceCents` |
| Gallery image cap | 5 total (1 primary + 4 gallery) |
| ACRISS parsing | Lookup table in `acriss.ts` |
| Role projection | Discriminated union + `projectPricing()` |
| Vehicle ID strategy | `${supplierCode}::${vehicleCode}::${rateCode}` |
| Failure flag shape | `SearchResult.failedSuppliers: SupplierCode[]` |
