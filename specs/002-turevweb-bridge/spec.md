# Feature Specification: Turevweb Inventory Bridge

**Feature Branch**: `002-turevweb-bridge`
**Created**: 2026-04-12
**Status**: Draft
**Input**: User description: "Write a Middleware service to fetch inventory from TUREV API. Create a 'Mapping Function' that translates TUREV's raw category codes and location IDs into human-friendly strings (e.g., 'ID:101' to 'Antalya Airport'). The output must match our normalized Vehicle interface."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Live Inventory Fetch Returns Normalized Vehicles (Priority: P1)

When a search is triggered on the platform, the system fetches real-time vehicle
inventory from the Turevweb XML API on behalf of all three registered suppliers
(Yolcu360, Renticar, Enterprise), combines the results, and returns a list of
`Vehicle` objects that conform to the normalized interface already defined in the
type system.

**Why this priority**: Every other feature — search results page, checkout, pricing
display — depends on there being vehicle data in normalized form. Without inventory
fetching, no consumer-facing feature can function.

**Independent Test**: Submit a search request with a valid pickup location and date
range. Verify that at least one `Vehicle` is returned with all required fields
populated (id, name, supplier, specs, imagery, mileage, pricing, availability).
Verify that the `Vehicle.id` follows the `{SupplierCode}::{vehicleCode}::{rateCode}`
pattern and that `pricing.role === 'ADMIN'` before projection.

**Acceptance Scenarios**:

1. **Given** a valid search request with pickup/dropoff location codes and dates, **When** the bridge fetches inventory, **Then** every vehicle in the result has all required normalized fields and no raw supplier-specific fields exposed.
2. **Given** the Turevweb API returns a mix of vehicles from multiple suppliers, **When** the bridge aggregates results, **Then** all vehicles are merged into a single flat list with `supplier.code` correctly set per vehicle.
3. **Given** the Turevweb response includes vehicles with ACRISS codes, **When** the normalizer processes each record, **Then** `specs.acriss` is fully decoded and `specs.acrissCode` preserves the original 4-character code.

---

### User Story 2 — Location and Category Codes Mapped to Human-Readable Labels (Priority: P1)

Turevweb uses internal numeric IDs for pickup/dropoff locations (e.g., `"101"`)
and raw category codes for vehicle classes. The bridge must translate these opaque
identifiers into human-readable strings before exposing them in the normalized
`Vehicle` record, so that the UI can display "Antalya Airport" instead of "ID:101"
without any further lookup.

**Why this priority**: Tied with P1 because any vehicle record returned without
readable location labels is unusable on the results page — location display is a
core requirement of the search result card.

**Independent Test**: Submit a search for Antalya Airport. Verify that
`vehicle.availability.pickupLocationCode` contains the IATA/readable code (e.g.,
`"AYT"` or `"Antalya Airport"`) and never the raw numeric `ID:XXX` form. Verify
that an unknown location ID returns a safe fallback label, not an error.

**Acceptance Scenarios**:

1. **Given** a Turevweb response with location ID `"101"` (bare integer string), **When** the mapping function runs, **Then** `availability.pickupLocationCode` is `"AYT"` (or the agreed canonical label) — never the raw numeric string `"101"`.
2. **Given** a Turevweb response with an unrecognized location ID, **When** the mapping function runs, **Then** the location field contains a safe fallback string (e.g., `"Unknown Location"`) and the bridge does not throw or drop the record.
3. **Given** a Turevweb vehicle record with raw category code `C`, **When** the mapping function runs, **Then** the human-readable category label (e.g., `"Compact"`) is included in the normalized `specs.acriss.category` field.

---

### User Story 3 — Partial Supplier Failure Handled Gracefully (Priority: P2)

If one or more suppliers are unavailable when the bridge fetches inventory, the
system returns results from the working suppliers and includes the failed supplier
codes in the `SearchResult.failedSuppliers` array. The caller is never left with
an empty response just because one of three suppliers is down.

**Why this priority**: Reliability of the aggregation layer is critical for the
B2C experience, but this story extends US1 rather than blocking it — the happy
path (all suppliers up) must work first.

**Independent Test**: Simulate a fetch where one supplier's endpoint returns an
error or timeout. Verify that `result.failedSuppliers` contains that supplier's
code, `result.vehicles` contains valid results from the other suppliers, and the
HTTP status returned by the bridge is still `200`.

**Acceptance Scenarios**:

1. **Given** one supplier endpoint fails during a search, **When** the bridge aggregates results, **Then** `failedSuppliers` contains that supplier's code and `vehicles` contains results from the remaining suppliers.
2. **Given** all three suppliers fail simultaneously, **When** the bridge aggregates results, **Then** the bridge returns an `ALL_SUPPLIERS_UNAVAILABLE` signal (to be translated to a 503 by the Route Handler) and `vehicles` is empty.
3. **Given** all suppliers succeed, **When** the bridge aggregates results, **Then** `failedSuppliers` is an empty array.

---

### User Story 4 — Result Set Capped and Ordered by Price (Priority: P3)

The bridge enforces a maximum of 50 vehicles per search response and returns
results ordered by final price ascending so the cheapest options appear first.

**Why this priority**: This is a business rule (cap and sort) that improves
search quality, but it does not block core inventory fetching — it is applied
post-aggregation.

**Independent Test**: Submit a search that returns more than 50 vehicles in
aggregate. Verify `result.vehicles.length === 50` and that each vehicle's
`pricing.finalPriceCents` is ≤ the next vehicle's `pricing.finalPriceCents`.

**Acceptance Scenarios**:

1. **Given** aggregate inventory across all suppliers exceeds 50 records, **When** the bridge assembles the result, **Then** `vehicles.length === 50` and `totalCount === 50`.
2. **Given** a list of vehicles with varying prices, **When** the bridge orders them, **Then** the vehicle with the lowest `finalPriceCents` appears first.

---

### Edge Cases

- What happens when Turevweb returns the same vehicle from two suppliers? Each retains its own `Vehicle.id` (prefixed by supplier code) and both appear in results.
- What happens when a Turevweb response has malformed XML or a missing required field? The record is skipped and an error is logged; the bridge does not crash.
- What happens when a location ID has no mapping entry? A safe fallback label is used; the record is not dropped.
- What happens when `NetRate` is `"0.00"` or empty? The record is treated as invalid and skipped; it does not appear in results.
- What happens when the Turevweb API takes longer than the timeout threshold? The request is cancelled, that supplier is added to `failedSuppliers`, and partial results from other suppliers are returned.

---

## Clarifications

### Session 2026-04-12

- Q: Should the bridge call all 3 suppliers simultaneously (parallel) or one at a time (sequential)? → A: Parallel — all 3 supplier requests fired simultaneously; results collected after all settle (success or failure) using a `Promise.allSettled`-equivalent pattern.
- Q: What is the actual raw string Turevweb puts in the XML response for a location? → A: Bare integer string — Turevweb returns `"101"` (not `"ID:101"`); the `ID:` prefix in the original description was illustrative shorthand. The mapping table key is the bare numeric string.
- Q: How should the location mapping table be stored for v1? → A: Versioned JSON file in the repo (e.g., `data/location-mappings.json`) — git-tracked and human-editable; a deployment is required to update it but no code recompilation is needed.
- Q: What credentials does each supplier connection require? → A: Single shared Turevweb gateway API key (one env var) + a distinct account ID per supplier (three env vars, one per supplier). No per-supplier API keys.
- Q: What should the default per-supplier request timeout be? → A: 2500ms — fits within the 3s SC-001 SLA with 500ms headroom for aggregation and normalization overhead.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The bridge MUST fetch real-time vehicle inventory from the Turevweb XML API for all configured suppliers in a single search request, firing all supplier calls simultaneously and collecting results after all settle (success or failure) — never sequentially.
- **FR-002**: The bridge MUST translate Turevweb's raw numeric location IDs (bare integer strings, e.g., `"101"`) into canonical location identifiers (IATA codes or human-readable names) using a static mapping table keyed by the bare numeric string.
- **FR-003**: The bridge MUST translate Turevweb's raw vehicle category codes into the labels defined by the ACRISS standard, delegating to the existing ACRISS parser from the Vehicle Type System.
- **FR-004**: The bridge MUST normalize each raw Turevweb vehicle record into a `Vehicle` object conforming to the type defined in `types/index.ts` — no raw supplier fields may appear in the output.
- **FR-005**: The bridge MUST always output `VehiclePricingAdmin` as the internal pricing shape — role-based projection is handled by the caller, not the bridge.
- **FR-006**: The bridge MUST support partial supplier failure: if one or more suppliers are unreachable or return an error, it MUST still return results from the available suppliers and report the failed codes in `failedSuppliers`.
- **FR-007**: The bridge MUST return an `ALL_SUPPLIERS_UNAVAILABLE` signal when every configured supplier fails in a single request.
- **FR-008**: The bridge MUST cap the vehicle result set at 50 records after aggregation and sort results by `finalPriceCents` ascending.
- **FR-009**: The bridge MUST derive a deterministic `Vehicle.id` in the format `{SupplierCode}::{vehicleCode}::{rateCode}` with no random or hash-based components.
- **FR-010**: The bridge MUST reject (skip) any vehicle record where `NetRate` is zero, missing, or unparseable.
- **FR-011**: The bridge MUST apply a configurable per-supplier request timeout with a default of 2500ms; suppliers that exceed the timeout are treated as failed and added to `failedSuppliers`.
- **FR-012**: The location mapping table MUST be stored as a versioned JSON file (e.g., `data/location-mappings.json`) separate from application source code — editable without TypeScript recompilation. Updating the table requires a deployment but no code change.
- **FR-013**: Unknown location IDs MUST produce a safe fallback label (e.g., `"Unknown Location"`) rather than an error or omission of the vehicle record.
- **FR-014**: The bridge MUST preserve the original Turevweb `AcrissCode` string verbatim in `specs.acrissCode` even if the code is unrecognized.
- **FR-015**: The bridge MUST NOT write any fetched or normalized vehicle data to the database — all records are ephemeral and exist only for the duration of the request.

### Key Entities

- **LocationMapping**: A mapping from a Turevweb numeric location ID to a canonical location identifier. Key attributes: `turevwebId` (bare integer string, e.g., `"101"` — the raw value from the XML response), `iataCode` (string, e.g., `"AYT"`), `displayName` (string, e.g., `"Antalya Airport"`), `city` (string), `country` (string).
- **SupplierConfig**: Configuration for a single supplier's connection within Turevweb. Key attributes: `supplierCode` (`SupplierCode` enum), `turevwebAccountId` (string — the per-supplier account ID within the shared gateway), `timeoutMs` (number). The gateway API key is shared across all suppliers and stored as a single environment variable.
- **BridgeSearchRequest**: The normalized input to the bridge. Mirrors `SearchParams` from the Zod schema: pickup/dropoff location codes, dates, driver age group, currency.
- **BridgeSearchResult**: The bridge's output: `vehicles: Vehicle[]`, `failedSuppliers: SupplierCode[]`, `totalCount: number`. Identical to `SearchResult` from `types/index.ts`.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A search request that hits all three available suppliers completes and returns a normalized vehicle list within 3 seconds under normal network conditions. Per-supplier timeout is 2500ms, leaving 500ms for aggregation and normalization overhead.
- **SC-002**: 100% of returned `Vehicle` records pass TypeScript structural validation against the `Vehicle` interface — no missing required fields, no raw supplier fields present.
- **SC-003**: Location mapping covers 100% of the location IDs present in the Turevweb staging sandbox, with no `"Unknown Location"` fallbacks appearing in the sandbox test suite.
- **SC-004**: The result set cap is enforced with zero exceptions — no search response ever contains more than 50 vehicles.
- **SC-005**: When one supplier fails, the bridge returns partial results within the same 3-second budget as a full success response — guaranteed by parallel execution, where a single supplier failure does not block the others.
- **SC-006**: The location mapping table (`data/location-mappings.json`) can be updated by editing a single JSON file with no TypeScript changes required — the change takes effect after the next deployment.

---

## Assumptions

- The Turevweb API is XML-based; `fast-xml-parser` is already in the locked stack and will be used to parse responses (no additional parsing library needed).
- The Turevweb API uses a single shared gateway API key (one environment variable) plus one account ID per supplier (three environment variables: `TUREVWEB_ACCOUNT_YOLCU360`, `TUREVWEB_ACCOUNT_RENTICAR`, `TUREVWEB_ACCOUNT_ENTERPRISE`). No credentials are hardcoded.
- Pricing data returned by Turevweb represents the **net rate** (what we pay the supplier). Management markup is applied by the Pricing Engine layer, not the bridge.
- The location mapping table is stored as `data/location-mappings.json` in the repository — a versioned JSON file the team edits directly. A database-backed admin UI is out of scope for this feature.
- The Turevweb API enforces its own result limit per supplier; the 50-vehicle cap is applied to the combined aggregate.
- ACRISS code parsing is already implemented and tested in `lib/turevweb/acriss.ts` — the bridge delegates to that function and does not re-implement parsing.
- Driver age group (`"18-25"`, `"26-65"`, `"65+"`) must be passed to Turevweb as-is or translated to its expected enum — exact Turevweb parameter name to be confirmed during API integration.
- All three suppliers (Yolcu360, Renticar, Enterprise) are accessed via the same Turevweb XML gateway; there is no separate per-supplier HTTP endpoint.
