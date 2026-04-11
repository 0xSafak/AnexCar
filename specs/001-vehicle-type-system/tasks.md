---
description: "Task list for Vehicle Universal Type System"
---

# Tasks: Vehicle Universal Type System

**Input**: Design documents from `specs/001-vehicle-type-system/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅

**Tests**: Contract tests included for role-based pricing (SC-003 is a critical security requirement).
No full unit test suites generated here — stubs are created; test bodies are implementation tasks.

**Organization**: Tasks grouped by user story to enable independent delivery of each increment.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story this task belongs to (US1, US2, US3)
- Exact file paths included in every task

## Path Conventions

- **Types**: `types/index.ts`
- **Business logic**: `lib/turevweb/[module].ts`
- **Test stubs**: `lib/turevweb/[module].test.ts`
- **API handlers**: `app/api/search/route.ts`
- **Specs**: `specs/001-vehicle-type-system/`

---

## Phase 1: Setup

**Purpose**: Create the file scaffold. No logic yet — just empty files with correct exports.

- [X] T001 Create `types/index.ts` with a single placeholder comment: `// Vehicle type system — see data-model.md`
- [X] T002 [P] Create `lib/turevweb/acriss.ts` with empty exported function stubs: `parseAcriss()`
- [X] T003 [P] Create `lib/turevweb/normalizer.ts` with empty exported function stubs: `normalizeVehicle()`, `SearchParamsSchema`
- [X] T004 [P] Create `lib/turevweb/projection.ts` with empty exported function stub: `projectPricing()`
- [X] T005 [P] Create test stub files: `lib/turevweb/acriss.test.ts`, `lib/turevweb/normalizer.test.ts`, `lib/turevweb/projection.test.ts` — each with one `describe` block and one `it.todo()` placeholder

**Checkpoint**: All 6 files exist. TypeScript compiler reports no errors (empty stubs are valid).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define all types in `types/index.ts`. Every user story depends on these.
All tasks in this phase target a single file — complete sequentially.

**⚠️ CRITICAL**: No user story implementation can begin until T006–T011 are complete.

- [X] T006 Add enumeration types to `types/index.ts`: `SupplierCode`, `UserRole`, `Transmission`, `Currency` — exact values from `specs/001-vehicle-type-system/data-model.md § Enumerations`
- [X] T007 [P] Add ACRISS types to `types/index.ts`: `AcrissCategory`, `AcrissVehicleType`, `AcrissBreakdown` — exact fields from `specs/001-vehicle-type-system/data-model.md § ACRISS Types`
- [X] T008 Add vehicle sub-types to `types/index.ts`: `VehicleSpecs`, `VehicleImagery`, `MileagePolicy`, `SupplierInfo`, `VehicleAvailability` — exact fields from `specs/001-vehicle-type-system/data-model.md § Vehicle Sub-Types`
- [X] T009 Add pricing discriminated union to `types/index.ts`: `VehiclePricingBase`, `VehiclePricingTraveler`, `VehiclePricingSubAgent`, `VehiclePricingAdmin`, `VehiclePricing` — exact structure from `specs/001-vehicle-type-system/data-model.md § Pricing Types`
- [X] T010 Add root types to `types/index.ts`: `Vehicle`, `SearchResult` — exact fields from `specs/001-vehicle-type-system/data-model.md § Root Vehicle Type` and `§ Search Response Envelope`
- [X] T011 Add internal raw type `RawTurevwebVehicle` to `lib/turevweb/normalizer.ts` (not exported from `types/index.ts`) — exact fields from `specs/001-vehicle-type-system/data-model.md § Internal Raw Types`

**Checkpoint**: `npx tsc --noEmit` passes with zero errors. All types exported correctly from `types/index.ts`.

---

## Phase 3: User Story 1 — Traveler sees consistent vehicle cards (Priority: P1) 🎯 MVP

**Goal**: Any UI component importing `Vehicle` from `types/index.ts` can render a complete
traveler-facing vehicle card with no undefined fields and no supplier-specific data.
The ACRISS parser converts a 4-char code into human-readable category, type,
transmission, and AC fields — enabling the category display on the card.

**Independent Test**: Call `parseAcriss('CCAR')` → verify output matches
`{ raw: 'CCAR', category: 'Compact', vehicleType: '2/4 Door', transmission: 'automatic', airConditioning: true }`.
Call `parseAcriss('ZZZZ')` → verify output contains `category: 'Other'` with no thrown error.

### Contract Test for User Story 1

- [X] T012 [P] [US1] Write contract test in `lib/turevweb/acriss.test.ts` — test `parseAcriss()` with known codes (CCAR, EDMR, SFAR), unknown codes (ZZZZ), and single-char boundary cases. Tests MUST FAIL before T013.

### Implementation for User Story 1

- [X] T013 [US1] Implement ACRISS lookup table in `lib/turevweb/acriss.ts`: define position maps for all 4 ACRISS characters using the table in `specs/001-vehicle-type-system/research.md § Decision 1`. Unknown values return `'Other'`. Raw code always preserved.
- [X] T014 [US1] Implement `parseAcriss(code: string): AcrissBreakdown` in `lib/turevweb/acriss.ts` — call position maps, derive `transmission` from position 3, `airConditioning` from position 4. Import `AcrissBreakdown` from `types/index.ts`.
- [X] T015 [P] [US1] Add `SearchParamsSchema` Zod schema to `lib/turevweb/normalizer.ts` and export `SearchParams` type — exact shape from `specs/001-vehicle-type-system/data-model.md § Validation Schema`
- [X] T016 [P] [US1] Verify `types/index.ts` exports are importable: write a one-line import smoke test at the top of `lib/turevweb/acriss.test.ts` confirming `Vehicle`, `VehiclePricing`, `AcrissBreakdown` all import without error

**Checkpoint**: `npx jest lib/turevweb/acriss.test.ts` — all contract tests pass.
A `Vehicle` object can be constructed in a test file with all required fields without TypeScript errors.

---

## Phase 4: User Story 2 — System normalizes multi-supplier inventory (Priority: P2)

**Goal**: A single `normalizeVehicle()` pure function accepts raw Turevweb XML-parsed data
and its supplier code, and returns a fully typed `Vehicle` with `VehiclePricingAdmin`
pricing (full internal data — net rate, markup, spread included). Role-based stripping
is handled exclusively by `projectPricing()` and never inside the normalizer.
A `SearchResult` envelope carries the vehicle list and the `failedSuppliers` array.

**Independent Test**: Call `normalizeVehicle(rawYolcu360Record, 'YOLCU360')` →
verify all 9 required top-level fields are present, `pricing.role === 'ADMIN'`,
and `pricing.netRateCents` is a positive integer.
Call `normalizeVehicle(rawRecordWithNoImages, 'RENTICAR')` → verify `imagery.primary`
is the placeholder URL and `imagery.gallery` is `[]`.

### Contract Tests for User Story 2

- [X] T017 [P] [US2] Write normalizer contract tests in `lib/turevweb/normalizer.test.ts`:
  - Test output has `id` matching pattern `{supplierCode}::{vehicleCode}::{rateCode}`
  - Test `imagery.gallery.length <= 4` when supplier sends 10 images
  - Test `imagery.primary` is placeholder when supplier sends zero images
  - Test decimal `NetRate` string `"142.50"` → `finalPriceCents: 14250` (no float)
  - Test `mileage` is `{ type: 'unlimited' }` when `KmIncluded === 'Unlimited'`
  - Tests MUST FAIL before T018.

### Implementation for User Story 2

- [X] T018 [US2] Implement vehicle ID derivation in `lib/turevweb/normalizer.ts`: pure function `deriveVehicleId(supplierCode: SupplierCode, vehicleCode: string, rateCode: string): string` returning `"${supplierCode}::${vehicleCode}::${rateCode}"` — per `specs/001-vehicle-type-system/research.md § Decision 3`
- [X] T019 [US2] Implement image normalization in `lib/turevweb/normalizer.ts`: pure function `normalizeImagery(raw: RawTurevwebVehicle): VehicleImagery` — handle XML single-item vs array quirk, cap gallery at 4, apply placeholder constant (`VEHICLE_IMAGE_PLACEHOLDER`) when primary is absent
- [X] T020 [US2] Implement mileage policy normalization in `lib/turevweb/normalizer.ts`: pure function `normalizeMileage(kmIncluded: string): MileagePolicy` — return `{ type: 'unlimited' }` when value is `'Unlimited'`, else `{ type: 'limited', kmPerDay: Math.round(Number(kmIncluded)) }`
- [X] T021 [US2] Implement cent conversion in `lib/turevweb/normalizer.ts`: pure function `toCents(decimalString: string): number` — uses `Math.round(parseFloat(decimalString) * 100)`. No other float arithmetic permitted anywhere in the file.
- [X] T022 [US2] Implement `normalizeVehicle(raw: RawTurevwebVehicle, supplierCode: SupplierCode): Vehicle` in `lib/turevweb/normalizer.ts` — compose all sub-functions (T018–T021, `parseAcriss` from T014). Always produces `VehiclePricingAdmin` with full pricing data (netRateCents, markupAmountCents, spreadCents). Never accepts a `role` parameter — role-based projection is the sole responsibility of `projectPricing()`. Import all types from `types/index.ts`.
- [X] T023 [US2] Implement `SearchResult` assembly helper in `lib/turevweb/normalizer.ts`: pure function `assembleSearchResult(vehicles: Vehicle[], failedSuppliers: SupplierCode[]): SearchResult` — applies 50-vehicle cap, returns `{ vehicles: capped, failedSuppliers, totalCount: capped.length }`

**Checkpoint**: `npx jest lib/turevweb/normalizer.test.ts` — all contract tests pass.
Verify `tsCents('142.50') === 14250` and `toCents('0.01') === 1`.

---

## Phase 5: User Story 3 — Sub-agent sees commission-adjusted pricing (Priority: P3)

**Goal**: A `projectPricing()` pure function accepts a fully-populated
`VehiclePricingAdmin` object and a `UserRole`, and returns the appropriately
narrowed `VehiclePricing` union member — with sensitive fields (`netRateCents`,
`markupAmountCents`) stripped for non-ADMIN callers. The TypeScript compiler
enforces the return type at every call site.

**Independent Test**: Call `projectPricing(adminPricing, 'TRAVELER')` →
verify result has `role: 'TRAVELER'`, no `netRateCents`, no `markupAmountCents`.
Call `projectPricing(adminPricing, 'SUBAGENT')` → verify result has
`role: 'SUBAGENT'`, `commissionCents`, `commissionPct`, no `netRateCents`.
Call `projectPricing(adminPricing, 'ADMIN')` → verify all fields present.

### Contract Tests for User Story 3

- [X] T024 [P] [US3] Write projection contract tests in `lib/turevweb/projection.test.ts`:
  - TRAVELER: `netRateCents` and `markupAmountCents` are NOT in output (check with `'netRateCents' in result`)
  - SUBAGENT: `commissionCents` and `commissionPct` ARE in output; sensitive fields are NOT
  - ADMIN: All fields present including `netRateCents`, `markupAmountCents`, `spreadCents`
  - All 3 roles: `finalPriceCents` and `currency` always present
  - Tests MUST FAIL before T025.

### Implementation for User Story 3

- [X] T025 [US3] Implement `projectPricing(pricing: VehiclePricingAdmin, role: UserRole): VehiclePricing` in `lib/turevweb/projection.ts` using a `switch` on `role`. Each branch returns an object literal typed to the correct union member — no `any`, no type assertions. Import all pricing types from `types/index.ts`.
- [X] T026 [US3] Wire projection into the Route Handler scaffold: create `app/api/search/route.ts` with `GET` handler that: validates query params with `SearchParamsSchema`, reads session role via `getUserRole()` placeholder, calls `assembleSearchResult()` with projection applied per vehicle, returns typed `SearchResult` JSON — per `specs/001-vehicle-type-system/contracts/search-api.md`
- [X] T027 [P] [US3] Add role-based response shape tests to `lib/turevweb/projection.test.ts`: verify that calling the Route Handler (via direct function call, not HTTP) with a mocked SUBAGENT session returns `pricing.role === 'SUBAGENT'` on every vehicle in the result

**Checkpoint**: `npx jest lib/turevweb/projection.test.ts` — all contract tests pass.
`npx tsc --noEmit` — zero errors across all new files.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Hardening, documentation alignment, final type-check.

- [X] T028 [P] Run `npx tsc --noEmit` across entire project and fix any type errors introduced by new exports in `types/index.ts`
- [X] T029 [P] Verify `VEHICLE_IMAGE_PLACEHOLDER` constant is defined in `lib/turevweb/normalizer.ts` and not hardcoded inline — extract to a named constant at the top of the file
- [X] T030 Add JSDoc comment blocks to `parseAcriss()`, `normalizeVehicle()`, and `projectPricing()` in their respective files — one-line description + `@param` + `@returns`
- [X] T031 [P] Run `npx jest --coverage` across all three test files and confirm >80% coverage on the implemented functions
- [X] T032 Validate quickstart.md code examples compile: copy each snippet from `specs/001-vehicle-type-system/quickstart.md` into a temp `.ts` scratch file and confirm `tsc` accepts them with no errors — delete scratch file after

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately. All T001–T005 are parallel.
- **Foundational (Phase 2)**: Depends on Phase 1. T006–T011 must complete before any story work.
  T007 can run in parallel with T006 (different type groups in same file — coordinate to avoid conflicts).
- **US1 (Phase 3)**: Depends on Phase 2 completion.
- **US2 (Phase 4)**: Depends on Phase 2 + US1 (uses `parseAcriss` from T014).
- **US3 (Phase 5)**: Depends on Phase 2. Can start after T009 (pricing types). Independent of US2 logic.
- **Polish (Final)**: Depends on all stories complete.

### User Story Dependencies

- **US1 (P1)**: After Foundational — no story dependencies.
- **US2 (P2)**: After US1 — reuses `parseAcriss()`.
- **US3 (P3)**: After Foundational — independent of US1/US2 logic; only needs pricing types.

### Within Each User Story

- Contract tests MUST be written and FAIL before implementation tasks.
- `parseAcriss()` (T013–T014) MUST complete before `normalizeVehicle()` (T022).
- All sub-functions (T018–T021) MUST complete before `normalizeVehicle()` assembly (T022).

### Parallel Opportunities

```bash
# Phase 1 — all in parallel:
T002 lib/turevweb/acriss.ts  &  T003 lib/turevweb/normalizer.ts  &  T004 lib/turevweb/projection.ts  &  T005 test stubs

# Phase 3 — after T012 written and failing:
T013 lookup table  &  T015 Zod schema  &  T016 import smoke test

# Phase 5 — T024 and T025 sequentially, then T027 in parallel with T026:
T024 (contract tests)  →  T025 (projection fn)  →  T026 & T027 in parallel
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T005)
2. Complete Phase 2: Foundational types (T006–T011)
3. Complete Phase 3: ACRISS parser + base types (T012–T016)
4. **STOP and VALIDATE**: `npx jest acriss.test.ts` passes. A `Vehicle` object compiles.
5. Any UI component can now import and render vehicle card data.

### Incremental Delivery

1. Phase 1 + 2 → Types scaffold ready
2. Phase 3 (US1) → ACRISS parsing works; vehicle card UI can be built
3. Phase 4 (US2) → Normalization complete; `GET /api/search` can return real data
4. Phase 5 (US3) → Role projection complete; B2B sub-agent panel can render commissions
5. Polish → Full test coverage, JSDoc, quickstart validated

---

## Notes

- `[P]` tasks involve different files — true parallel execution with no merge conflicts.
- Contract tests must FAIL before implementation — verify with `npx jest` before writing logic.
- `toCents()` is the only place `parseFloat` is permitted. All other math is integer only.
- `projectPricing()` return type is `VehiclePricing` (the union) — TypeScript will enforce this.
- `RawTurevwebVehicle` lives in `normalizer.ts` only — never re-exported from `types/index.ts`.
- The 50-vehicle cap (SC-007) is enforced in `assembleSearchResult()` (T023), not in the Route Handler.
