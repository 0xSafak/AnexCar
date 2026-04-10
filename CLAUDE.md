# Anex Card — Agent Briefing

## What we are building
A **Rent-A-Car Aggregation Platform** (tech-native broker). We do NOT own a fleet.
We aggregate live inventory from Yolcu360, Renticar, and Enterprise via Turevweb XML feeds.

## Business model
- **B2C**: Premium booking engine for global travelers.
- **B2B**: Sub-agent distribution network with a dedicated panel and direct API access.
- **Pricing logic**: Net Rate (supplier) → + Management Markup → + Sub-Agent Commission = Final Price.
  The difference between Net Rate and Final Price is the "Spread."

## Design reference (non-negotiable)
- **Visual aesthetic**: TourerTravel.com — minimalist, luxury, boutique.
  Heavy white space, thin typography (Outfit 300/400), palette: white #FFFFFF,
  off-white #F9F8F6, charcoal #1A1A1A, accent #C8A97E (warm gold).
- **UX/Flow structure**: Europcar.com — dominant search widget, filtering sidebar,
  transparent multi-step checkout.
- Never suggest "generic" Tailwind styling. Always lean toward soft-luxury aesthetics.

## Tech stack (locked)
- **Frontend**: Next.js 14 (App Router), Tailwind CSS v3, Shadcn/UI
- **Backend**: API-first. Next.js Route Handlers bridge frontend ↔ Turevweb XML feeds.
- **DB**: PostgreSQL via Prisma ORM
- **Auth**: NextAuth.js v5 (separate flows: B2C travelers, B2B sub-agents, Admin)
- **Infra**: Vercel (frontend), Supabase (DB + storage)

## How to read specs
Before writing any code, read the relevant spec file(s) in `specs/`.
Each spec defines: purpose, data contracts, component API, acceptance criteria.
Never invent schemas or component props that contradict a spec.

## Code conventions
- TypeScript everywhere. No `any`.
- Server Components by default. `"use client"` only when truly needed.
- Tailwind utility classes only — no custom CSS files unless the spec explicitly requires it.
- All monetary values stored and computed in integer cents (avoid float precision bugs).
- Every new component gets a co-located `.test.tsx` stub.
- Commit message format: `feat(scope): description` | `fix(scope):` | `spec(scope):`

## Spec index
| Area | File | Status |
|------|------|--------|
| Stack & dependencies | specs/core/STACK.md | draft |
| Design system tokens | specs/core/DESIGN_SYSTEM.md | draft |
| Auth flows | specs/core/AUTH.md | draft |
| Search widget | specs/features/SEARCH_WIDGET.md | draft |
| Results page | specs/features/RESULTS_PAGE.md | draft |
| Checkout flow | specs/features/CHECKOUT.md | draft |
| Digital voucher | specs/features/VOUCHER.md | draft |
| Turevweb XML bridge | specs/api/TUREVWEB_BRIDGE.md | draft |
| Pricing engine | specs/api/PRICING_ENGINE.md | draft |
| Sub-agent panel | specs/b2b/SUBAGENT_PANEL.md | draft |
| Wallet system | specs/b2b/WALLET.md | draft |
| Commission logic | specs/b2b/COMMISSION.md | draft |
