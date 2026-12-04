# Workflow: Architecture Research

## Purpose

Reach a documented, evidence-based recommendation for a technical decision. Read-only. Used by `/architecture-research`.

## Entry criteria

A problem statement; constraints and criteria if known (see [research-task](../templates/research-task.md)).

## Required context

[architecture rules](../../../.claude/rules/architecture.md), [docs/architecture.md](../../architecture.md), `package.json`, and the code that currently addresses the problem.

## Phases

| #   | Phase             | Action                                                                                                                                           | Expected evidence                    |
| --- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| 1   | Criteria          | Fix evaluation criteria: boundary compliance, complexity, maintainability, performance, security, testing, migration and dependency cost.        | Criteria list                        |
| 2   | Existing baseline | Find how the repository solves it today.                                                                                                         | `file:line` references               |
| 3   | Alternatives      | List at least two feasible options when meaningful, including no change.                                                                         | Options list                         |
| 4   | Evidence          | Gather facts from source/docs; external sources only if available and authorized (official docs; cite URL, version, date), else mark unverified. | Facts / assumptions / unknowns table |
| 5   | Trade-offs        | Score each option against criteria; note affected layers and risks.                                                                              | Comparison table                     |
| 6   | Recommendation    | Recommend one option, list rejected alternatives with reasons, give a validation plan.                                                           | Recommendation                       |
| 7   | Decision gate     | State required human approvals (architecture, dependency, API, auth). Do not install or change code.                                             | Approval request                     |

## Exit criteria

Recommendation with trade-offs, rejected alternatives, affected layers, risks, validation plan and approval needed; facts, assumptions and unknowns separated.

## Failure paths

Insufficient evidence: report unknowns instead of recommending. After compaction: re-read criteria and conclusions so far.

## Report format

Sections in this order: Question, Verified facts, Assumptions, Unknowns, Options and trade-offs, Recommendation, Rejected, Affected layers, Risks, Validation plan, Approval needed.
