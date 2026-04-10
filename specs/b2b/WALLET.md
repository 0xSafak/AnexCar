# Wallet System Spec

## Status: draft

## Purpose
Each sub-agent has a wallet used for:
1. Paying for bookings (debit).
2. Receiving settled commissions (credit).
3. Requesting top-ups from Admin.

## Database schema (Prisma)
```prisma
model Wallet {
  id              String            @id @default(cuid())
  balanceCents    Int               @default(0)
  currency        String            @default("EUR")
  subAgent        SubAgent?
  transactions    WalletTransaction[]
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
}

model WalletTransaction {
  id            String          @id @default(cuid())
  walletId      String
  wallet        Wallet          @relation(fields: [walletId], references: [id])
  type          TransactionType
  amountCents   Int             // always positive; direction encoded in type
  balanceBefore Int
  balanceAfter  Int
  description   String
  bookingId     String?         // linked booking if applicable
  createdAt     DateTime        @default(now())
}

enum TransactionType {
  TOPUP           // Admin adds funds
  BOOKING_DEBIT   // Sub-agent pays for booking
  COMMISSION_CREDIT // Commission settled from booking
  REFUND          // Cancelled booking refund
}
```

## Rules
- `balanceCents` must never go below 0. Reject booking payment if insufficient.
- All wallet mutations wrapped in a Prisma transaction (atomic balance update + transaction record).
- `balanceBefore` / `balanceAfter` on each `WalletTransaction` for full audit trail.

## Top-up flow
1. Sub-agent submits top-up request (amount + proof of transfer).
2. Admin reviews in `/admin/wallets` and approves.
3. On approval: create `TOPUP` transaction, increment `balanceCents`.

## API endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/b2b/wallet` | Get balance + last 20 transactions |
| POST | `/api/b2b/wallet/topup-request` | Submit top-up request |
| POST | `/api/admin/wallet/[walletId]/topup` | Admin approves top-up |

## Acceptance criteria
- [ ] Booking debit and commission credit are both atomic (no partial updates).
- [ ] Wallet balance is never negative after any operation.
- [ ] Full transaction history is immutable (no deletes, no updates to existing rows).
- [ ] Sub-agent cannot call the admin top-up approval endpoint.
