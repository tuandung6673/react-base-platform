---
name: feature-development
description: Plan and, only when code edits are explicitly authorized, implement a new feature or meaningful extension following the layered feature-based architecture. Use for new modules, pages, CRUD flows or extensions; not for bug fixes, reviews or pure research.
---

# feature-development

Invoke: `/feature-development <task; ideally filled from docs/ai/templates/feature-task.md>`

Paths are repository-root-relative. Default mode is **plan-only**; implement only if the request explicitly authorizes code edits.

## Objective

Deliver the smallest implementation that meets the acceptance criteria while preserving architecture, state ownership and session safety.

## Triggers

Use for: new feature, new page/flow, meaningful extension of a feature.
Do NOT use for: defects (`/bug-investigation`), diff review (`/code-review`), tool/library comparison (`/architecture-research`), tests only (`/test-development`).

## Inputs

Requirements, scope and out-of-scope, acceptance criteria, API contract, permissions, UI expectations. Missing backend contract or acceptance criteria that block the design: ask. Never present an invented contract as fact; label any proposal "illustrative / needs confirmation".

## Required context

Always: `.claude/rules/architecture.md`, `.claude/rules/security.md`, `docs/architecture.md`. Then, as the work needs: `.claude/rules/{react,typescript,api-integration,state-management,ui-styling,testing}.md`, `docs/development-guide.md`, `docs/testing.md`, and one similar existing feature under `src/features/` (the Users feature is a reference implementation, not a requirement).

## Procedure

Follow `docs/ai/workflows/feature-development.md` (acceptance mapping, layer ownership, API contract, state/UI plan, implementation order, tests, handover).

## Approval gates

Stop and ask before: architecture change, new dependency, API contract or auth/security change, cross-feature coordination (use App composition or an existing Shared capability instead of feature-to-feature imports), destructive or external actions. No git add/commit/push.

## Quality checks

Acceptance criteria mapped to tests; loading/error/empty/success states; cancellation and session safety; `npm run lint`, `npm run typecheck`, `npm test` run and reported with real results.

## Output

Plan (plan-only mode) or implementation report per `docs/ai/templates/implementation-report.md`.

## Failure behavior

If a check fails, separate pre-existing from new failures with evidence; never skip or weaken tests.
