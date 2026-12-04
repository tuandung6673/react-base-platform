# Architecture Rules

## Purpose

Keep the Modular Monolith boundaries intact. Loaded for every task.

## Scope

Global. No `paths` frontmatter.

## Mandatory Rules

Six principles (MUST hold for every change):

1. A feature MUST NOT depend on another feature, even through its public `index.ts`.
2. `shared/` MUST NOT contain feature business logic.
3. `core/` holds app-level capabilities only (auth/session, env, HTTP, errors).
4. Presentational UI MUST NOT depend on business APIs; it receives data and callbacks.
5. Features SHOULD stay independently developable and testable.
6. No speculative abstractions: no generic CRUD layers, repositories, service layers, event buses, or Ant Design wrappers without a concrete second use.

Allowed imports:

| From     | May import                                                         | MUST NOT import     |
| -------- | ------------------------------------------------------------------ | ------------------- |
| App      | Core, Shared, feature public API (`@/features/<name>`, `index.ts`) | feature internals   |
| Core     | Core, Shared                                                       | App, Features       |
| Features | Core, Shared, own internals                                        | App, other Features |
| Shared   | Shared, third-party                                                | App, Core, Features |

Also:

- Feature business API functions live inside the feature; `core/http` stays generic.
- App composes providers and routes; it holds no feature business logic.
- Documented exceptions: `mocks/` may import Users schemas/types; test files may import internals of their subject and `tests/` helpers.
- MUST NOT add architecture-enforcement packages, microfrontends or generic wrappers without approval.
- Enforcement is manual review only. Never claim automated enforcement.
- If a request conflicts with these rules, stop, explain, and propose a compliant alternative.

## Validation Checklist

- [ ] New imports match the matrix above.
- [ ] Nothing in `shared/` knows a feature domain term.
- [ ] No UI component imports an API module, query hook, or store.
- [ ] No new dependency or abstraction without a concrete need and approval.

## References

- [docs/architecture.md](../../docs/architecture.md) §5–§8, §13
- [docs/development-guide.md](../../docs/development-guide.md)
