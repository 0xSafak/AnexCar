# Implementation Plan: Turevweb Inventory Bridge

**Branch**: `002-turevweb-bridge` | **Date**: 2026-04-12 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/002-turevweb-bridge/spec.md`

## Summary

Implement a server-side inventory bridge that fetches live vehicle data from the
Turevweb XML API for all three configured suppliers (Yolcu360, Renticar, Enterprise)
in parallel, maps raw location IDs to canonical IATA codes, normalizes each record
into the `Vehicle` type defined in feature 001, and returns a `BridgeResult` that
the Route Handler assembles into a JSON response.

Three new modules:
1. **`lib/turevweb/client.ts`** — HTTP fetch + XML parse per supplier
2. **`lib/turevweb/mapper.ts`** — location ID → IATA code lookup (O(1) Map)
3. **`lib/turevweb/bridge.ts`** — orchestrator: parallel fetch, normalize, sort, cap

Plus a static data file:
4. **`data/location-mappings.json`** — human-editable location mapping table

Existing modules from feature 001 (`normalizer.ts`, `acriss.ts`, `projection.ts`)
are reused without modification.

## Technical Context

**Language/Version**: TypeScript 5 (strict mode), Node.js 20+
**Primary Dependencies**: `fast-xml-parser` v4 (locked stack), `zod` v3 (locked stack) — no new deps
**Storage**: N/A — all Vehicle records are ephemeral; never written to DB (FR-015)
**Testing**: Jest — unit + integration tests for bridge, client, and mapper
**Target Platform**: Next.js 14 Route Handlers (server-side only; never called from Client Components)
**Project Type**: Internal service module (pure TypeScript, no HTTP server)
**Performance Goals**: Full 3-supplier response in <3s (SC-001); per-supplier timeout 2500ms
**Constraints**: No new libraries; integer cents only; `Promise.allSettled` for parallel fetch; no DB writes
**Scale/Scope**: 3 suppliers, max 50 vehicles per search, static JSON mapping table for v1

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Spec read**: `specs/002-turevweb-bridge/spec.md` read in full; 5 clarifications resolved.
- [x] **Data contract confirmed**: All types derived from spec entities and feature 001 types. No invented fields.
- [x] **Integer cents**: `toCents()` (from feature 001) is the sole conversion point; `Math.round()` only.
- [x] **No float arithmetic**: `toCents()` is the only `parseFloat` call; all subsequent math is integer.
- [x] **Role visibility**: Bridge always outputs `VehiclePricingAdmin`; `projectPricing()` in Route Handler strips fields per role.
- [x] **Stack compliance**: No new dependencies. `fast-xml-parser` v4 and `zod` v3 are locked-stack.
- [x] **Type safety**: No `any`. `BridgeResult` discriminated union. All types in `types/index.ts`.
- [x] **Design tokens**: N/A — no UI components in this feature.
- [x] **Test stub**: `bridge.test.ts`, `client.test.ts`, `mapper.test.ts` created as stubs.
- [x] **Content strings**: N/A — no UI copy in this feature.

**ALL GATES PASS ✅**

## Project Structure

### Documentation (this feature)

```text
specs/002-turevweb-bridge/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   └── bridge-api.md    ← Phase 1 output
└── tasks.md             ← Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
data/
└── location-mappings.json          ← static JSON mapping table (human-editable)

lib/
└── turevweb/
    ├── acriss.ts                   ← EXISTING (001) — unchanged
    ├── acriss.test.ts              ← EXISTING (001) — unchanged
    ├── normalizer.ts               ← EXISTING (001) — unchanged
    ├── normalizer.test.ts          ← EXISTING (001) — unchanged
    ├── projection.ts               ← EXISTING (001) — unchanged
    ├── projection.test.ts          ← EXISTING (001) — unchanged
    ├── client.ts                   ← NEW: HTTP fetch + XML parse per supplier
    ├── client.test.ts              ← NEW: unit test stub
    ├── mapper.ts                   ← NEW: location ID → IATA code lookup
    ├── mapper.test.ts              ← NEW: unit test stub
    ├── bridge.ts                   ← NEW: parallel orchestrator → BridgeResult
    └── bridge.test.ts              ← NEW: integration test stub

types/
└── index.ts                        ← EXTENDED: add BridgeSearchRequest, BridgeResult, BridgeAllFailed

app/
└── api/
    └── search/
        └── route.ts                ← UPDATED: replace placeholder turevwebClient with real searchInventory()
```

**Structure Decision**: Extends the existing `lib/turevweb/` module from feature 001.
The bridge is a pure server-side module with no UI or DB surface. The `data/` directory
is new — a conventional location for static JSON data files that ship with the app.

## Complexity Tracking

> No constitution violations. Section intentionally empty.
