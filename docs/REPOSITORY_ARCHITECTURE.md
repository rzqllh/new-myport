# Repository architecture

The production Vercel project remains one integrated Next.js package at the repository root, with the existing `master` release source. This adapts the FE/BE ownership rules to Next's file-based routing rather than introducing new deploy targets or a workspace.

```
src/
  app/                  # Next route groups, layouts, metadata, provider composition
    api/                # HTTP method exports and static route segment config
  features/             # admin, assistant, contact, navigation, resume, search
    <feature>/
      index.ts          # explicit public UI interface
      components/       # feature UI
  components/          # reusable UI, layout and motion primitives
  config/              # validated public/server runtime configuration
  lib/                 # shared integration clients, data utilities and types
  server/modules/      # HTTP controllers, validated schemas, service/repository code
    <module>/index.ts   # server route/action interface
  styles/              # shared stylesheet and design tokens
  types/               # shared type definitions
tests/
  integration/         # repository contracts, migrations and assistant safety
  e2e/                  # real Next browser journeys
supabase/migrations/    # unchanged deployed SQL migration ownership
```

All seven API handlers retain their methods and paths. Route files re-export the owned implementation, including static GitHub activity cache configuration. Admin content backup, revision restore and revalidation authorization no longer execute Supabase queries in controllers; the contact action delegates its insert, chat delegates generation, and GitHub activity delegates dependency calls. The four existing request schemas are colocated with their owners. Configuration is read at its point of use so missing optional services preserve graceful runtime degradation rather than failing unrelated pages. Public Next env references remain statically inlinable.

`pnpm test` includes the import-boundary guard, schema/config tests, colocated runtime tests and the root integration contracts. Use feature and server-module index exports across ownership boundaries; a Next server action can call a server module through the public index. Avoid exporting server code from feature UI barrels. Do not change existing route URLs, CMS data, SQL migrations, Supabase security policies, deployment setup or package manager as part of structure-only work.

## Remaining migration ledger

- Public page Server Components still use existing specialized CMS read functions in `lib/content`; these are the same shared cache and compatibility layer, not duplicate page data access. The next extraction can relocate the public content domain into a server module when cache-key and bundle parity are proved.
- Admin page loaders and browser CRUD operations remain in their existing RLS-backed Supabase flows. Feature ownership now separates the admin UI; the next domain-specific pass can move data loaders and mutations into genuine repository/API functions without changing auth or transactions. There is no artificial pass-through service for a single query.
- Shared primitives remain at `components/ui`, `components/layout`, and `components/motion`; no empty generic hooks/stores folders are created.
- Developer seed/admin tooling reads local environment through its own CLI entry points and is outside runtime configuration. Public API malformed non-JSON body response behavior is unchanged; schema extraction is not an HTTP error-contract redesign.
- The existing repo uses RSC + Supabase and is not a separate backend or monorepo. No migration to pnpm workspaces is necessary merely to standardize directories.
