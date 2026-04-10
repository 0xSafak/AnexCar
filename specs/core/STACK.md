# Stack & Dependencies Spec

## Status: draft

## Runtime
- Node.js 20+
- TypeScript 5 (strict mode)

## Frontend
| Package | Version | Notes |
|---------|---------|-------|
| next | 14.x | App Router only. No Pages Router. |
| react | 18.x | |
| tailwindcss | 3.x | Extended with `anex` palette (see DESIGN_SYSTEM.md) |
| @shadcn/ui | latest | Component primitives only. Style via anex tokens. |
| lucide-react | latest | Icons |

## Backend / Data
| Package | Version | Notes |
|---------|---------|-------|
| prisma | 5.x | ORM for PostgreSQL |
| @prisma/client | 5.x | |
| next-auth | 5.x (beta) | Auth.js v5 |
| fast-xml-parser | 4.x | Parse Turevweb XML responses |
| zod | 3.x | Runtime schema validation on all API boundaries |

## Infra
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Vercel
- **Storage**: Supabase Storage (voucher PDFs, documents)

## Dev tooling
- ESLint + Prettier
- Jest + React Testing Library
- Husky pre-commit hooks

## Acceptance criteria
- [ ] `package.json` pins all major versions above.
- [ ] `tsconfig.json` has `"strict": true`.
- [ ] No `pages/` directory exists — App Router only.
