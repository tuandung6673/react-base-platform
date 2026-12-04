---
paths:
  - '**/*.{ts,tsx}'
  - 'tsconfig*.json'
---

# TypeScript Rules

## Purpose

Keep the strict type system effective.

## Scope

All TypeScript sources, including tests, mocks and config files, plus tsconfig files.

## Mandatory Rules

- Respect `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals/Parameters` (see `tsconfig.app.json`). Do not loosen compiler options without approval.
- MUST NOT use explicit `any` (lint error); use `unknown` and narrow external data.
- Use `import type` for type-only imports (lint error). No `enum`/namespaces (erasable syntax only).
- MUST NOT use unsafe assertions (`as`) or non-null assertions (`!`) to bypass errors; narrow or handle `undefined` instead.
- MUST NOT add `@ts-ignore`, `@ts-expect-error` or `eslint-disable` to silence errors without approval and a reason.
- Type API request/response contracts; handle optional and indexed-access values.
- Use Zod for runtime validation of external data (env, forms, payloads) where appropriate; derive types from schemas when it avoids duplication.
- Avoid generic abstractions without a concrete need.

## Validation Checklist

- [ ] `npm run typecheck` and `npm run lint` pass.
- [ ] No new `any`, `!`, suppressions or unreviewed `as`.

## References

- [tsconfig.app.json](../../tsconfig.app.json), [eslint.config.js](../../eslint.config.js)
- [docs/architecture.md](../../docs/architecture.md) §12
