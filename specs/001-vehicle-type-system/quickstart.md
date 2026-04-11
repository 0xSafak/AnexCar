# Quickstart: Vehicle Universal Type System

**For**: Engineers implementing features that consume `Vehicle` data.
**Date**: 2026-04-11

---

## What this module provides

Three files, zero database models:

| File | Exports | Purpose |
|------|---------|---------|
| `types/index.ts` | All `Vehicle*` types | TypeScript contracts for the entire data layer |
| `lib/turevweb/normalizer.ts` | `normalizeVehicle()` | Maps raw Turevweb XML data → `Vehicle` |
| `lib/turevweb/acriss.ts` | `parseAcriss()` | Decodes 4-char ACRISS code → `AcrissBreakdown` |
| `lib/turevweb/projection.ts` | `projectPricing()` | Strips pricing fields by `UserRole` |

---

## Consuming Vehicle types in a component

```tsx
// app/results/page.tsx (Server Component)
import type { Vehicle, SearchResult } from '@/types/index';

export default async function ResultsPage() {
  const result: SearchResult = await fetchVehicles(searchParams);

  return (
    <>
      {result.failedSuppliers.length > 0 && (
        <SupplierNotice failedSuppliers={result.failedSuppliers} />
      )}
      {result.vehicles.map((vehicle: Vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} />
      ))}
    </>
  );
}
```

---

## Using the normalizer in a Route Handler

```ts
// app/api/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { SearchParamsSchema } from '@/lib/turevweb/normalizer';
import { normalizeVehicle } from '@/lib/turevweb/normalizer';
import { projectPricing } from '@/lib/turevweb/projection';
import { getUserRole } from '@/lib/auth';
import type { SearchResult, UserRole, VehiclePricingAdmin } from '@/types/index';

export async function GET(req: NextRequest) {
  const parsed = SearchParamsSchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', details: parsed.error.issues },
      { status: 400 }
    );
  }

  const role: UserRole = await getUserRole(req);
  // turevwebClient returns tagged records: { raw, supplierCode }[]
  const { rawVehicles, failedSuppliers } = await turevwebClient.search(parsed.data);

  const vehicles = rawVehicles
    .map(({ raw, supplierCode }) => normalizeVehicle(raw, supplierCode)) // → Vehicle (VehiclePricingAdmin internally)
    .map(v => ({ ...v, pricing: projectPricing(v.pricing as VehiclePricingAdmin, role) })) // project to consumer role
    .slice(0, 50);                              // enforce 50-cap (assembleSearchResult handles this in lib)

  const result: SearchResult = {
    vehicles,
    failedSuppliers,
    totalCount: vehicles.length,
  };

  return NextResponse.json(result);
}
```

---

## Rendering role-specific pricing in a component

Use the discriminated union — TypeScript narrows automatically:

```tsx
// components/VehicleCard/VehicleCard.tsx
import type { Vehicle } from '@/types/index';

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { pricing } = vehicle;

  return (
    <div>
      <span className="text-h3 text-anex-charcoal">{pricing.displayPrice}</span>

      {pricing.role === 'SUBAGENT' && (
        <span className="text-caption text-anex-gold uppercase tracking-widest">
          Your commission: {formatCents(pricing.commissionCents, pricing.currency)}
        </span>
      )}
    </div>
  );
}
```

No `any`. No manual null checks. The compiler prevents accessing
`commissionCents` in TRAVELER context at compile time.

---

## Parsing an ACRISS code directly

```ts
import { parseAcriss } from '@/lib/turevweb/acriss';

const breakdown = parseAcriss('CCAR');
// {
//   raw: 'CCAR',
//   category: 'Compact',
//   vehicleType: '2/4 Door',
//   transmission: 'automatic',
//   airConditioning: true
// }

const unknown = parseAcriss('ZZZZ');
// {
//   raw: 'ZZZZ',
//   category: 'Other',
//   vehicleType: 'Other',
//   transmission: 'automatic',   ← safe default
//   airConditioning: false        ← safe default
// }
```

---

## Key rules (from constitution)

- **Never** access `netRateCents` or `markupAmountCents` outside ADMIN-role code paths.
- **Never** define a `Vehicle`-related type inside a component file — import from `types/index.ts`.
- **Never** store a `Vehicle` to the database.
- **Always** call `projectPricing()` before sending a `Vehicle` in an API response.
- **Always** use `Math.round()` when converting supplier decimal prices to cents.

---

## Running the tests

```bash
npx jest lib/turevweb/acriss.test.ts
npx jest lib/turevweb/normalizer.test.ts
npx jest lib/turevweb/projection.test.ts
```
