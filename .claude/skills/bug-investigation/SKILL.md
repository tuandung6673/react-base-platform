---
name: bug-investigation
description: Investigate unexpected behavior, a regression or a failing test: reproduce, gather evidence, find the root cause, and propose a minimal fix plus regression test. Read-only unless a fix is explicitly requested. Not for new features or general code review.
---

# bug-investigation

Invoke: `/bug-investigation <actual vs expected, reproduction, environment, logs>` (template: `docs/ai/templates/bug-task.md`)

Paths are repository-root-relative. Default mode is **investigate-only**; edit code only if a fix is explicitly authorized.

## Objective

Identify the root cause (not just the symptom) with evidence, and define the minimal correct fix.

## Triggers

Use for: wrong behavior, regression, failing test, flaky behavior.
Do NOT use for: new capability (`/feature-development`), diff review (`/code-review`), adding coverage only (`/test-development`).

## Inputs

Actual and expected behavior, reproduction steps, environment, logs (redact tokens/secrets), scope. Ask only for blocking gaps.

## Required context

Relevant source and tests, recent `git log`/`git diff`, and the applicable rules in `.claude/rules/` (typically `api-integration.md`, `state-management.md`, `security.md`, `testing.md`).

## Procedure

Follow `docs/ai/workflows/bug-fixing.md`. Key points:

- Reproduce with an existing test or a minimal new one; if not reproduced, say "not reproduced".
- List hypotheses, test each with evidence; distinguish symptom from root cause.
- Preserve contracts, cancellation and session boundaries; never hide errors or weaken tests.

## Approval gates

Investigation is read-only. A fix requires explicit request; contract, security or architecture implications need approval first. No git add/commit/push.

## Output

Findings (evidence-labelled), root cause or "undetermined", minimal fix proposal, regression test plan; after an authorized fix, the commands run with real results and residual risks (`docs/ai/templates/implementation-report.md`).

## Failure behavior

If the cause is undetermined, report what was ruled out and what evidence is needed next.
