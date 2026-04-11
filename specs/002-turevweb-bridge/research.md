# Research: Turevweb Inventory Bridge

**Phase**: 0 | **Date**: 2026-04-12 | **Plan**: [plan.md](plan.md)

---

## Decision 1 — Concurrent Supplier Fetch Strategy

**Decision**: Use `Promise.allSettled()` to fire all supplier HTTP requests in parallel.
Each request is wrapped in a `Promise.race()` against an `AbortController`-driven
timeout promise (2500ms default). Results are collected only after every promise settles —
either fulfilled with a parsed vehicle list or rejected with a timeout or error.

**Rationale**: Clarification Q1 confirmed parallel execution. `Promise.allSettled()`
is the correct primitive because it never short-circuits on failure — we need every
settled result to populate `failedSuppliers` accurately. `Promise.race()` per request
(not per batch) ensures a single slow supplier cannot hold the entire batch past the
timeout, while still allowing the other two to complete within budget.

The 2500ms timeout (Clarification Q5) fits SC-001's 3-second SLA with 500ms headroom
for aggregation, normalization, and sorting overhead.

**Alternatives considered**:
- `Promise.all()` — rejected; short-circuits on first rejection, losing results from
  successful suppliers.
- Sequential `for...of` with early return — rejected; violates the 3s SLA. Three
  sequential 1s calls = 3s before any result is assembled.
- A queue-based worker pool — rejected; over-engineered for exactly three suppliers.

**Implementation pattern**:
```ts
const results = await Promise.allSettled(
  SUPPLIER_CONFIGS.map(config =>
    Promise.race([
      fetchSupplierInventory(config, params),
      rejectAfter(config.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    ])
  )
);
```

---

## Decision 2 — XML Parsing Strategy

**Decision**: Use `fast-xml-parser` v4 (already locked stack) with `ignoreAttributes: false`
and `parseAttributeValue: true`. The parser is called once per supplier response with a
shared parser instance. The raw parsed output is typed as `RawTurevwebVehicle[]` (the
internal interface already defined in `lib/turevweb/normalizer.ts` from feature 001).

**Rationale**: `fast-xml-parser` is already in the locked stack and already used for
Turevweb responses. Re-using the same parser instance with a fixed config ensures
consistent behavior across all three suppliers (all route through the same Turevweb
XML gateway). No new parsing dependency is introduced.

**XML array quirk**: Turevweb returns single-item arrays as plain strings (not arrays).
This is already handled by `normalizeImagery()` in `normalizer.ts`. The same defensive
pattern (check `Array.isArray`) is applied wherever a field may be singular or plural.

**Alternatives considered**:
- `xml2js` — rejected; not in locked stack, adds a dependency.
- Manual string parsing — rejected; fragile and error-prone.
- A schema-validated parse (Zod on XML output) — deferred; adds complexity for v1.
  The internal `RawTurevwebVehicle` interface provides sufficient type safety.

---

## Decision 3 — Location Mapping Table Architecture

**Decision**: Store the mapping as `data/location-mappings.json` — a JSON array of
`LocationMapping` objects loaded once at module initialization (not per-request).
The file is committed to the repository and imported at startup. Clarification Q3
confirmed: updates require a deployment but no TypeScript recompilation.

**Schema** (one entry per location):
```json
[
  {
    "turevwebId": "101",
    "iataCode": "AYT",
    "displayName": "Antalya Airport",
    "city": "Antalya",
    "country": "TR"
  }
]
```

The `mapper.ts` module builds a `Map<string, LocationMapping>` at import time from
this array, enabling O(1) lookup per vehicle record.

**Rationale**: A flat JSON array is the simplest structure that satisfies FR-012
(no TypeScript recompilation to update) while keeping the lookup performant. Loading
once at startup (not per-request) avoids repeated file I/O on hot paths.

**Alternatives considered**:
- TypeScript `Record<string, LocationMapping>` — rejected; requires recompilation on change.
- Database-backed mapping — rejected; adds DB dependency and admin UI scope creep for v1.
- Per-request JSON file read — rejected; unnecessary file I/O on every search call.

---

## Decision 4 — Partial Failure Boundary Pattern

**Decision**: Each supplier fetch is individually try/caught inside the
`Promise.allSettled` handler. A supplier is added to `failedSuppliers` if its
settled result has `status === 'rejected'`. The error is logged with the supplier
code and reason but does not propagate to the caller.

A single shared sentinel function `isAllFailed(results)` checks whether every result
was rejected. If true, the bridge returns a typed `{ type: 'ALL_SUPPLIERS_UNAVAILABLE' }`
discriminated value rather than a `BridgeSearchResult`, allowing the Route Handler to
respond with HTTP 503 without re-inspecting the array.

**Rationale**: Isolating each supplier's failure within its own settled promise
boundary ensures a network error from Enterprise does not contaminate Yolcu360's
successfully parsed records. The discriminated return type eliminates the need for
the caller to inspect `failedSuppliers.length` when deciding the HTTP status code.

**Alternatives considered**:
- Throwing from the bridge — rejected; forces every caller to wrap in try/catch and
  loses partial results.
- Returning an empty `vehicles: []` with all suppliers in `failedSuppliers` — kept
  for the all-failed case, but the Route Handler needs a cleaner signal to return 503.

---

## Decision 5 — Zero/Invalid NetRate Rejection

**Decision**: Any vehicle record where `toCents(raw.NetRate)` returns `0` or `NaN`
is silently skipped — excluded from the normalized list and not counted in `totalCount`.
A debug-level log entry records the skipped record's `VehicleCode` and `supplierCode`.

**Rationale**: FR-010 mandates skipping zero/missing/unparseable net rates. A zero-cent
vehicle would corrupt the pricing pipeline downstream. Silent skip (with log) is the
correct behaviour — the record is not a supplier failure, just a bad record within an
otherwise good response.

**Alternatives considered**:
- Treating a bad record as a supplier failure — rejected; a single corrupt record should
  not take the entire supplier offline.
- Throwing a validation error — rejected; too disruptive for a non-critical record.

---

## Decision 6 — Turevweb HTTP Client Architecture

**Decision**: A single module `lib/turevweb/client.ts` exports one function:
`fetchSupplierInventory(config: SupplierConfig, params: BridgeSearchRequest): Promise<RawTurevwebVehicle[]>`.

The function:
1. Builds the Turevweb XML request body using the supplier's `accountId` and the
   shared gateway API key (`process.env.TUREVWEB_API_KEY`).
2. Posts to the single Turevweb XML gateway endpoint (`process.env.TUREVWEB_ENDPOINT`).
3. Parses the response XML with `fast-xml-parser`.
4. Returns the raw vehicle array for that supplier.

Authentication: one `TUREVWEB_API_KEY` env var for the gateway; three account ID env
vars (`TUREVWEB_ACCOUNT_YOLCU360`, `TUREVWEB_ACCOUNT_RENTICAR`,
`TUREVWEB_ACCOUNT_ENTERPRISE`) as confirmed by Clarification Q4.

**Alternatives considered**:
- Separate client class per supplier — rejected; all suppliers share the same endpoint
  and protocol; only the account ID differs.
- GraphQL or REST wrapping of the XML endpoint — rejected; Turevweb is XML-only per spec.
