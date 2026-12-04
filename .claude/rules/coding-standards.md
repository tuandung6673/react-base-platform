# Coding Standards

## Purpose

Consistent, minimal, reviewable code. Loaded for every task.

## Scope

Global. No `paths` frontmatter.

## Mandatory Rules

- Follow existing ESLint (`eslint.config.js`), Prettier (`.prettierrc.json`) and `.editorconfig`. MUST NOT cause broad formatting churn.
- Naming for new code: PascalCase components/types and their files; camelCase variables/functions; `useX` hooks (`useX.ts`); other modules `kebab-case.ts` (e.g. `query-keys.ts`, `users.api.ts`); `kebab-case` folders; `ComponentName.module.scss` for component styles; `UPPER_SNAKE_CASE` for global constants. Do not rename existing files to impose these.
- Imports: between layers use `@/…`; inside a feature use relative paths. Use `import type` for type-only imports.
- Export explicitly and only what consumers need. Feature public API stays `index.ts`; no other barrel files.
- Prefer `const`; use `===`/`!==` only.
- Keep modules focused; no unused code, dead exports, or unnecessary abstractions.
- MUST NOT mix unrelated refactors into a change.
- `console.log` is a lint warning; only `warn`/`error` are allowed.

## Validation Checklist

- [ ] `npm run lint` and `npm run format:check` are clean for touched files.
- [ ] Diff contains only requested changes.
- [ ] New names follow the conventions above.

## References

- [docs/architecture.md](../../docs/architecture.md) §8, §12
- [eslint.config.js](../../eslint.config.js), [.prettierrc.json](../../.prettierrc.json)
