# Workflow: Feature Development

## Purpose

Deliver a feature or meaningful extension with the smallest change that keeps layer boundaries, state ownership and session safety intact. Ordinary Markdown guidance, not an executable pipeline. Used by `/feature-development`.

## Entry criteria

- A task with goal, scope and acceptance criteria (see [feature-task](../templates/feature-task.md)).
- Mode is explicit: **plan-only** (default) or **implementation authorized**.

## Required context

[architecture rules](../../../.claude/rules/architecture.md), [security rules](../../../.claude/rules/security.md), [docs/architecture.md](../../architecture.md); then the specialized rules the work touches and one similar feature as a pattern reference.

## Phases

| #   | Phase             | Action                                                                                                                                                                                                                | Expected evidence                               |
| --- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Requirements      | Restate goal, scope, out-of-scope; map each acceptance criterion to a testable outcome.                                                                                                                               | Criteria table                                  |
| 2   | Targeted context  | Read only relevant rules/docs and a similar feature under `src/features/`.                                                                                                                                            | List of files read                              |
| 3   | Layer ownership   | Decide what lives in the feature (api, hooks, components, pages, schemas, types, query keys, routes, `index.ts`), Core, Shared, App.                                                                                  | Ownership/import map; no feature→feature import |
| 4   | API contract      | Confirm endpoints and shapes from the task or backend docs. If unknown, mark "illustrative / needs confirmation" and ask.                                                                                             | Contract source or open question                |
| 5   | State and UI plan | Assign state (local, Zustand, TanStack Query, RHF + Zod, URL); session-scoped query keys and session-guarded mutations; props/callback UI; loading/error/empty/success states; filter/sort/pagination where required. | State table, UI state list                      |
| 6   | Impact and plan   | List files to add/change, order of work, tests, docs. Pick the smallest plan; no speculative abstractions.                                                                                                            | Ordered plan                                    |
| 7   | Approval gate     | Stop for approval if: architecture, dependency, API contract, auth/security change, cross-feature coordination, destructive/external action. Plan-only mode ends here.                                                | Recorded approval or stop                       |
| 8   | Implementation    | (Authorized only.) Order: types, schemas, API, query keys, hooks, presentational components, page, route + public `index.ts`, App composition.                                                                        | Changed-file list                               |
| 9   | Tests             | Add tests per [testing rules](../../../.claude/rules/testing.md); run targeted then broader checks.                                                                                                                   | Commands and real exit results                  |
| 10  | Self-review       | Re-check six principles, dependency matrix, hooks, TS safety, security, accessibility.                                                                                                                                | Checklist outcome                               |
| 11  | Documentation     | Update affected docs only.                                                                                                                                                                                            | Changed docs                                    |
| 12  | Report            | Fill [implementation-report](../templates/implementation-report.md).                                                                                                                                                  | Report                                          |

## Decision gates

- Missing blocking requirement or contract → ask; continue only independent safe work.
- Needs data from another feature → propose App composition or an existing Shared capability; do not import across features.

## Exit criteria

Acceptance criteria each marked PASS/FAIL/NOT RUN with evidence; quality commands reported; approvals recorded; nothing staged or committed.

## Failure paths

- Check fails: compare with the pre-change result (e.g. run on the unchanged path or cite a prior failure) to label pre-existing vs regression; never skip or weaken tests.
- Scope grows: stop, report, request approval.
- Context compacts: re-read this workflow, the rules, and current task state; preserve decisions, changed files, outstanding checks and approvals.

## Report format

[implementation-report](../templates/implementation-report.md).
