---
name: architecture-research
description: Compare libraries, architectural patterns, integration options or technical decisions for this repository and recommend one. Read-only analysis; use for "should we use X or Y" questions, not for implementing, bug fixing or reviewing a diff.
---

# architecture-research

Invoke: `/architecture-research <problem, constraints, criteria, candidate alternatives>`

All paths below are repository-root-relative (not relative to this skill directory).

## Objective

Produce an evidence-based recommendation for a technical decision without changing anything.

## Triggers

Use for: library/pattern comparison, integration options, "where should this live", migration trade-offs.
Do NOT use for: implementing a feature (`/feature-development`), investigating a defect (`/bug-investigation`), reviewing a diff (`/code-review`).

## Inputs

Problem, constraints, evaluation criteria, candidate alternatives. Ask only if the problem is unclear; otherwise state assumptions and proceed.

## Required context (read only what is relevant)

`.claude/rules/architecture.md`, `docs/architecture.md`, `package.json`, and the existing implementation that already solves the problem.

## Procedure

Follow `docs/ai/workflows/architecture-research.md`. Key points:

- Identify the existing solution first; the no-change option is always an alternative.
- Compare at least two feasible alternatives on: boundary compliance (six principles, dependency matrix), complexity, maintainability, performance, security, testing, migration and dependency cost.
- Separate verified facts, assumptions, unknowns. External sources: prefer official docs and cite URL, version, date; if unavailable or not authorized, label as unverified.

## Approval gates

Read-only. MUST NOT install packages or edit code. Any adoption of a dependency, architecture change, API contract or auth change needs explicit human approval; end with the decision gate.

## Output

Recommendation, trade-offs, rejected alternatives, affected layers, risks, validation plan, approval needed.

## Failure behavior

If evidence is insufficient, say so and list the missing facts instead of recommending.
