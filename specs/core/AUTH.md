# Auth Flows Spec

## Status: draft

## Overview
Three distinct user roles with separate sign-in flows, all handled by NextAuth.js v5.

## Roles
| Role | Entry point | Session shape |
|------|------------|---------------|
| Traveler (B2C) | `/login` | `{ role: 'traveler', userId }` |
| Sub-Agent (B2B) | `/b2b/login` | `{ role: 'subagent', subAgentId, companyName }` |
| Admin | `/admin/login` | `{ role: 'admin', adminId }` |

## Traveler flow
- Email + password (Credentials provider) or Google OAuth.
- On first Google sign-in: create `Traveler` record in DB.
- Redirect after login: back to the page they came from, or `/`.

## Sub-Agent flow
- Email + password only (no OAuth).
- Account must be pre-approved by Admin — `status: 'ACTIVE'` check on sign-in.
- Inactive/pending sub-agents see an "Account pending approval" page.
- Redirect after login: `/b2b/dashboard`.

## Admin flow
- Email + password only.
- No self-registration. Admin accounts seeded directly in DB.
- Redirect after login: `/admin/dashboard`.

## Route protection
- Middleware (`middleware.ts`) guards `/b2b/*` routes (requires `role: 'subagent'`).
- Middleware guards `/admin/*` routes (requires `role: 'admin'`).
- B2C routes are public (no auth required to browse/search).
- Checkout (`/checkout/*`) requires Traveler session.

## Database schema (Prisma)
```prisma
model Traveler {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  bookings  Booking[]
  createdAt DateTime @default(now())
}

model Admin {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
}
```

## Acceptance criteria
- [ ] Sub-agent login rejects `status !== 'ACTIVE'` with a clear UI message.
- [ ] `/b2b/*` returns 401 for unauthenticated requests.
- [ ] Session tokens expire after 7 days (traveler), 30 days (sub-agent).
- [ ] No role can access another role's routes.
