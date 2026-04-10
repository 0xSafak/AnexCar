# Commission & Spread Logic Spec

## Roles
| Role | Description |
|------|-------------|
| Admin | Sets `managementMarkupPct` per vehicle category or globally |
| Sub-Agent | Has a `commissionPct` stored on their account record |
| Traveler (B2C) | Sees final price only. No commission layer. |

## Sub-Agent commission model
- Commission is ADD-ON to our marked-up price (not a discount to us).
- Sub-Agent earns their commission only after the booking is confirmed
  and the cancellation window has passed.
- Commission is credited to Sub-Agent's Wallet (see WALLET.md).

## Database schema (Prisma)
```prisma
model SubAgent {
  id              String   @id @default(cuid())
  email           String   @unique
  companyName     String
  commissionPct   Decimal  @db.Decimal(5,2)  // e.g. 10.00
  walletId        String   @unique
  wallet          Wallet   @relation(fields: [walletId], references: [id])
  bookings        Booking[]
  createdAt       DateTime @default(now())
}

model Booking {
  id                      String      @id @default(cuid())
  subAgentId              String?
  subAgent                SubAgent?   @relation(...)
  supplierNetRateCents    Int
  managementMarkupCents   Int
  subAgentCommissionCents Int
  finalPriceCents         Int
  currency                String
  status                  BookingStatus
  commissionSettledAt     DateTime?
}

enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  SETTLED
}
```

## Commission settlement trigger
Booking transitions `CONFIRMED → SETTLED` after the rental start date passes.
On settlement: credit `subAgentCommissionCents` to `wallet.balanceCents`.

## Acceptance criteria
- [ ] Sub-Agent cannot see or modify `managementMarkupPct`.
- [ ] Commission is never paid on CANCELLED bookings.
- [ ] Settlement is idempotent (running twice does not double-credit).
