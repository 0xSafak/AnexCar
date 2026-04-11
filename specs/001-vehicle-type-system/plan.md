# Implementation Plan: Vehicle Universal Type System

**Branch**: `001-vehicle-type-system` | **Date**: 2026-04-11 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-vehicle-type-system/spec.md`

## Summary

Define a canonical `Vehicle` TypeScript type that normalizes raw inventory data
from all three Turevweb-aggregated suppliers (Yolcu360, Renticar, Enterprise)
into a single, stable data shape. The type includes nested types for technical
specs (ACRISS-parsed), imagery (capped at 1 primary + 4 gallery), supplier
identity, role-projected pricing, and availability window.

Three pure functions accompany the type:
1. **ACRISS parser** — decodes a 4-character ACRISS code into human-readable fields.
2. **Normalizer** — maps raw Turevweb XML-parsed data to a `Vehicle`.
3. **Projection** — strips sensitive pricing fields by consumer role before API response.

No database models. No UI components. This is a pure data-layer feature.

## Technical Context

**Language/Version**: TypeScript 5 (strict mode), Node.js 20+
**Primary Dependencies**: Zod v3 (runtime validation at API boundary), fast-xml-parser v4 (XML→JS, upstream in Turevweb bridge)
**Storage**: N/A — Vehicle records are ephemeral; never written to DB (FR-015)
**Testing**: Jest — unit tests for normalizer, ACRISS parser, and projection layer
**Target Platform**: Next.js 14 Route Handlers (server-side only)
**Project Type**: Shared type library + normalization pure-function + role projection utility
**Performance Goals**: <50ms normalization per record (SC-006); ≤50 records per search (SC-007)
**Constraints**: All price values integer cents; no float arithmetic; role-based field projection mandatory
**Scale/Scope**: 3 suppliers, max 50 vehicles per search, 3 consumer roles (TRAVELER, SUBAGENT, ADMIN)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Spec read**: `specs/001-vehicle-type-system/spec.md` read in full; 5 clarifications resolved.
- [x] **Data contract confirmed**: All types derived from FR-001–016 and spec entities. No invented fields.
- [x] **Integer cents**: All price fields typed as `number` (integer cents). No `Decimal`/`Float`.
- [x] **No float arithmetic**: Only `Math.round()` used during cent conversion in normalizer.
- [x] **Role visibility**: Projection layer omits `netRateCents` and `markupAmountCents` from TRAVELER/SUBAGENT responses.
- [x] **Stack compliance**: No new dependencies. Zod and fast-xml-parser are locked-stack.
- [x] **Type safety**: All types exported from `/types/index.ts`. No `any`. Discriminated union on `VehiclePricing`.
- [x] **Design tokens**: N/A — no UI components in this feature.
- [x] **Test stub**: `normalizer.test.ts`, `acriss.test.ts`, `projection.test.ts` created as stubs.
- [x] **Content strings**: N/A — no UI copy in this feature.

**ALL GATES PASS ✅**

## Project Structure

### Documentation (this feature)

```text
specs/001-vehicle-type-system/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   └── search-api.md    ← Phase 1 output
└── tasks.md             ← Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
types/
└── index.ts                        ← All Vehicle* types exported here

lib/
└── turevweb/
    ├── normalizer.ts               ← Pure fn: raw XML data → Vehicle
    ├── normalizer.test.ts          ← Unit test stub
    ├── acriss.ts                   ← ACRISS 4-char code → AcrissBreakdown
    ├── acriss.test.ts              ← Unit test stub
    ├── projection.ts               ← Role-based VehiclePricing projection
    └── projection.test.ts          ← Unit test stub
```

**Structure Decision**: Next.js App Router convention. Types in `/types/index.ts` per
constitution. No Prisma models — Vehicle is ephemeral. No components — data layer only.

## Complexity Tracking

> No constitution violations. Section intentionally empty.
