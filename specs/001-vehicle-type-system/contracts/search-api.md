# API Contract: Vehicle Search

**Route**: `GET /api/search`
**Handler**: `app/api/search/route.ts`
**Auth**: Session required for SUBAGENT and ADMIN roles. Public (no session) defaults to TRAVELER pricing.
**Date**: 2026-04-11

---

## Request

### Query Parameters

| Parameter | Type | Required | Validation |
|-----------|------|----------|-----------|
| `pickupLocationCode` | string | Yes | 3–10 chars (IATA or Turevweb code) |
| `dropoffLocationCode` | string | Yes | 3–10 chars |
| `pickupDatetime` | string | Yes | ISO 8601 datetime, not in the past |
| `dropoffDatetime` | string | Yes | ISO 8601 datetime, after pickupDatetime |
| `driverAgeGroup` | string | Yes | `"18-25"` \| `"26-65"` \| `"65+"` |
| `currency` | string | No | `"EUR"` \| `"USD"` \| `"TRY"` — default `"EUR"` |

### Example Request

```
GET /api/search?pickupLocationCode=IST&dropoffLocationCode=IST&pickupDatetime=2026-05-01T10:00:00Z&dropoffDatetime=2026-05-08T10:00:00Z&driverAgeGroup=26-65&currency=EUR
```

---

## Response

### Success — 200 OK

```json
{
  "vehicles": [
    {
      "id": "YOLCU360::CCAR::STANDARD-RATE",
      "name": "Toyota Corolla or similar",
      "supplier": {
        "code": "YOLCU360",
        "displayName": "Yolcu360"
      },
      "specs": {
        "acrissCode": "CCAR",
        "acriss": {
          "raw": "CCAR",
          "category": "Compact",
          "vehicleType": "2/4 Door",
          "transmission": "automatic",
          "airConditioning": true
        },
        "seats": 5,
        "doors": 4,
        "luggageLarge": 1,
        "luggageSmall": 1,
        "transmission": "automatic",
        "airConditioning": true,
        "fuelPolicy": "Full-to-Full"
      },
      "imagery": {
        "primary": "https://cdn.example.com/vehicles/corolla.jpg",
        "gallery": [
          "https://cdn.example.com/vehicles/corolla-interior.jpg"
        ]
      },
      "mileage": { "type": "unlimited" },
      "cancellationPolicy": "Free cancellation up to 48 hours before pick-up.",
      "availability": {
        "pickupLocationCode": "IST",
        "dropoffLocationCode": "IST",
        "pickupDatetime": "2026-05-01T10:00:00Z",
        "dropoffDatetime": "2026-05-08T10:00:00Z"
      },
      "pricing": {
        "role": "TRAVELER",
        "finalPriceCents": 14200,
        "displayPrice": "€ 142.00",
        "currency": "EUR"
      }
    }
  ],
  "failedSuppliers": [],
  "totalCount": 1
}
```

### Partial Success — 200 OK (one supplier down)

Same shape, but `failedSuppliers` is populated:

```json
{
  "vehicles": [ ...results from available suppliers... ],
  "failedSuppliers": ["ENTERPRISE"],
  "totalCount": 23
}
```

The HTTP status is still `200`. The UI uses `failedSuppliers` to render a
non-blocking notice (FR-016). A `503` is only returned if **all** suppliers fail.

### Validation Error — 400 Bad Request

```json
{
  "error": "VALIDATION_ERROR",
  "message": "Invalid search parameters",
  "details": [
    { "field": "pickupDatetime", "issue": "Must be a valid ISO 8601 datetime" }
  ]
}
```

### All Suppliers Failed — 503 Service Unavailable

```json
{
  "error": "ALL_SUPPLIERS_UNAVAILABLE",
  "message": "Vehicle inventory is temporarily unavailable. Please try again."
}
```

---

## Role-Based Pricing Differences

The `pricing` object in each vehicle record varies by the caller's session role.
All other vehicle fields are identical.

### TRAVELER (no session or traveler session)

```json
"pricing": {
  "role": "TRAVELER",
  "finalPriceCents": 14200,
  "displayPrice": "€ 142.00",
  "currency": "EUR"
}
```

### SUBAGENT (sub-agent session)

```json
"pricing": {
  "role": "SUBAGENT",
  "finalPriceCents": 15620,
  "displayPrice": "€ 156.20",
  "currency": "EUR",
  "commissionCents": 1420,
  "commissionPct": 10
}
```

### ADMIN (admin session)

```json
"pricing": {
  "role": "ADMIN",
  "finalPriceCents": 14200,
  "displayPrice": "€ 142.00",
  "currency": "EUR",
  "netRateCents": 10000,
  "markupAmountCents": 4200,
  "spreadCents": 4200
}
```

---

## Ordering

Results are ordered by `finalPriceCents` ascending (cheapest first) after
the 50-vehicle cap is applied.

---

## Constraints

- Maximum 50 vehicles in `vehicles[]` (SC-007).
- `failedSuppliers` is always present — empty array when all suppliers succeed.
- Net rate and markup fields are **never** present for TRAVELER or SUBAGENT
  responses, even if the client requests them (FR-007).
