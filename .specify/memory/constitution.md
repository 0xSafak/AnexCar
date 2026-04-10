<!--
SYNC IMPACT REPORT
==================
Version change: (blank template) → 1.0.0
Bump rationale: Initial ratification — all placeholder tokens replaced with
  project-specific content. First formal governance document for Anex Card.

Modified principles: N/A (initial fill)
Added sections:
  - I. Pricing Integrity (Core Principles)
  - II. Locked Tech Stack (Core Principles)
  - III. Spec-First Development (Core Principles)
  - IV. Type Safety & Code Conventions (Core Principles)
  - V. Soft-Luxury Design System (Core Principles)
  - Hard Prohibitions (Section 2)
  - Role-Based Access & Data Visibility (Section 3)
  - Governance

Templates updated:
  ✅ .specify/templates/plan-template.md  — Constitution Check gates filled
  ✅ .specify/templates/tasks-template.md — Path Conventions updated for Next.js
  ⚠  .specify/templates/spec-template.md — no structural change required;
       aligned with spec-first mandate as-is

Deferred TODOs: none
-->

# Anex Card Constitution

## Core Principles

### I. Pricing Integrity

All monetary calculations MUST use integer arithmetic in cents with no floating-point
operations at any step of the computation path. The pricing formula is canonical and
immutable:

```
markupAmountCents       = round(supplierNetRateCents × managementMarkupPct / 100)
baseAfterMarkupCents    = supplierNetRateCents + markupAmountCents
subAgentCommissionCents = round(baseAfterMarkupCents × subAgentCommissionPct / 100)
finalPriceCents         = baseAfterMarkupCents + subAgentCommissionCents
spreadCents             = finalPriceCents − supplierNetRateCents
```

- Net Rate is what we pay the supplier (sourced from Turevweb XML, never fabricated).
- The spread is our gross margin. It MUST never be exposed to SUBAGENT or TRAVELER roles.
- `managementMarkupPct` MUST never be visible to or modifiable by SUBAGENT or TRAVELER.
- `subAgentCommissionPct` MUST be 0 for all B2C (TRAVELER) bookings.
- Commission is only credited on bookings with status `SETTLED`. CANCELLED bookings
  MUST never trigger commission credit. Settlement MUST be idempotent.
- All DB columns storing money MUST be typed `Int` (cents). No `Decimal` or `Float`
  for monetary fields except `commissionPct` (stored as `Decimal(5,2)` for precision).

**Rationale**: Float precision errors in money calculations cause irrecoverable booking
and settlement discrepancies. The spread is confidential business data.

### II. Locked Tech Stack

The following decisions are frozen. No alternatives may be suggested or introduced
without a formal constitution amendment:

| Layer | Decision |
|-------|----------|
| Framework | Next.js 14, App Router only. No Pages Router. |
| Styling | Tailwind CSS v3 + `anex-*` custom tokens. No CSS modules or styled-components. |
| Components | Shadcn/UI — extend primitives, never replace them with third-party alternatives. |
| ORM | Prisma + PostgreSQL (Supabase). No raw SQL outside migrations. |
| Auth | NextAuth.js v5. Three roles: TRAVELER, SUBAGENT, ADMIN. |
| Deployment | Vercel (frontend) + Supabase (DB + storage). |
| Language | TypeScript strict mode. `"strict": true` in tsconfig. No `any`. No `as unknown`. |
| XML parsing | `fast-xml-parser` v4 for all Turevweb feed parsing. |
| Runtime | Node.js 20+. |

New third-party libraries MUST be listed and approved before installation.
The locked stack exists because consistent tooling enables predictable AI-assisted
development and reduces integration surface area.

### III. Spec-First Development

Before writing any implementation code for a feature, the developer or AI agent MUST:

1. Read the corresponding spec file in `/specs/`.
2. Confirm the data contract (props, schema, formula) matches the spec exactly.
3. If the spec is incomplete or ambiguous — ask, do not invent.
4. If a conflict is discovered between the spec and this constitution — surface it
   before writing any code.

Spec files define the authoritative source of truth for:
- Database schema fields (Prisma models)
- Component prop interfaces
- API request/response shapes
- Pricing formulas and business rules

No schema field, prop, or formula may be invented outside of the spec. Spec deviations
require a `spec(scope):` commit that updates the spec first.

**Rationale**: Spec drift is the primary cause of costly refactors and data model
inconsistencies in AI-assisted development.

### IV. Type Safety & Code Conventions

- TypeScript strict mode everywhere. `any` and `as unknown` are prohibited.
- Server Components by default. `"use client"` MUST only be added for genuine
  interactivity requirements (forms, state management, browser APIs).
- Every new component MUST have a co-located `ComponentName.test.tsx` stub created
  at the time the component file is created.
- Shared types live in `/types/index.ts`. Types MUST NOT be defined inside component
  files or inline in route handlers.
- All UI copy strings MUST be sourced from `/lib/content.ts`. No hardcoded strings
  in JSX.
- API route handlers MUST live at `app/api/[resource]/route.ts`.
- Commit messages MUST follow: `feat(scope):` | `fix(scope):` | `spec(scope):`
- No inline styles. Tailwind utility classes only, unless a spec file explicitly
  mandates CSS.

### V. Soft-Luxury Design System

All UI work MUST conform to the Anex Card design language defined in
`specs/core/DESIGN_SYSTEM.md`:

- **Palette**: Only `anex-*` Tailwind tokens (`anex-white`, `anex-offwhite`,
  `anex-cream`, `anex-gold`, `anex-charcoal`, `anex-muted`, `anex-border`).
  Default Tailwind color utilities (`blue-500`, `red-400`, etc.) are prohibited
  in any UI component.
- **Typography**: Outfit font (Google Fonts), weights 300/400/500 only.
  Fallback: `'Inter', sans-serif`.
- **Aesthetic reference**: TourerTravel.com — minimalist, boutique, luxury.
  Heavy white space. Thin type. No heavy shadows (`shadow-sm` maximum).
- **UX structure reference**: Europcar.com — dominant search widget, filtering
  sidebar, transparent multi-step checkout.
- Generic, un-branded Tailwind styling is prohibited. Every design decision
  MUST reflect the soft-luxury aesthetic.

## Hard Prohibitions

The following actions are explicitly forbidden at all times:

| Prohibition | Consequence |
|-------------|-------------|
| Float arithmetic for monetary values | Violates Principle I |
| Exposing `managementMarkupPct` to SUBAGENT or TRAVELER | Violates Principle I |
| Generating Prisma schema fields not in the relevant spec | Violates Principle III |
| Suggesting migration away from the locked stack | Violates Principle II |
| Using default Tailwind color utilities in UI | Violates Principle V |
| Adding third-party libraries without listing + approval | Violates Principle II |
| Defining types inside component files | Violates Principle IV |
| Hardcoded UI strings outside `/lib/content.ts` | Violates Principle IV |
| Creating a component without a co-located `.test.tsx` stub | Violates Principle IV |
| Inventing data contracts not defined in a spec | Violates Principle III |

## Role-Based Access & Data Visibility

Three roles govern all authentication, authorization, and data exposure decisions.
These rules are non-negotiable and MUST be enforced at the middleware and API layer:

| Role | Auth Entry | Can See Markup % | Can See Net Rate | Can See Spread | Commission Layer |
|------|-----------|-----------------|-----------------|---------------|-----------------|
| TRAVELER | `/login` | No | No | No | None (0%) |
| SUBAGENT | `/b2b/login` | No | No | No | Yes (their own %) |
| ADMIN | `/admin/login` | Yes | Yes | Yes | Full visibility |

- Middleware (`middleware.ts`) MUST guard `/b2b/*` (requires `SUBAGENT` session)
  and `/admin/*` (requires `ADMIN` session).
- A SUBAGENT may only see their own `commissionPct`, never `managementMarkupPct`.
- Sub-agent accounts MUST have `status: 'ACTIVE'` to sign in. Inactive accounts
  receive a user-facing "Account pending approval" message, not a generic 401.
- Commission is credited to the sub-agent wallet only after booking status reaches
  `SETTLED`. The settlement operation MUST be idempotent.

## Governance

This constitution supersedes all other development practices and guidelines for
Anex Card. It is the highest-authority document in the repository.

**Amendment procedure**:
1. Propose the change in a `spec(constitution):` PR with rationale.
2. Update `LAST_AMENDED_DATE` and increment `CONSTITUTION_VERSION` per semver:
   - MAJOR: Principle removal, redefinition, or backward-incompatible governance change.
   - MINOR: New principle or section added.
   - PATCH: Clarification, wording fix, non-semantic refinement.
3. Propagate changes to `.specify/templates/` as described in the constitution
   command workflow.
4. All open feature branches must be reviewed for compliance after a MAJOR amendment.

**Compliance**: Every implementation task begins with a Constitution Check (see
`plan-template.md`). Violations found during review must be fixed before merge.
Runtime development guidance lives in `CLAUDE.md` and `.cursorrules`.

**Version**: 1.0.0 | **Ratified**: 2026-04-11 | **Last Amended**: 2026-04-11
