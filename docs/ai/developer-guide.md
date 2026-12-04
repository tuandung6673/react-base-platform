# AI Asset Developer Guide

How to use Claude Code in this repository. Audience: developers who cloned the repo.

## Prerequisites

- An approved Claude Code account and the Claude Code extension in VS Code (the terminal CLI may not be installed; do not assume it is).
- Repository access and `npm ci` done (see [development-guide.md](../development-guide.md)).
- Open **the repository root** (the folder containing `CLAUDE.md` and `package.json`) in VS Code, then start a Claude Code session.

## What loads when

| Asset                                  | When                                           |
| -------------------------------------- | ---------------------------------------------- |
| `CLAUDE.md`, global rules (no `paths`) | Automatically at session start                 |
| Path-scoped rules (with `paths`)       | When Claude reads/edits a matching file        |
| Skill name and description             | Listed for discovery; body loads on invocation |
| `docs/**`, workflows, templates        | On demand when Claude reads them               |

Committed files need no manual attachment. Instructions are guidance, not hard enforcement; the developer owns review of every diff.

## Permission prompts

`.claude/settings.json` allows safe read/validation commands (`git status/diff/log`, lint, typecheck, format check, tests). Git writes and dependency changes ask first; force-push and secret-file reads are denied. Read each prompt; never approve what you did not intend. Personal overrides go in `.claude/settings.local.json` or user settings; never commit local settings or secrets.

## Skills (invoke explicitly)

Natural-language selection is not guaranteed; type the slash command.

```text
/architecture-research Compare keeping server state in TanStack Query vs moving it to Zustand. Criteria: session safety, testing cost. No migration.
/feature-development Plan only. Use docs/ai/templates/feature-task.md filled below: <paste filled template>
/bug-investigation Investigate only: after deleting the last item on a page the list looks stale. Repro: <steps>
/code-review Review my unstaged and staged changes.
/test-development Add a regression test for <behavior>, reuse tests/render-with-providers.tsx.
/documentation Update docs/development-guide.md for the new env variable; docs only.
```

Feature template example: copy [feature-task.md](templates/feature-task.md), fill the required fields, and paste it after `/feature-development`. Other templates: [bug-task](templates/bug-task.md), [research-task](templates/research-task.md), [implementation-report](templates/implementation-report.md). Workflows behind the skills: [workflows/](workflows/).

## Plan-only and read-only

State the mode in the prompt: "plan only", "read-only", "do not edit files". Skills default to plan-only / read-only / investigate-only except `/test-development` (tests) and `/documentation` (docs). Authorize edits explicitly ("implement it").

## When approval is needed

Architecture changes, new dependencies, API contract changes, auth/security changes, cross-feature coordination, destructive or external actions, any git write. Claude must stop and ask.

## Review and validate

1. `git status` and `git diff` (and `--staged`); read every change.
2. Run `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`.
3. Check architecture manually against [architecture rules](../../.claude/rules/architecture.md); no tool enforces layer boundaries.
4. Commit yourself; Claude never commits or pushes unprompted.

## Long tasks, compaction, new sessions

Compaction keeps a summary; ask Claude to re-read the relevant skill/workflow and restate scope, decisions, changed files, outstanding checks. For a new session, paste the summary and the task.

## Troubleshooting

- Skill missing from the `/` list: confirm folder `.claude/skills/<name>/SKILL.md` (uppercase), valid frontmatter, correct VS Code root, then restart the session.
- Rules not applied: `/memory` lists loaded memory/rules files; `/context` shows context usage (verify availability in your Claude Code version). Scoped rules appear only after a matching file is read.
- Odd behavior: ask "which CLAUDE.md and rules are loaded?" in a fresh session.

## Maintenance

- Change the canonical rule/doc first when stack or architecture changes; skills point to them.
- Review conflicts per [document-standards.md](document-standards.md); validate in a fresh session; version through Git (a human commits).
- Reuse in another project: adapt `CLAUDE.md`, the stack-specific rules and routing; do not copy Users-specific assumptions.
