# Sub-Agent Panel Spec

## Status: draft

## Purpose
A dedicated dashboard for approved B2B sub-agents to manage bookings,
monitor commissions, and access their wallet.

## Routes (all under `/b2b/`, protected by middleware)
| Route | Description |
|-------|-------------|
| `/b2b/dashboard` | Overview: recent bookings, wallet balance, pending commissions |
| `/b2b/search` | Search widget (same as B2C but with commission layer visible) |
| `/b2b/bookings` | Paginated booking history with status + commission columns |
| `/b2b/bookings/[id]` | Booking detail + voucher download |
| `/b2b/wallet` | Wallet balance, transaction history, top-up request |
| `/b2b/profile` | Company details, contact info |

## Dashboard widgets
- **Wallet balance** — prominent, top of page. Shows `wallet.balanceCents` formatted.
- **Pending commission** — sum of `subAgentCommissionCents` for `CONFIRMED` (not yet `SETTLED`) bookings.
- **This month's bookings** — count and total value.
- **Recent bookings table** — last 5, with status badges.

## Booking list columns
| Column | Notes |
|--------|-------|
| Booking ref | Short uppercase ID, links to detail |
| Vehicle | Name + supplier |
| Pick-up date | |
| Status | Badge: PENDING / CONFIRMED / CANCELLED / SETTLED |
| Total charged | `finalPriceCents` formatted |
| Commission | `subAgentCommissionCents` formatted, greyed out if not yet SETTLED |

## Search pricing display
When a sub-agent searches, the results page shows:
- Their selling price (`finalPriceCents` including their commission).
- A small "Your commission: €X.XX" line per card (visible only to them).

## Acceptance criteria
- [ ] Sub-agent cannot see `managementMarkupPct` or `supplierNetRateCents` anywhere.
- [ ] Wallet balance updates in real time after settlement (SWR revalidation).
- [ ] All routes return 401 if session `role !== 'subagent'`.
