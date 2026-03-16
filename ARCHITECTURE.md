# Architecture

## Data Access Pattern

**Server Actions** for all mutations, **Server Components** for reads, with a `/lib/db/` abstraction layer that wraps every Supabase query.

### Rules

1. Components never import `@supabase/supabase-js` directly.
2. All database queries live in `/lib/db/` — one file per entity.
3. Server Actions live in `actions.ts` files co-located with their route.
4. Server Actions call `/lib/db/` functions and handle `revalidatePath`.
5. Client components manage local state and call Server Actions to persist.

### Why

- Server Actions give type-safe mutations with automatic revalidation.
- RLS is enforced server-side via the Supabase server client (cookie-based auth).
- The `/lib/db/` layer keeps all SQL in one place for maintainability.
- Client-side state (e.g. the workout logger) provides instant feedback; persistence is deferred to Server Actions.

## Auth

Single-user app using Supabase anonymous auth. On first load the app calls `signInAnonymously()` and persists the session in cookies via `@supabase/ssr`. No login screen.

## Key Directories

```
/lib/supabase/   — Supabase client helpers (browser + server)
/lib/db/         — CRUD layer, one file per entity
/lib/pr-engine/  — PR detection, runs after workout save
/lib/types/      — TypeScript types matching Supabase schema
/hooks/          — React hooks (workout logger state)
/components/log/ — Logging UI (set row, exercise card, search)
/components/ui/  — shadcn/ui primitives
```
