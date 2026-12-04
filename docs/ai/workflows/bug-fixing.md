# Workflow: Bug Fixing

## Purpose

Find the root cause of unexpected behavior with evidence and apply or propose the minimal fix with a regression test. Used by `/bug-investigation`.

## Entry criteria

Actual vs expected behavior described (see [bug-task](../templates/bug-task.md)). Mode: **investigate-only** (default) or **fix authorized**.

## Required context

Relevant source and tests, recent `git log`/`git diff`, [api-integration](../../../.claude/rules/api-integration.md), [state-management](../../../.claude/rules/state-management.md), [security](../../../.claude/rules/security.md), [testing](../../../.claude/rules/testing.md) as applicable. Redact secrets from logs.

## Phases

| #   | Phase           | Action                                                                                                                       | Expected evidence                               |
| --- | --------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Reproduce       | Run an existing test or write a minimal failing one; else mark "not reproduced".                                             | Command + failing output, or explicit note      |
| 2   | Gather evidence | Read code paths, recent changes, network/state flow; list hypotheses.                                                        | Hypothesis table with supporting/refuting facts |
| 3   | Root cause      | Separate symptom from cause; state confidence. If undetermined, say so.                                                      | Cause with `file:line`                          |
| 4   | Fix proposal    | Define the minimal change preserving contracts, cancellation, session boundaries.                                            | Proposed diff description                       |
| 5   | Approval gate   | Investigate-only mode ends here. Stop for approval if the fix touches contract, auth/security, architecture or dependencies. | Approval or stop                                |
| 6   | Fix             | (Authorized only.) Apply minimal change.                                                                                     | Changed files                                   |
| 7   | Regression      | Add a test that fails before and passes after; run targeted then broader checks.                                             | Before/after results                            |
| 8   | Report          | Root cause, fix, tests, residual risks.                                                                                      | Report                                          |

## Exit criteria

Root cause evidenced (or explicitly undetermined); regression test defined or added; checks reported honestly; nothing staged or committed.

## Failure paths

- Cannot reproduce: report conditions tried; request data, do not guess a fix.
- Other tests fail: show whether they failed before the change; do not bypass.
- Context compacts: re-read this workflow and current state; preserve hypotheses, evidence and changed files.

## Report format

[implementation-report](../templates/implementation-report.md), with a "Root cause" paragraph in Summary.
