---
name: code-review
description: Review a git diff, pull request or module for correctness, architecture-boundary violations, React/TypeScript safety, API/state/session/security issues, accessibility and test gaps. Read-only; reports prioritized findings and never applies fixes. Not for implementing or investigating bugs.
---

# code-review

Invoke: `/code-review <scope: staged | unstaged | branch diff | path>` (the harness may also ship a built-in review skill; this project skill is the repository-specific one)

Paths are repository-root-relative. Read-only: do not edit files or apply fixes.

## Objective

Report concrete, evidence-backed findings against this project's rules.

## Triggers

Use for: reviewing a diff, PR or module.
Do NOT use for: fixing (`/bug-investigation`), building (`/feature-development`), writing tests (`/test-development`).

## Inputs

Scope (staged/unstaged/range/path). Default: unstaged plus staged diff. Ask only if the scope is ambiguous and large.

## Required context

`git status`, `git diff` (and `--staged`), changed files in full where needed, matching tests, and applicable `.claude/rules/*.md` (always architecture, security).

## Procedure

Follow `docs/ai/workflows/code-review.md`. Check: correctness; six architecture principles and dependency matrix; React hooks and render purity; TypeScript safety; API/state/session/security; accessibility and responsiveness; performance; test gaps. Skip style issues already enforced by lint/Prettier.

## Approval gates

None needed for reading. Do not run formatters with `--write` or linters with `--fix`.

## Output

Findings grouped Critical / High / Medium / Low, each with `file:line`, evidence, impact, suggestion. Separate verified defects from questions and optional improvements. If none: say "no findings" and list untested areas.

## Failure behavior

Do not report speculative findings as defects; label uncertainty. State anything not reviewed.
