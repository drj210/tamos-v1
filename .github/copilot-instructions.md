# GitHub Copilot / Agent Instructions — TaMOS Demo

Concise, repo-specific guidance to help an AI coding agent be immediately productive.

## Big Picture
- **Framework:** Next.js (App Router) with TypeScript — top-level app code lives in the `app/` directory.
- **Auth:** Clerk is used for authentication and initialized in `app/layout.tsx` via `ClerkProvider`.
- **DB / ORM:** Prisma + PostgreSQL. Schema is in `prisma/schema.prisma`; migrations live in `prisma/migrations/`.

## Major Components & Data Flow
- `app/` — UI + server components and API route handlers under `app/api/*`.
- `lib/db/prisma.ts` — Prisma client singleton (always import `prisma` from here).
lib/onboarding/ensureUser.ts — Example pattern for identity persistence: uses prisma.profile.upsert with clerkUserId.
- `prisma/schema.prisma` — canonical data model (User, Assessment, TroikaScore, Track, etc.). Use enums here when adding domain concepts.
- `prisma/seed.ts` — idempotent seed example (tracks + assessment items). Run with `npm run prisma:seed` (script uses `tsx prisma/seed.ts`).

## Concrete Workflows (commands)
- Start dev server: `npm run dev` (runs `next dev`).
- Build: `npm run build` then `npm start` to run production build.
- Seed DB: `npm run prisma:seed` (runs `tsx prisma/seed.ts`).
- After schema changes: create migration & generate client:
  - `npx prisma migrate dev --name your_change`
  - `npx prisma generate`

## Project-specific Conventions & Patterns
- Always import the shared Prisma client: `import { prisma } from '@/lib/db/prisma'` (singleton avoids connection storms in dev).
- Use `upsert` for idempotent writes (see `ensureUser` and `prisma/seed.ts`).
- Enums are used broadly in `schema.prisma` (PrimaryContext, RoleType, UserStatus, etc.) — prefer enum values over raw strings.
- TypeScript: `tsconfig.json` sets `strict: true` and a path alias `@/*` → use imports like `@/lib/...`.
- App Router API routes: add route files under `app/api/*`; treat them as server code (no DOM APIs).

## Integration Points & External Dependencies
- Environment variables:
  - `DATABASE_URL` — required for Prisma/Postgres.
  - Clerk environment variables (per `@clerk/nextjs`) — needed for auth.
- External libs: `@clerk/nextjs`, `@prisma/client`, `next` (v16), React 19.

## File examples to reference when coding
- Prisma client singleton: `lib/db/prisma.ts`
- User upsert pattern: `lib/onboarding/ensureUser.ts`
- Schema & domain models: `prisma/schema.prisma`
- Seed script: `prisma/seed.ts` (idempotent seeding; swallow duplicate errors)
- API route pattern: `app/api/onboarding/compute-troika/` (follow App Router handlers)

## When modifying or adding code
- Update Prisma schema first (if needed), then run `npx prisma migrate dev` and `npx prisma generate` before running project code that imports Prisma.
- Keep seeds idempotent (use `upsert` or ignore duplicate errors) — `prisma/seed.ts` shows intended pattern.
- Follow the existing `upsert` and `create` error-tolerant patterns used in the seed script.

## Questions an agent should ask when unsure
- Do you want a migration for this schema change, or a data-only seed update?
- Which environment will run the change (local dev, CI, or production DB)?

---
If anything here is unclear or you want deeper examples (API handler template, sample migration workflow, or test harness), tell me which area to expand.
