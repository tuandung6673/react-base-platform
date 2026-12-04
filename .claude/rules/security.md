# Security Rules

## Purpose

Protect credentials, session integrity and user data. Loaded for every task.

## Scope

Global. No `paths` frontmatter. Controls here are security-sensitive: do not change them without approval.

## Mandatory Rules

- MUST NOT place secrets in client code or `VITE_*` variables; all `VITE_*` values ship to the browser.
- MUST NOT log tokens, credentials, or sensitive payloads.
- Validate external input (URL params, API responses, env) with Zod or explicit narrowing.
- Redirect targets MUST be safe (internal paths only).
- MUST NOT use `dangerouslySetInnerHTML` or other unsafe HTML injection.
- Bearer token MUST only be sent to the configured API origin (origin check in `core/http/http-client.ts`).
- Auth state stays in memory (Zustand `core/auth`). MUST NOT add `localStorage`/`sessionStorage`/cookie token persistence, and MUST NOT imply real refresh or backend auth exists.
- Mock login is development-only; production auth is outside the current baseline.
- Stale session responses and mutations are security-sensitive: preserve `sessionId` capture, `assertActiveSession`, and the stale-401 guard.
- MUST NOT read credential files, or send project data to external services, without explicit authorization.
- Changing any control above requires explicit human approval.

## Validation Checklist

- [ ] No token/secret appears in code, env files, logs or tests' output.
- [ ] No new storage of tokens; no new origins for the HTTP client.
- [ ] Session guards in hooks and HTTP client untouched or approved.

## References

- [docs/architecture.md](../../docs/architecture.md) §11
- [src/core/http/http-client.ts](../../src/core/http/http-client.ts), [src/core/auth/session-scope.ts](../../src/core/auth/session-scope.ts)
