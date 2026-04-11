# Contract: Turevweb Bridge Internal API

**Module**: `lib/turevweb/bridge.ts`
**Consumers**: `app/api/search/route.ts` (and any future Route Handler that needs live inventory)
**Date**: 2026-04-12

This is an internal TypeScript module contract — not an HTTP endpoint.
The bridge is called server-side only, never from client components.

---

## Primary Export

### `searchInventory(params: BridgeSearchRequest): Promise<BridgeResult>`

Fetches, normalizes, and assembles vehicle inventory from all configured Turevweb suppliers.

**Input**

```ts
import type { BridgeSearchRequest } from '@/types/index';

const params: BridgeSearchRequest = {
  pickupLocationCode: 'AYT',          // canonical IATA code — already mapped
  dropoffLocationCode: 'AYT',
  pickupDatetime: '2026-05-01T10:00:00Z',
  dropoffDatetime: '2026-05-08T10:00:00Z',
  driverAgeGroup: '26-65',
  currency: 'EUR',
};
```

**Output — success (≥1 supplier responded)**

```ts
import type { BridgeSearchResult } from '@/types/index';

const result: BridgeSearchResult = {
  vehicles: [
    {
      id: 'YOLCU360::CCAR::STANDARD-RATE',
      name: 'Toyota Corolla or similar',
      supplier: { code: 'YOLCU360', displayName: 'Yolcu360' },
      specs: {
        acrissCode: 'CCAR',
        acriss: { raw: 'CCAR', category: 'Compact', vehicleType: '2/4 Door', transmission: 'automatic', airConditioning: true },
        seats: 5, doors: 4, luggageLarge: 1, luggageSmall: 1,
        transmission: 'automatic', airConditioning: true,
        fuelPolicy: 'Full-to-Full',
      },
      imagery: { primary: 'https://cdn.example.com/corolla.jpg', gallery: [] },
      mileage: { type: 'unlimited' },
      cancellationPolicy: 'Free cancellation up to 48 hours before pick-up.',
      availability: {
        pickupLocationCode: 'AYT',     // ← already mapped from raw "101"
        dropoffLocationCode: 'AYT',
        pickupDatetime: '2026-05-01T10:00:00Z',
        dropoffDatetime: '2026-05-08T10:00:00Z',
      },
      pricing: {
        role: 'ADMIN',                 // ← always ADMIN — caller must call projectPricing()
        finalPriceCents: 18450,
        displayPrice: '€ 184.50',
        currency: 'EUR',
        netRateCents: 14250,
        markupAmountCents: 4200,
        spreadCents: 4200,
      },
    },
    // ...up to 49 more vehicles, sorted by finalPriceCents asc
  ],
  failedSuppliers: ['ENTERPRISE'],     // ← Enterprise timed out
  totalCount: 23,
};
```

**Output — all suppliers failed**

```ts
import type { BridgeAllFailed } from '@/types/index';

const result: BridgeAllFailed = {
  type: 'ALL_SUPPLIERS_UNAVAILABLE',
};
```

**Discriminating the return value in a Route Handler**

```ts
import { searchInventory } from '@/lib/turevweb/bridge';

const bridgeResult = await searchInventory(params);

if ('type' in bridgeResult && bridgeResult.type === 'ALL_SUPPLIERS_UNAVAILABLE') {
  return NextResponse.json(
    { error: 'ALL_SUPPLIERS_UNAVAILABLE', message: 'Vehicle inventory is temporarily unavailable.' },
    { status: 503 },
  );
}

// bridgeResult is now narrowed to BridgeSearchResult
const vehicles = bridgeResult.vehicles.map(v => ({
  ...v,
  pricing: projectPricing(v.pricing as VehiclePricingAdmin, role),
}));
```

---

## Secondary Exports

### `lib/turevweb/mapper.ts`

```ts
/**
 * Maps a raw Turevweb location ID (bare integer string) to its IATA code.
 * Returns 'Unknown Location' if the ID is not in the mapping table.
 */
export function mapLocationId(turevwebId: string): string;

/**
 * Returns the human-readable display name for a Turevweb location ID.
 * Returns 'Unknown Location' if the ID is not in the mapping table.
 */
export function getLocationDisplayName(turevwebId: string): string;
```

### `lib/turevweb/client.ts`

```ts
/**
 * Fetches and parses raw vehicle records for a single supplier from Turevweb XML gateway.
 * Throws on HTTP error, XML parse error, or timeout (caller wraps in Promise.race).
 */
export async function fetchSupplierInventory(
  config: SupplierConfig,
  params: BridgeSearchRequest,
): Promise<RawTurevwebVehicle[]>;
```

---

## Guarantees

| Guarantee | Details |
|---|---|
| Always returns `BridgeResult` | Never throws — errors are caught and reflected in `failedSuppliers` or `BridgeAllFailed` |
| All vehicles have `pricing.role === 'ADMIN'` | Caller is responsible for calling `projectPricing()` before the API response |
| `vehicles.length ≤ 50` | Cap enforced by `assembleSearchResult()` |
| Sorted by `finalPriceCents` ascending | Applied after normalization, before cap |
| No DB writes | Bridge is stateless and ephemeral — nothing is persisted |
| `availability.*LocationCode` is always IATA code | Raw Turevweb IDs are never exposed in output |

---

## Error Behaviour

| Scenario | Bridge Behaviour |
|---|---|
| Supplier HTTP error (4xx/5xx) | Supplier added to `failedSuppliers`; other suppliers' results returned |
| Supplier timeout (>2500ms) | Request aborted; supplier added to `failedSuppliers` |
| Supplier XML parse error | Supplier added to `failedSuppliers`; parse error logged |
| Individual record with zero/missing NetRate | Record silently skipped; debug log entry written |
| Unknown location ID in record | `availability.*LocationCode` set to `'Unknown Location'`; record retained |
| All 3 suppliers fail | Returns `{ type: 'ALL_SUPPLIERS_UNAVAILABLE' }` |
