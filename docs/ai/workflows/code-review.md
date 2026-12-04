# Workflow: Code Review

## Purpose

Produce prioritized, evidence-backed findings on a diff, PR or module. Read-only. Used by `/code-review`.

## Entry criteria

A scope: staged, unstaged, branch range, or path.

## Required context

`git status`, `git diff` (and `--staged`), full changed files where needed, matching tests, [architecture](../../../.claude/rules/architecture.md), [security](../../../.claude/rules/security.md), plus specialized rules for the touched paths.

## Phases

| #   | Phase         | Action                                                                                                                                                                                                     | Expected evidence                |
| --- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| 1   | Scope         | Confirm what is reviewed; note pre-existing changes unrelated to the task.                                                                                                                                 | Scope statement                  |
| 2   | Diff          | Read the diff and changed files; do not edit.                                                                                                                                                              | Files reviewed                   |
| 3   | Context       | Read callers, types, tests and rules needed to judge correctness.                                                                                                                                          | Context list                     |
| 4   | Analysis      | Check correctness; six principles and dependency matrix; hooks and render purity; TS safety; API/state/session/security; accessibility and responsiveness; performance; test gaps. Skip lint/format noise. | Candidate findings with evidence |
| 5   | Severity      | Critical: security/data/session breach or broken build. High: likely bug or boundary violation. Medium: maintainability or missing test for risky path. Low: minor/optional.                               | Severity per finding             |
| 6   | Test evidence | Run safe read-only checks if useful (`npm run lint`, `typecheck`, `npm test`); never `--fix`/`--write`.                                                                                                    | Commands and results             |
| 7   | Report        | List findings; separate verified defects, questions, optional improvements; state untested areas.                                                                                                          | Report                           |

## Decision gates

None for reading. Applying fixes requires a separate explicit request.

## Exit criteria

Every finding has `file:line`, evidence, impact, suggestion. If none: "no findings" plus unreviewed/untested areas.

## Failure paths

Cannot verify a suspicion: list it under Questions, not as a defect. Large diff: state which parts were not reviewed. After compaction: re-read this workflow and re-run `git diff`.

## Report format

```markdown
## Review: <scope>

Reviewed: <files> | Not reviewed: <areas> | Checks run: <command → result>

### Critical / High / Medium / Low

- [Severity] path:line — finding. Evidence: … Impact: … Suggestion: …

### Questions · Optional improvements · Untested areas
```
