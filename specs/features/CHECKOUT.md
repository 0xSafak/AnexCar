# Checkout Flow Spec

## Status: draft

## Purpose
Convert a vehicle selection into a confirmed booking.
Transparent, multi-step, trust-building — no hidden fees.

## Route
`/checkout/[vehicleId]`

## Steps
| Step | Route segment | Description |
|------|--------------|-------------|
| 1 | `/checkout/[vehicleId]` | Review selection + price breakdown |
| 2 | `/checkout/[vehicleId]/driver` | Driver details form |
| 3 | `/checkout/[vehicleId]/extras` | Add-ons (insurance, GPS, child seat) |
| 4 | `/checkout/[vehicleId]/payment` | Payment (Stripe or wire for B2B) |
| 5 | `/checkout/[vehicleId]/confirm` | Booking confirmed + voucher link |

## Price breakdown display (Step 1)
Must show:
- Base rental rate
- Management fee (labelled "Service fee" — never show raw markup %)
- Sub-agent commission line ONLY if session is `role: 'subagent'`
- Taxes (if applicable)
- **Total** (= `finalPriceCents`)

## Driver details (Step 2)
```ts
interface DriverDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;         // E.164 format
  dob: string;           // YYYY-MM-DD
  licenseNumber: string;
  licenseCountry: string; // ISO 3166-1 alpha-2
  flightNumber?: string;
}
```

## Extras (Step 3)
Extras are fetched from Turevweb alongside the vehicle quote.
Each extra has: `code`, `name`, `descriptionHtml`, `priceCents`, `priceType: 'per_day' | 'one_off'`.

## Payment (Step 4)
- B2C: Stripe Checkout (redirect flow).
- B2B: "Pay from Wallet" button if `wallet.balanceCents >= finalPriceCents`, else wire transfer.

## On confirmation
1. Create `Booking` record with status `PENDING`.
2. Call Turevweb booking endpoint.
3. On Turevweb success → update status to `CONFIRMED`.
4. Send confirmation email with voucher PDF link.
5. If B2B: deduct `finalPriceCents` from wallet balance.

## Acceptance criteria
- [ ] Price shown in Step 1 exactly matches `finalPriceCents` in DB booking record.
- [ ] No double-submission (submit button disabled after first click).
- [ ] On Turevweb failure: booking stays `PENDING`, user shown retry or support contact.
- [ ] Voucher PDF link available immediately on confirm page.
