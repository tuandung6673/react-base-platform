---
name: test-development
description: Add or improve automated tests (unit, component or integration) for existing or new behavior using the project's Vitest, React Testing Library and MSW setup. Use when the task is about tests; not for implementing features or diagnosing bugs without a testing goal.
---

# test-development

Invoke: `/test-development <behavior or area to cover>`

Paths are repository-root-relative. Edits only test files and test helpers/mocks as needed; production code changes need approval.

## Objective

Add deterministic, behavior-focused tests that fail when the behavior breaks.

## Triggers

Use for: new tests, regression tests, closing coverage gaps in behavior.
Do NOT use for: building features (`/feature-development`), root-causing defects (`/bug-investigation`).

## Inputs

Target behavior, risk level, the module under test. Ask only if the behavior is unclear.

## Required context

`.claude/rules/testing.md`, `docs/testing.md`, `tests/setup.ts`, `tests/render-with-providers.tsx`, `tests/msw-utils.ts`, `mocks/`, and neighbouring tests of the subject.

## Procedure

1. Choose level by behavior and risk: unit (pure logic/hooks), component (props and callbacks, no backend), page integration (real hooks, feature API, HTTP client, MSW).
2. Reuse `renderWithProviders`, `recordRequests`, existing handlers and reset helpers; co-locate `<Subject>.test.ts(x)`.
3. Cover as relevant: success, error, empty, loading, validation, cancellation, session isolation.
4. Use accessible queries, `userEvent`, `findBy*`/`waitFor`; no arbitrary sleeps or brittle DOM snapshots; deterministic fixtures.
5. Run targeted tests first (`npx vitest run <path>`), then `npm test` when appropriate.

## Approval gates

Never remove assertions, skip/`.only` tests, or change production code to make tests pass without approval. No new packages (no coverage provider). No git add/commit/push.

## Output

Tests added, commands with exit result (PASS/FAIL/NOT RUN), uncovered cases, anything needing production changes.

## Failure behavior

If a new test fails, determine whether the test or the product is wrong; report with evidence, do not bypass.
