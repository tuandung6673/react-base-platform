---
paths:
  - 'src/**/*.tsx'
  - 'src/**/hooks/**/*.ts'
  - 'tests/**/*.tsx'
---

# React Rules

## Purpose

Correct, accessible React in this codebase.

## Scope

React components, pages, hooks and TSX test helpers. Cross-cutting limits (no UI→API, declarative router) are also in [architecture.md](architecture.md) and do not depend on this file loading.

## Mandatory Rules

- Follow the Rules of Hooks; keep render pure (no side effects, no mutation of props/state).
- Declare complete dependency arrays; do not suppress `react-hooks` lint.
- Use effects only to synchronize with external systems, and always clean up (subscriptions, timers, requests).
- Do not store derived values in state; compute them during render.
- Use stable, unique `key`s (not array index for mutable lists); keep inputs controlled.
- Avoid `useMemo`/`useCallback`/`memo` without a demonstrated need.
- Presentational components receive data and callbacks via props; page/feature hooks orchestrate business operations and API calls.
- Provide loading, error and empty states, and keyboard/screen-reader accessibility (labels, roles, focus).
- Routing is React Router Declarative Mode (`BrowserRouter`, `Routes`, `Route`, `Outlet`). MUST NOT introduce a data router, loaders or actions.
- Keep route pages lazy (`React.lazy`) with `Suspense` and `PageLoader` as already done.

## Validation Checklist

- [ ] No hook-rule or exhaustive-deps lint warnings.
- [ ] Components under `components/` import no API, query hook or store.
- [ ] Loading/error/empty states handled.

## References

- [docs/architecture.md](../../docs/architecture.md) §9
- [src/features/users/pages/UsersPage.tsx](../../src/features/users/pages/UsersPage.tsx)
