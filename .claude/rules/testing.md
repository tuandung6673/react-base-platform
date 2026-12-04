---
paths:
  - '**/*.test.{ts,tsx}'
  - '**/*.test-utils.tsx'
  - 'tests/**'
  - 'mocks/**'
  - 'vitest.config.ts'
---

# Testing Rules

## Purpose

Deterministic, behavior-focused tests. [CLAUDE.md](../../CLAUDE.md) routes every implementation task here, even before a test file is opened.

## Scope

Test files, `tests/`, `mocks/`, and Vitest config.

## Mandatory Rules

- Stack: Vitest, React Testing Library, `@testing-library/user-event`, jest-dom, MSW. Import Vitest APIs explicitly (no globals).
- Test behavior, not implementation. Prefer accessible queries (`getByRole` with name); use `userEvent`; await with `findBy*`/`waitFor`, not fixed sleeps.
- Use deterministic fixtures. Reset mock data and handlers, and isolate QueryClient and auth state per test (handled by `tests/setup.ts`; keep it so).
- Cover success, error, loading, empty, and relevant session regressions (stale mutation, session change, stale 401).
- Co-locate `<Subject>.test.ts(x)` with the subject; use helpers in `tests/` (`renderWithProviders`, `recordRequests`).
- Page integration tests use the real hooks, feature API and HTTP client with MSW; do not mock them.
- MUST NOT call a real backend. Unhandled requests must keep failing tests.
- MUST NOT skip tests (`.skip`, `.only`) to get green, weaken assertions, or invent coverage thresholds. No coverage provider is installed.
- Run tests via `npm test` or `npx vitest run <path>`.

## Validation Checklist

- [ ] New behavior has tests for success and failure paths.
- [ ] No `.skip`/`.only`; assertions not weakened.
- [ ] `npm test` result reported truthfully.

## References

- [docs/testing.md](../../docs/testing.md)
- [tests/setup.ts](../../tests/setup.ts), [tests/render-with-providers.tsx](../../tests/render-with-providers.tsx)
