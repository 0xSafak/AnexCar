# Turevweb XML Bridge Spec

## Status: draft

## Purpose
Encapsulate all communication with the Turevweb XML API behind a typed
TypeScript client. No component or route handler should call Turevweb directly —
everything goes through this bridge.

## Suppliers aggregated
- Yolcu360
- Renticar
- Enterprise

## Operations
| Method | Description |
|--------|-------------|
| `searchVehicles(params)` | Get available vehicles for a search query |
| `getVehicleQuote(vehicleId, params)` | Get detailed quote including extras |
| `createBooking(payload)` | Submit a booking to Turevweb |
| `cancelBooking(bookingRef)` | Cancel an existing booking |
| `getBookingStatus(bookingRef)` | Poll booking status |

## Request/Response types
```ts
interface TurevwebSearchParams {
  pickupLocationCode: string;
  dropoffLocationCode: string;
  pickupDatetime: string;   // ISO 8601
  dropoffDatetime: string;
  driverAgeGroup: '18-25' | '26-65' | '65+';
  currency: 'EUR' | 'USD' | 'TRY';
}

interface TurevwebVehicle {
  vehicleId: string;
  supplierCode: string;
  name: string;
  category: string;
  imageUrl: string;
  seats: number;
  transmission: 'manual' | 'automatic';
  airConditioned: boolean;
  netRateCents: number;    // Raw supplier price — used by pricing engine
  currency: string;
  includedKm: number | 'unlimited';
  fuelPolicy: string;
  cancellationPolicy: string;
}
```

## Implementation notes
- HTTP client: native `fetch` (Node 20 built-in).
- XML parsing: `fast-xml-parser` v4.
- All Turevweb credentials stored in env vars: `TUREVWEB_API_KEY`, `TUREVWEB_ENDPOINT`.
- Wrap every call in try/catch. Throw typed `TurevwebError` with `code` and `message`.
- Cache `searchVehicles` responses for 60 seconds (Next.js `fetch` cache tags).

## Module location
`lib/turevweb/client.ts` — export a singleton `turevwebClient`.

## Acceptance criteria
- [ ] No Turevweb credentials appear in client-side bundles.
- [ ] `TurevwebError` includes enough context to log and display user-friendly messages.
- [ ] Unit tests mock HTTP layer — no real Turevweb calls in test suite.
- [ ] `netRateCents` is always an integer (parse and multiply from XML decimal as needed).
