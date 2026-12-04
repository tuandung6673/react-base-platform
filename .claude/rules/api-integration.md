---
paths:
  - 'src/core/http/**'
  - 'src/core/error/**'
  - 'src/features/*/api/**'
  - 'src/features/*/hooks/**'
  - 'src/features/*/types.ts'
  - 'mocks/**'
---

# API Integration Rules

## Purpose

Consistent, session-safe remote data access.

## Scope

HTTP client, error model, feature API modules and hooks, feature types, and MSW mocks. The session-safety constraints are repeated as global policy in [security.md](security.md).

## Mandatory Rules

- Flow is Page → feature hook → feature API (`features/*/api`) → `core/http` client → backend. UI components MUST NOT call APIs.
- Use the existing Axios `httpClient`; MUST NOT create duplicate clients.
- Type requests and responses. Pass `AbortSignal` from query functions (`queryFn: ({ signal })`) to API calls.
- Errors are normalized to `AppError` (`kind`, `status`); show safe messages, never raw backend payloads.
- Keep server-side filtering, pagination and sorting; do not move them client-side. Do not invent endpoints or contract fields; check `types.ts`, [docs/features/users.md](../../docs/features/users.md) and the MSW handlers.
- Preserve session-safe request dispatch (synchronous request interceptor), stale-401 protection and the API-origin restriction. Changing them requires approval.
- MUST NOT log sensitive payloads or tokens.
- MSW mocks MUST follow the real contract and MUST NOT be activated in production (`main.tsx` gates on `import.meta.env.DEV` and `VITE_ENABLE_MOCK`).

## Validation Checklist

- [ ] Only feature API modules call `httpClient`.
- [ ] Queries pass `signal`; errors flow through `AppError`.
- [ ] Mock handlers and types agree with the contract.

## References

- [docs/architecture.md](../../docs/architecture.md) §11
- [src/core/http/http-client.ts](../../src/core/http/http-client.ts), [src/features/users/api/users.api.ts](../../src/features/users/api/users.api.ts)
