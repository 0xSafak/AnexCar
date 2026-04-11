# Data Model: Turevweb Inventory Bridge

**Phase**: 1 | **Date**: 2026-04-12 | **Research**: [research.md](research.md)
**Output files**: `lib/turevweb/client.ts`, `lib/turevweb/mapper.ts`, `data/location-mappings.json`

---

## Overview

This feature adds the live inventory fetch layer on top of the type system defined
in feature 001. No new Prisma models — all data is ephemeral. Two new internal
modules are introduced:

- `lib/turevweb/client.ts` — HTTP fetch + XML parse per supplier
- `lib/turevweb/mapper.ts` — location ID → canonical label lookup

The existing `lib/turevweb/normalizer.ts` (from feature 001) is reused unchanged.

---

## Types added to `types/index.ts`

```ts
// Input to the bridge — mirrors SearchParams but typed explicitly for the bridge boundary
export interface BridgeSearchRequest {
  pickupLocationCode: string;   // IATA or canonical label (already mapped by caller)
  dropoffLocationCode: string;
  pickupDatetime: string;       // ISO 8601
  dropoffDatetime: string;      // ISO 8601
  driverAgeGroup: '18-25' | '26-65' | '65+';
  currency: Currency;           // 'EUR' | 'USD' | 'TRY'
}

// Bridge success result — identical shape to SearchResult
// Re-exported for clarity at the bridge boundary
export type BridgeSearchResult = SearchResult;

// Bridge all-failed sentinel — returned instead of BridgeSearchResult when no supplier responds
export interface BridgeAllFailed {
  type: 'ALL_SUPPLIERS_UNAVAILABLE';
}

// Union — the bridge returns one of these two shapes
export type BridgeResult = BridgeSearchResult | BridgeAllFailed;
```

---

## Internal Types (stay in their respective modules — never in `types/index.ts`)

### `lib/turevweb/client.ts`

```ts
// Per-supplier configuration — loaded from environment variables at startup
interface SupplierConfig {
  supplierCode: SupplierCode;          // 'YOLCU360' | 'RENTICAR' | 'ENTERPRISE'
  turevwebAccountId: string;           // per-supplier account ID (env var)
  timeoutMs: number;                   // default: 2500
}

// The three configured suppliers — instantiated from env vars at module load time
// (Not exported — internal to client.ts)
```

### `lib/turevweb/mapper.ts`

```ts
// One entry in the location mapping table — mirrors data/location-mappings.json schema
interface LocationMapping {
  turevwebId: string;      // bare integer string from XML, e.g. "101"
  iataCode: string;        // canonical airport/location code, e.g. "AYT"
  displayName: string;     // human-readable, e.g. "Antalya Airport"
  city: string;            // e.g. "Antalya"
  country: string;         // ISO 3166-1 alpha-2, e.g. "TR"
}

// Exported functions from mapper.ts:
// mapLocationId(turevwebId: string): string  → returns iataCode or 'Unknown Location'
// getLocationDisplayName(turevwebId: string): string  → returns displayName or 'Unknown Location'
```

---

## Data File: `data/location-mappings.json`

Schema — JSON array of `LocationMapping` objects:

```json
[
  {
    "turevwebId": "101",
    "iataCode": "AYT",
    "displayName": "Antalya Airport",
    "city": "Antalya",
    "country": "TR"
  },
  {
    "turevwebId": "102",
    "iataCode": "IST",
    "displayName": "Istanbul Airport",
    "city": "Istanbul",
    "country": "TR"
  },
  {
    "turevwebId": "103",
    "iataCode": "SAW",
    "displayName": "Istanbul Sabiha Gökçen Airport",
    "city": "Istanbul",
    "country": "TR"
  },
  {
    "turevwebId": "104",
    "iataCode": "ESB",
    "displayName": "Ankara Esenboğa Airport",
    "city": "Ankara",
    "country": "TR"
  },
  {
    "turevwebId": "105",
    "iataCode": "ADB",
    "displayName": "İzmir Adnan Menderes Airport",
    "city": "İzmir",
    "country": "TR"
  },
  {
    "turevwebId": "106",
    "iataCode": "BJV",
    "displayName": "Bodrum Milas Airport",
    "city": "Bodrum",
    "country": "TR"
  },
  {
    "turevwebId": "107",
    "iataCode": "DLM",
    "displayName": "Dalaman Airport",
    "city": "Dalaman",
    "country": "TR"
  }
]
```

**Notes**:
- `turevwebId` is the key used for O(1) `Map` lookup — must match the raw XML string exactly.
- Additional entries are added by editing this file; no code change required.
- `iataCode` is what is stored in `vehicle.availability.pickupLocationCode` / `dropoffLocationCode`.
- `displayName` is available for UI rendering via `getLocationDisplayName()`.

---

## Environment Variables Required

| Variable | Description | Example |
|---|---|---|
| `TUREVWEB_ENDPOINT` | XML gateway base URL | `https://xml.turevweb.com/api` |
| `TUREVWEB_API_KEY` | Shared gateway authentication key | `tw_live_xxxx` |
| `TUREVWEB_ACCOUNT_YOLCU360` | Yolcu360 account ID within gateway | `yolcu_acct_001` |
| `TUREVWEB_ACCOUNT_RENTICAR` | Renticar account ID within gateway | `renticar_acct_002` |
| `TUREVWEB_ACCOUNT_ENTERPRISE` | Enterprise account ID within gateway | `enterprise_acct_003` |
| `TUREVWEB_TIMEOUT_MS` | Per-supplier timeout override (optional) | `2500` |

---

## Module Dependency Graph

```
app/api/search/route.ts
  └── lib/turevweb/bridge.ts          ← NEW: orchestrates the full fetch pipeline
        ├── lib/turevweb/client.ts    ← NEW: HTTP fetch + XML parse per supplier
        ├── lib/turevweb/mapper.ts    ← NEW: location ID lookup
        ├── lib/turevweb/normalizer.ts  ← EXISTING (001): raw → Vehicle
        └── lib/turevweb/projection.ts  ← EXISTING (001): VehiclePricingAdmin → VehiclePricing
```

---

## Field Constraints Summary

| Field | Type | Constraint |
|---|---|---|
| `turevwebId` | `string` | Bare integer string from XML — exact key for Map lookup |
| `iataCode` | `string` | 2–4 uppercase chars; stored in `vehicle.availability.*LocationCode` |
| `timeoutMs` | `number` | Integer ms; default 2500; max recommended 4000 |
| `BridgeResult` | union | Either `BridgeSearchResult` or `BridgeAllFailed` — never mixed |
| `vehicles` | `Vehicle[]` | Max 50, sorted by `pricing.finalPriceCents` asc |
| `failedSuppliers` | `SupplierCode[]` | Empty array when all suppliers succeed |
