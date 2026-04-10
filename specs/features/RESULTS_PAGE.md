# Results Page Spec

## Status: draft

## Purpose
Display aggregated vehicle inventory from Turevweb for a given search query.
Allow filtering, sorting, and selection before entering checkout.

## Route
`/results?pickupLocationCode=...&dropoffLocationCode=...&pickupDatetime=...&dropoffDatetime=...&driverAgeGroup=...`

## Data flow
1. Page mounts → reads `SearchParams` from URL.
2. Server Component calls `GET /api/search` (Route Handler) with those params.
3. Route Handler calls Turevweb XML feed (see TUREVWEB_BRIDGE.md).
4. Response is parsed, priced (see PRICING_ENGINE.md), and returned as `VehicleResult[]`.
5. Results rendered in grid; filters applied client-side.

## VehicleResult shape
```ts
interface VehicleResult {
  vehicleId: string;
  supplierCode: 'YOLCU360' | 'RENTICAR' | 'ENTERPRISE';
  name: string;           // e.g. "Toyota Corolla or similar"
  category: string;       // e.g. "Economy", "SUV"
  imageUrl: string;
  seats: number;
  transmission: 'manual' | 'automatic';
  airConditioned: boolean;
  finalPriceCents: number;
  currency: 'EUR' | 'USD' | 'TRY';
  displayPrice: string;
  includedKm: number | 'unlimited';
  fuelPolicy: string;
  cancellationPolicy: string;
}
```

## Filter sidebar
| Filter | Type |
|--------|------|
| Vehicle category | Multi-checkbox |
| Transmission | Toggle (Manual / Automatic) |
| Max price | Range slider |
| Supplier | Multi-checkbox |
| Seats | Min stepper |

## Sort options
- Recommended (default)
- Price: low to high
- Price: high to low

## Layout
- Desktop: 280px fixed sidebar left, fluid grid right (2–3 columns).
- Mobile: filters in a slide-over drawer (Shadcn `Sheet`).
- Each vehicle card: image, name, specs icons row, price, "Select" CTA.

## Acceptance criteria
- [ ] Loading state shows skeleton cards (not a spinner).
- [ ] Zero results state shows a helpful message + "Modify search" CTA.
- [ ] Filters update URL query params (shareable filtered URL).
- [ ] "Select" navigates to `/checkout/[vehicleId]` with params preserved.
