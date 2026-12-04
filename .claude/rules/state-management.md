---
paths:
  - 'src/core/auth/**'
  - 'src/app/providers/**'
  - 'src/features/*/hooks/**'
  - 'src/features/*/pages/**'
  - 'src/features/*/schemas/**'
  - 'src/features/*/query-keys.ts'
  - 'src/features/*/components/*Form*.tsx'
---

# State Management Rules

## Purpose

One owner per kind of state.

## Scope

Auth store, providers, feature hooks/pages/schemas/query keys, and form components.

## Mandatory Rules

| State                        | Owner                         |
| ---------------------------- | ----------------------------- |
| Local UI state               | React `useState`/`useReducer` |
| Shared client state (auth)   | Zustand                       |
| Remote server state          | TanStack Query                |
| Form state                   | React Hook Form               |
| Shareable filter/sort/paging | URL search params             |

- MUST NOT copy server data into Zustand.
- Keep query keys session-scoped (`['users', sessionId, …]`, never the token); preserve query cancellation, session-change cache clearing and cache invalidation after mutations.
- Mutations capture `sessionId` at user action and call `assertActiveSession` before the API call; cache updates and messages run only if that session is still active. MUST NOT remove this. Do not add optimistic updates without a demonstrated need and approval.
- URL state: parse and validate params, debounce text search, reset to page 1 on filter change, and clamp page only against authoritative fresh data.
- Forms: React Hook Form is the single form state; validate with Zod; Ant `Form.Item` is presentation only.

## Validation Checklist

- [ ] No server data duplicated in stores or local state.
- [ ] New query keys include `sessionId`; new mutations are session-guarded.
- [ ] Filter changes reset the page; form values live only in RHF.

## References

- [docs/architecture.md](../../docs/architecture.md) §10–§11
- [src/features/users/query-keys.ts](../../src/features/users/query-keys.ts), [src/features/users/hooks/useDeleteUser.ts](../../src/features/users/hooks/useDeleteUser.ts)
