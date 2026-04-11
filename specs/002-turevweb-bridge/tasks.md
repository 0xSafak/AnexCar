---
description: "Task list for Turevweb Inventory Bridge"
---

# Tasks: Turevweb Inventory Bridge

**Input**: Design documents from `specs/002-turevweb-bridge/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅

**Tests**: Contract tests included for each user story (TDD — tests must FAIL before implementation).

**Organization**: Tasks grouped by user story to enable independent delivery of each increment.
US1 and US2 are both Priority P1; US2 is treated as a separate phase because the mapper
must be testable independently of the inventory fetch.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story this task belongs to (US1–US4)
- Exact file paths included in every task

## Path Conventions

- **Types**: `types/index.ts`
- **Turevweb modules**: `lib/turevweb/[module].ts`
- **Static data**: `data/location-mappings.json`
- **API handlers**: `app/api/search/route.ts`
- **Specs**: `specs/002-turevweb-bridge/`

---

## Phase 1: Setup

**Purpose**: Create the file scaffold. No logic yet — just empty files with correct exports.

- [X] T001 Create `data/` directory and seed `data/location-mappings.json` with initial 7 Turkish airport entries per `specs/002-turevweb-bridge/data-model.md § Data File`
- [X] T002 [P] Create `lib/turevweb/client.ts` with empty exported function stub: `fetchSupplierInventory()` — throws `new Error('Not implemented')`
- [X] T003 [P] Create `lib/turevweb/mapper.ts` with empty exported function stubs: `mapLocationId()`, `getLocationDisplayName()` — each throws `new Error('Not implemented')`
- [X] T004 [P] Create `lib/turevweb/bridge.ts` with empty exported function stub: `searchInventory()` — throws `new Error('Not implemented')`
- [X] T005 [P] Create test stub files: `lib/turevweb/client.test.ts`, `lib/turevweb/mapper.test.ts`, `lib/turevweb/bridge.test.ts` — each with one `describe` block and one `it.todo()` placeholder

**Checkpoint**: All 5 new files exist. `npx tsc --noEmit` reports zero errors.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add shared types and internal interfaces needed by all user stories.
All tasks in this phase must complete before any story implementation begins.

**⚠️ CRITICAL**: No user story implementation can begin until T006–T008 are complete.

- [X] T006 Add bridge types to `types/index.ts`: `BridgeSearchRequest`, `BridgeAllFailed`, `BridgeResult` — exact shapes from `specs/002-turevweb-bridge/data-model.md § Types added to types/index.ts`
- [X] T007 [P] Add internal `SupplierConfig` interface and `SUPPLIER_CONFIGS` constant array to `lib/turevweb/client.ts` — reads env vars `TUREVWEB_API_KEY`, `TUREVWEB_ENDPOINT`, `TUREVWEB_ACCOUNT_YOLCU360`, `TUREVWEB_ACCOUNT_RENTICAR`, `TUREVWEB_ACCOUNT_ENTERPRISE`; default `timeoutMs: 2500` per `specs/002-turevweb-bridge/data-model.md § Environment Variables`
- [X] T008 [P] Add internal `LocationMapping` interface to `lib/turevweb/mapper.ts` (not exported from `types/index.ts`) — exact fields from `specs/002-turevweb-bridge/data-model.md § mapper.ts`

**Checkpoint**: `npx tsc --noEmit` passes with zero errors. `BridgeResult` is importable from `@/types/index`.

---

## Phase 3: User Story 1 — Live Inventory Fetch Returns Normalized Vehicles (Priority: P1) 🎯 MVP

**Goal**: `searchInventory()` fires all 3 supplier requests in parallel, normalizes each
raw record into a `Vehicle` with `VehiclePricingAdmin` pricing, and returns a
`BridgeSearchResult` with `pricing.role === 'ADMIN'` on every vehicle.

**Independent Test**: Call `searchInventory({ pickupLocationCode: 'AYT', ... })` with a
mocked `fetchSupplierInventory()`. Verify at least one `Vehicle` in the result, `pricing.role === 'ADMIN'`
on every vehicle, and `Vehicle.id` matches `{SupplierCode}::{vehicleCode}::{rateCode}`.

### Contract Tests for User Story 1

- [X] T009 [P] [US1] Write contract tests in `lib/turevweb/client.test.ts`: test `fetchSupplierInventory()` returns a non-empty array when given a valid config and params fixture; throws on simulated HTTP error; throws when wrapped `Promise.race` timeout fires — tests MUST FAIL before T010
- [X] T010 [P] [US1] Write bridge contract tests in `lib/turevweb/bridge.test.ts`: mock all 3 suppliers returning fixture raw records; verify `searchInventory()` returns `BridgeSearchResult` (not `BridgeAllFailed`), all vehicles have `pricing.role === 'ADMIN'`, `Vehicle.id` matches `YOLCU360::CCAR::STANDARD-RATE` pattern — tests MUST FAIL before T011

### Implementation for User Story 1

- [X] T011 [US1] Implement `fetchSupplierInventory(config: SupplierConfig, params: BridgeSearchRequest): Promise<RawTurevwebVehicle[]>` in `lib/turevweb/client.ts`: build Turevweb XML request body with supplier `accountId` and shared `TUREVWEB_API_KEY`; POST to `TUREVWEB_ENDPOINT`; parse response XML with `fast-xml-parser` v4 (`ignoreAttributes: false`, `parseAttributeValue: true`); return raw vehicle array per `specs/002-turevweb-bridge/research.md § Decision 2`
- [X] T012 [US1] Implement `searchInventory(params: BridgeSearchRequest): Promise<BridgeResult>` skeleton in `lib/turevweb/bridge.ts`: fire all 3 `SUPPLIER_CONFIGS` with `Promise.allSettled`, each wrapped in `Promise.race` against a 2500ms `AbortController` timeout per `specs/002-turevweb-bridge/research.md § Decision 1`; for each fulfilled result call `normalizeVehicle(raw, supplierCode)` from `@/lib/turevweb/normalizer`; pass normalized array to `assembleSearchResult()` — return as `BridgeSearchResult`

**Checkpoint**: `npx jest lib/turevweb/client.test.ts lib/turevweb/bridge.test.ts` — all contract tests pass. A `searchInventory()` call with mocked supplier responses returns a properly typed `BridgeSearchResult`.

---

## Phase 4: User Story 2 — Location and Category Codes Mapped to Human-Readable Labels (Priority: P1)

**Goal**: Raw Turevweb location IDs (bare integer strings, e.g., `"101"`) are translated to
IATA codes (e.g., `"AYT"`) before appearing in `Vehicle.availability.*LocationCode`.
Unknown IDs return `"Unknown Location"` — the vehicle record is never dropped.

**Independent Test**: Call `mapLocationId('101')` → verify result is `'AYT'`. Call
`mapLocationId('9999')` → verify result is `'Unknown Location'` with no thrown error.
Call `searchInventory()` with raw record containing `PickupLocation: '101'` → verify
`vehicle.availability.pickupLocationCode === 'AYT'` in the result.

### Contract Tests for User Story 2

- [X] T013 [P] [US2] Write contract tests in `lib/turevweb/mapper.test.ts`: `mapLocationId('101')` → `'AYT'`; `mapLocationId('9999')` → `'Unknown Location'`; `getLocationDisplayName('101')` → `'Antalya Airport'`; `getLocationDisplayName('')` → `'Unknown Location'` without throwing — tests MUST FAIL before T014

### Implementation for User Story 2

- [X] T014 [US2] Implement mapper module in `lib/turevweb/mapper.ts`: import and parse `data/location-mappings.json` at module load time; build `Map<string, LocationMapping>` from the JSON array keyed by `turevwebId`; implement `mapLocationId(id: string): string` (returns `iataCode` or `'Unknown Location'`); implement `getLocationDisplayName(id: string): string` (returns `displayName` or `'Unknown Location'`) per `specs/002-turevweb-bridge/research.md § Decision 3`
- [X] T015 [US2] Integrate mapper into bridge pipeline in `lib/turevweb/bridge.ts`: before calling `normalizeVehicle()` for each raw record, spread the raw record and replace `PickupLocation` and `DropoffLocation` with `mapLocationId(raw.PickupLocation)` and `mapLocationId(raw.DropoffLocation)` — ensures `Vehicle.availability.*LocationCode` always contains IATA codes, never raw numeric strings

**Checkpoint**: `npx jest lib/turevweb/mapper.test.ts` — all contract tests pass. Integration: a `searchInventory()` call with raw record containing `PickupLocation: '101'` returns `vehicle.availability.pickupLocationCode === 'AYT'`.

---

## Phase 5: User Story 3 — Partial Supplier Failure Handled Gracefully (Priority: P2)

**Goal**: When one or more suppliers fail (network error, timeout, XML parse error), the bridge
returns results from the working suppliers with `failedSuppliers` populated. When all three
fail, the bridge returns `{ type: 'ALL_SUPPLIERS_UNAVAILABLE' }` so the Route Handler
can respond with HTTP 503.

**Independent Test**: Mock one supplier to reject. Verify `result.failedSuppliers` contains
that supplier's code and `result.vehicles` contains records from the other two.
Mock all three to reject. Verify the returned value satisfies `'type' in result && result.type === 'ALL_SUPPLIERS_UNAVAILABLE'`.

### Contract Tests for User Story 3

- [X] T016 [P] [US3] Write failure contract tests in `lib/turevweb/bridge.test.ts`: mock Enterprise to reject → `failedSuppliers` contains `'ENTERPRISE'` and `vehicles` has records from Yolcu360 + Renticar; mock all 3 to reject → `'type' in result` is true; mock all 3 to succeed → `failedSuppliers` is `[]` — tests MUST FAIL before T017

### Implementation for User Story 3

- [X] T017 [US3] Implement failure handling in `lib/turevweb/bridge.ts`: process `Promise.allSettled` results — for each `rejected` result add the corresponding `supplierCode` to `failedSuppliers`; if every result was rejected return `{ type: 'ALL_SUPPLIERS_UNAVAILABLE' } satisfies BridgeAllFailed`; skip zero/missing `NetRate` records per `specs/002-turevweb-bridge/research.md § Decision 5` (log at debug level, do not throw)

**Checkpoint**: `npx jest lib/turevweb/bridge.test.ts` — all failure contract tests pass. Partial failure and all-failed cases both return correctly typed `BridgeResult`.

---

## Phase 6: User Story 4 — Result Set Capped and Ordered by Price (Priority: P3)

**Goal**: The aggregated vehicle list is sorted by `finalPriceCents` ascending and capped at
50 before being returned. The cheapest vehicle always appears first in the result.

**Independent Test**: Provide 60 mock vehicle records with randomized prices.
Verify `result.vehicles.length === 50`. Verify `result.vehicles[0].pricing.finalPriceCents` ≤
`result.vehicles[1].pricing.finalPriceCents`.

### Contract Tests for User Story 4

- [X] T018 [P] [US4] Write cap/sort tests in `lib/turevweb/bridge.test.ts`: mock 60 vehicles with shuffled `finalPriceCents` values → `result.vehicles.length === 50`; verify `result.vehicles` is sorted ascending by `finalPriceCents`; verify `result.totalCount === 50` — tests MUST FAIL before T019

### Implementation for User Story 4

- [X] T019 [US4] Implement sort-before-cap in `lib/turevweb/bridge.ts`: after aggregating all fulfilled vehicle arrays, sort the combined list by `(v.pricing as VehiclePricingAdmin).finalPriceCents` ascending before passing to `assembleSearchResult()` — `assembleSearchResult()` (from feature 001) enforces the 50-vehicle cap per SC-007

**Checkpoint**: `npx jest lib/turevweb/bridge.test.ts` — all cap/sort tests pass. Verify `result.vehicles` order and length are correct across all test cases.

---

## Phase 7: Route Handler Integration

**Purpose**: Wire the real bridge into the search Route Handler, replacing the placeholder stub.

- [X] T020 [US1] Update `app/api/search/route.ts`: replace placeholder `turevwebClient` stub with `import { searchInventory } from '@/lib/turevweb/bridge'`; call `searchInventory(bridgeParams)` with params built from `SearchParamsSchema.safeParse()` output; add `'type' in bridgeResult` discriminant check before destructuring — return HTTP 503 for `BridgeAllFailed`; project pricing per vehicle with `projectPricing(v.pricing as VehiclePricingAdmin, role)` before JSON response per `specs/002-turevweb-bridge/quickstart.md`

**Checkpoint**: `npx tsc --noEmit` — zero errors. `app/api/search/route.ts` imports all types from `@/types/index` and bridge from `@/lib/turevweb/bridge`. Route Handler fully typed with no `any`.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: JSDoc, type-check, coverage, quickstart validation.

- [X] T021 [P] Add JSDoc comment blocks to `searchInventory()` in `lib/turevweb/bridge.ts`, `fetchSupplierInventory()` in `lib/turevweb/client.ts`, `mapLocationId()` and `getLocationDisplayName()` in `lib/turevweb/mapper.ts` — one-line description + `@param` + `@returns` + `@throws` where applicable
- [X] T022 [P] Run `npx tsc --noEmit` across entire project and fix any type errors introduced by new exports in `types/index.ts`
- [X] T023 [P] Run `npx jest lib/turevweb/ --coverage` — confirm >80% branch and statement coverage on `bridge.ts`, `client.ts`, and `mapper.ts`
- [X] T024 Validate quickstart.md code examples compile: copy the Route Handler snippet from `specs/002-turevweb-bridge/quickstart.md` into a temp `.ts` scratch file and confirm `tsc` accepts it with no errors — delete scratch file after

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately. T002–T005 are parallel.
- **Foundational (Phase 2)**: Depends on Phase 1. T007 and T008 can run in parallel with each other.
- **US1 (Phase 3)**: Depends on Phase 2. T009 and T010 are parallel (different files); T011 must follow T009; T012 must follow T010.
- **US2 (Phase 4)**: Depends on Phase 2. T013 parallel with T014 is not allowed (T013 must fail before T014). T015 requires T012 (bridge skeleton) and T014 (mapper) to be complete.
- **US3 (Phase 5)**: Depends on Phase 3 (requires T012 bridge skeleton).
- **US4 (Phase 6)**: Depends on Phase 3 (requires T012 bridge skeleton).
- **Integration (Phase 7)**: Depends on Phase 3, 4, 5, and 6 all complete.
- **Polish (Final)**: Depends on all phases complete.

### User Story Dependencies

- **US1 (P1)**: After Foundational — no story dependencies.
- **US2 (P1)**: After US1 skeleton (T012) and mapper (T014) — requires both complete before T015 integration.
- **US3 (P2)**: After US1 skeleton (T012) — reuses bridge orchestrator.
- **US4 (P3)**: After US1 skeleton (T012) — reuses bridge orchestrator.

### Within Each User Story

- Contract tests MUST be written and FAIL before implementation tasks.
- Mapper (T014) MUST complete before bridge integration (T015).
- Bridge skeleton (T012) MUST complete before failure (T017) and sort (T019) layers.

### Parallel Opportunities

```bash
# Phase 1 — all parallel after T001:
T002 lib/turevweb/client.ts  &  T003 lib/turevweb/mapper.ts  &  T004 lib/turevweb/bridge.ts  &  T005 test stubs

# Phase 3 — parallel contract test writing:
T009 client.test.ts  &  T010 bridge.test.ts (both must fail before implementation)

# Phase 5 + Phase 6 — parallel after T012:
T016 failure tests (→ T017)  &  T018 cap/sort tests (→ T019)

# Polish — all parallel:
T021 JSDoc  &  T022 tsc  &  T023 coverage  then  T024 quickstart validation
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup (T001–T005)
2. Complete Phase 2: Foundational types (T006–T008)
3. Complete Phase 3: Live inventory fetch (T009–T012)
4. Complete Phase 4: Location mapping (T013–T015)
5. **STOP and VALIDATE**: `npx jest lib/turevweb/` passes. A `searchInventory()` call returns normalized vehicles with IATA location codes.
6. The Route Handler can now return real inventory data.

### Incremental Delivery

1. Phase 1 + 2 → scaffold ready
2. Phase 3 (US1) → live inventory fetch works end-to-end with mocked location IDs
3. Phase 4 (US2) → location codes are human-readable; vehicle cards can display "Antalya Airport"
4. Phase 5 (US3) → partial supplier failure handled; platform stays up when one supplier is down
5. Phase 6 (US4) → results sorted and capped; cheapest vehicles always shown first
6. Phase 7 → Route Handler wired to real bridge; search endpoint returns live data
7. Polish → full coverage, JSDoc, quickstart validated

---

## Notes

- `[P]` tasks involve different files — true parallel execution with no merge conflicts.
- Contract tests MUST be written and FAIL before implementation — verify with `npx jest` before writing logic.
- `toCents()` (from feature 001) is the only `parseFloat` permitted. All other math is integer.
- The bridge NEVER calls `projectPricing()` — always returns `VehiclePricingAdmin`. The Route Handler projects.
- `normalizeVehicle()` from feature 001 is used unchanged — the mapper pre-processes the raw record, not the normalizer.
- The 50-vehicle cap is enforced by `assembleSearchResult()` (from feature 001) — bridge just sorts before passing.
- `data/location-mappings.json` is loaded once at module init — not per request.
