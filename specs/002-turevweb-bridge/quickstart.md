# Quickstart: Turevweb Inventory Bridge

**For**: Engineers wiring the search Route Handler to live Turevweb inventory.
**Date**: 2026-04-12
**Depends on**: Feature 001 — Vehicle Universal Type System (types, normalizer, projection)

---

## What this module provides

| File | Exports | Purpose |
|------|---------|---------|
| `lib/turevweb/bridge.ts` | `searchInventory()` | Orchestrates parallel supplier fetches → normalized `BridgeResult` |
| `lib/turevweb/client.ts` | `fetchSupplierInventory()` | HTTP + XML parse for one supplier |
| `lib/turevweb/mapper.ts` | `mapLocationId()`, `getLocationDisplayName()` | Turevweb ID → IATA code / display name |
| `data/location-mappings.json` | — | Static location ID → IATA/display name table |

---

## Using the bridge in a Route Handler

```ts
// app/api/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { SearchParamsSchema } from '@/lib/turevweb/normalizer';
import { searchInventory } from '@/lib/turevweb/bridge';
import { projectPricing } from '@/lib/turevweb/projection';
import { getUserRole } from '@/lib/auth';
import type { BridgeSearchRequest, UserRole, VehiclePricingAdmin } from '@/types/index';

export async function GET(req: NextRequest) {
  const parsed = SearchParamsSchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', details: parsed.error.issues },
      { status: 400 },
    );
  }

  const role: UserRole = await getUserRole(req);

  const bridgeParams: BridgeSearchRequest = {
    pickupLocationCode: parsed.data.pickupLocationCode,
    dropoffLocationCode: parsed.data.dropoffLocationCode,
    pickupDatetime: parsed.data.pickupDatetime,
    dropoffDatetime: parsed.data.dropoffDatetime,
    driverAgeGroup: parsed.data.driverAgeGroup,
    currency: parsed.data.currency,
  };

  const bridgeResult = await searchInventory(bridgeParams);

  // All suppliers failed → 503
  if ('type' in bridgeResult) {
    return NextResponse.json(
      { error: 'ALL_SUPPLIERS_UNAVAILABLE', message: 'Vehicle inventory is temporarily unavailable. Please try again.' },
      { status: 503 },
    );
  }

  // Project pricing per caller's role — bridge always returns ADMIN pricing internally
  const vehicles = bridgeResult.vehicles.map(v => ({
    ...v,
    pricing: projectPricing(v.pricing as VehiclePricingAdmin, role),
  }));

  return NextResponse.json({
    vehicles,
    failedSuppliers: bridgeResult.failedSuppliers,
    totalCount: vehicles.length,
  });
}
```

---

## Using the location mapper directly

```ts
import { mapLocationId, getLocationDisplayName } from '@/lib/turevweb/mapper';

// Translate a raw Turevweb location ID to an IATA code
const iataCode = mapLocationId('101');
// → 'AYT'

// Get the display name for rendering in UI
const label = getLocationDisplayName('101');
// → 'Antalya Airport'

// Unknown IDs return safe fallbacks — never throw
const unknown = mapLocationId('9999');
// → 'Unknown Location'
```

---

## Adding new location mappings

Edit `data/location-mappings.json` and add an entry:

```json
{
  "turevwebId": "201",
  "iataCode": "GZT",
  "displayName": "Gaziantep Airport",
  "city": "Gaziantep",
  "country": "TR"
}
```

The key rules:
- `turevwebId` MUST be the **exact bare integer string** from the Turevweb XML response.
- `iataCode` is what appears in `vehicle.availability.*LocationCode`.
- No code change required — deploy the updated JSON file.

---

## Environment variables required

```bash
# .env.local
TUREVWEB_ENDPOINT=https://xml.turevweb.com/api
TUREVWEB_API_KEY=tw_live_xxxx

# Per-supplier account IDs
TUREVWEB_ACCOUNT_YOLCU360=yolcu_acct_001
TUREVWEB_ACCOUNT_RENTICAR=renticar_acct_002
TUREVWEB_ACCOUNT_ENTERPRISE=enterprise_acct_003

# Optional: override default 2500ms timeout
TUREVWEB_TIMEOUT_MS=2500
```

---

## Testing the bridge

```bash
npx jest lib/turevweb/bridge.test.ts
npx jest lib/turevweb/client.test.ts
npx jest lib/turevweb/mapper.test.ts
```

---

## Key rules (from spec)

- **Never** call `searchInventory()` from a Client Component — server-side only.
- **Always** call `projectPricing()` on each vehicle before including it in the API response — the bridge always returns `VehiclePricingAdmin` internally.
- **Never** expose `netRateCents` or `markupAmountCents` to `TRAVELER` or `SUBAGENT` responses.
- **Always** check for `'type' in bridgeResult` before destructuring — the all-failed case must return HTTP 503.
- **Never** write bridge output to the database — all vehicle records are ephemeral.
