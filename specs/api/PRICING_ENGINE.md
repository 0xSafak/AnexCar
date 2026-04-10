# Pricing Engine Spec

## Purpose
Compute the final price shown to end users and the net amounts
owed to suppliers — for both B2C and B2B (sub-agent) contexts.

## Inputs
```ts
interface PricingInput {
  supplierNetRateCents: number;   // raw rate from Turevweb XML
  managementMarkupPct: number;    // set by Admin (e.g. 15 = 15%)
  subAgentCommissionPct: number;  // 0 for B2C, >0 for B2B bookings
  currency: 'EUR' | 'USD' | 'TRY';
}
```

## Output
```ts
interface PricingResult {
  netRateCents: number;          // what we pay supplier
  markupAmountCents: number;     // our gross profit
  subAgentCommissionCents: number;
  finalPriceCents: number;       // what customer pays
  spreadCents: number;           // = finalPrice - netRate
  displayPrice: string;          // formatted for UI e.g. "€ 142.00"
}
```

## Formula (integer arithmetic only)
markupAmountCents       = round(supplierNetRateCents * managementMarkupPct / 100)
baseAfterMarkupCents    = supplierNetRateCents + markupAmountCents
subAgentCommissionCents = round(baseAfterMarkupCents * subAgentCommissionPct / 100)
finalPriceCents         = baseAfterMarkupCents + subAgentCommissionCents
spreadCents             = finalPriceCents - supplierNetRateCents

## Rules
- All math in integer cents. No floats at any step.
- `managementMarkupPct` range: 0–100. Reject values outside this range.
- `subAgentCommissionPct` range: 0–50. Reject values outside this range.
- Function must be a pure function (no DB calls, no side effects).
- Export from `lib/pricing.ts`.

## Acceptance criteria
- [ ] Unit tests cover: zero markup, zero commission, both set, boundary values.
- [ ] `displayPrice` uses `Intl.NumberFormat` with correct locale per currency.
- [ ] No floating point used anywhere in the calculation path.
