# Digital Voucher Spec

## Status: draft

## Purpose
Generate a printable/downloadable PDF voucher after booking confirmation.
Serves as the customer's proof of reservation to present at the rental desk.

## Route
`GET /api/voucher/[bookingId]` — returns PDF stream (authenticated, owner only).

## Voucher contents
| Field | Source |
|-------|--------|
| Booking reference | `booking.id` (display as uppercase short code) |
| Customer name | `driverDetails.firstName + lastName` |
| Vehicle name | `vehicleResult.name` |
| Supplier name | `booking.supplierCode` |
| Pick-up location | Full address from Turevweb |
| Pick-up datetime | Formatted per locale |
| Drop-off location | Full address from Turevweb |
| Drop-off datetime | Formatted per locale |
| Total paid | `booking.finalPriceCents` formatted |
| Included km | `vehicleResult.includedKm` |
| Fuel policy | `vehicleResult.fuelPolicy` |
| Cancellation policy | `vehicleResult.cancellationPolicy` |
| Extras booked | List of extra names |
| QR code | Encodes booking reference for desk scan |

## Design
- Anex Card logo top-left.
- Accent bar in `anex-gold` (#C8A97E) at the top of the page.
- Font: Outfit (embed as base64 in PDF).
- Clean two-column layout for fields.
- Generated via `@react-pdf/renderer`.

## Acceptance criteria
- [ ] Only the booking owner (traveler or sub-agent who made the booking) can download.
- [ ] PDF generated server-side (Route Handler), never in the browser.
- [ ] Voucher is also emailed as attachment on booking confirmation.
- [ ] QR code correctly encodes the booking reference.
