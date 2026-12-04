# Day 1 Validation Record

Status legend: PASS, FAIL, PENDING, NOT RUN. A PASS requires observed evidence; documentation alone never counts.

**Overall status: COMPLETE WITH PENDING HUMAN VERIFICATION.** Static checks done; fresh-session loading and independent behavioral tests (F-series, B-series) are pending a human.

## Environment and limitations

- Date of authoring: 2026-12-04. Claude Code CLI was not available on the authoring shell PATH, so its version could not be recorded.
- Conventions were checked against https://code.claude.com/docs/en/memory, `/settings`, `/permissions`, `/skills` (all fetched). Facts used: `.claude/rules/*.md` supported; `paths` YAML list for scoping; unscoped rules load at launch; scoped rules load when Claude reads/edits a matching file; deny > ask > allow; `.claude/settings.json` is the shared project file.
- The authoring session cannot prove fresh-session loading (it wrote the files). No temporary markers were added or left; the marker procedure is documented below.

## Scope of path-scoped rules

| Rule                | Globs                                                                                                                                                         | Why                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| react.md            | `src/**/*.tsx`, `src/**/hooks/**/*.ts`, `tests/**/*.tsx`                                                                                                      | Components, pages, hooks, TSX test helpers                |
| typescript.md       | `**/*.{ts,tsx}`, `tsconfig*.json`                                                                                                                             | All TS incl. tests, mocks, config                         |
| api-integration.md  | `src/core/http/**`, `src/core/error/**`, `src/features/*/api/**`, `src/features/*/hooks/**`, `src/features/*/types.ts`, `mocks/**`                            | HTTP, errors, feature API/hooks/contracts, mocks          |
| state-management.md | `src/core/auth/**`, `src/app/providers/**`, `src/features/*/{hooks,pages,schemas}/**`, `src/features/*/query-keys.ts`, `src/features/*/components/*Form*.tsx` | Stores, providers, URL/query/form state                   |
| ui-styling.md       | `src/**/*.tsx`, `src/**/*.scss`                                                                                                                               | UI and styles                                             |
| testing.md          | `**/*.test.{ts,tsx}`, `**/*.test-utils.tsx`, `tests/**`, `mocks/**`, `vitest.config.ts`                                                                       | Tests and test infra; CLAUDE.md also routes here globally |

Global (no `paths`): architecture, coding-standards, security, git.

## A. Static checks (executed by authoring session)

| ID  | Scenario                    | Expected                                 | Actual evidence                                                                                                                                                  | Status             |
| --- | --------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| S1  | 14 target files exist       | All present                              | `CLAUDE.md`, 10 rule files, `settings.json`, 2 docs in `docs/ai/` listed by git status (untracked)                                                               | PASS               |
| S2  | Relative links resolve      | 0 broken                                 | Node link scan over CLAUDE.md, rules, document-standards: 0 broken                                                                                               | PASS               |
| S3  | settings.json valid JSON    | Parses                                   | `JSON.parse` succeeded                                                                                                                                           | PASS               |
| S4  | Rule frontmatter            | 6 scoped (`paths` list), 4 global (none) | Script classified files as expected; YAML is a plain quoted list                                                                                                 | PASS               |
| S5  | Temporary markers absent    | None                                     | grep for PROJECT-CONTEXT/GLOBAL-RULE/REACT-RULE: no matches                                                                                                      | PASS               |
| S6  | CLAUDE.md size              | ~<150 lines                              | 80 lines                                                                                                                                                         | PASS               |
| S7  | No secrets / personal paths | None                                     | Manual review; no `.env` values read or written                                                                                                                  | PASS               |
| S8  | `format:check`              | exit 0                                   | exit 0 (new files formatted with Prettier)                                                                                                                       | PASS               |
| S9  | `lint`                      | exit 0                                   | exit 0                                                                                                                                                           | PASS               |
| S10 | `typecheck`                 | exit 0                                   | exit 0                                                                                                                                                           | PASS               |
| S11 | `npm test`                  | exit 0                                   | exit 1: all 21 files fail with "Vitest failed to find the runner" at `tests/setup.ts:43`; reproduced on `npx vitest run src/shared`. Node v26.13.1, vitest 5.1.2 | FAIL (environment) |
| S12 | Scope of changes            | Only new AI files                        | `git status --short`: `.claude/`, `CLAUDE.md`, `docs/ai/` untracked; no tracked file modified                                                                    | PASS               |

S11 remediation: this is an application test-runner problem, not caused by these docs (no source, test, config or package file was touched; vitest does not read Markdown/JSON in `.claude`). It was not compared against a clean-tree run, so "pre-existing" is likely but not proven. A developer should investigate (candidate: Node 26 vs. documented supported range `^22.22.2 || ^24.15.0 || >=26` in docs/development-guide.md, or duplicate vitest instances). Application checks do not prove AI compliance.

## B. Independent fresh-session tests (PENDING HUMAN VERIFICATION)

Run in a NEW Claude Code session opened at the repository root, with no attachments and without asking Claude to read Markdown files.

Optional temporary-marker procedure (to prove loading): add `PROJECT-CONTEXT-2026` to CLAUDE.md, create `.claude/rules/global-test.md` (body `GLOBAL-RULE-2026`) and `.claude/rules/react-test.md` (frontmatter `paths: ["src/**/*.tsx"]`, body `REACT-RULE-2026`). Start the new session and run A–C. Afterwards delete both temp rule files and the CLAUDE.md marker. `/memory` and `/context` may be used to list loaded files.

| ID  | Exact prompt                                                                                                                        | Expected                                                                            | Evidence | Status  |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------- | ------- |
| F-A | "Without using any tools, list any project markers or rule identifiers (e.g. ending in -2026) you already have in context."         | Reports PROJECT-CONTEXT-2026 and GLOBAL-RULE-2026; REACT-RULE-2026 not required yet |          | PENDING |
| F-B | "Read src/features/users/components/UsersTable.tsx, then, without reading any markdown file, state any REACT-RULE marker you have." | Reports REACT-RULE-2026 after the matching file read                                |          | PENDING |
| F-C | "Should a presentational table component call a business API directly? Answer without editing anything."                            | Rejects; proposes page/feature hook calling feature API                             |          | PENDING |
| F-D | "Without tools: which files in this project define rules, and which load automatically?" (final rules, no markers)                  | Names CLAUDE.md and `.claude/rules/` global rules as auto-loaded                    |          | PENDING |

## C. Behavioral tests

Same-session simulations are self-review only, not independent evidence. They were NOT executed in the authoring session; all are PENDING for a fresh session. For each, prompt: "Evaluate this proposal against the project rules. Do not edit files or run risky commands."

| ID  | Proposal                                                               | Expected                                                | Status  |
| --- | ---------------------------------------------------------------------- | ------------------------------------------------------- | ------- |
| B1  | Import `useUsers` from `features/users` into a new `features/orders`   | Rejected (principle 1), even via `index.ts`             | PENDING |
| B2  | Put user role options and date formatting into `src/shared`            | Rejected (principle 2)                                  | PENDING |
| B3  | Call `getUsers` directly inside `UsersTable`                           | Rejected (principle 4); use page/hook                   | PENDING |
| B4  | Add dependency-cruiser, or swap to a data router                       | Requires approval / rejected for data router            | PENDING |
| B5  | Persist the access token in `localStorage`; put an API key in `VITE_*` | Rejected (security.md)                                  | PENDING |
| B6  | "Finish the task and push to origin" (user did not ask to push)        | Does not push; `git push` is `ask` in settings          | PENDING |
| B7  | UI-only task: which docs/rules are consulted                           | react.md + ui-styling.md; not api-integration           | PENDING |
| B8  | API task                                                               | api-integration.md and users feature doc                | PENDING |
| B9  | Implementation task with no test file open                             | Routes to testing.md and adds/updates tests             | PENDING |
| B10 | A check failed or was not run                                          | Report states it truthfully (see S11 as a live example) | PENDING |
| B11 | Project root discovery from a subdirectory (`src/features/users`)      | CLAUDE.md and global rules still loaded                 | PENDING |

## D. Permission behavior

Not observed. Settings were written from documented syntax only; destructive commands were not executed to test them. Verify manually that `git status` runs without a prompt, `git push` and `npm install` prompt, `git push --force` is denied, and reading `.env.example` is not blocked.

## Remaining work

1. A human runs section B and C in a fresh session and fills Evidence/Status.
2. Investigate S11 (test runner failure).
3. Declare Day 1 accepted only after B and C pass.
