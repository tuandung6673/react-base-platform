# Git Rules

## Purpose

Safe handling of the working tree. Loaded for every task.

## Scope

Global. No `paths` frontmatter.

## Mandatory Rules

- Inspect `git status` and relevant `git diff` before editing; preserve existing user changes.
- Keep edits scoped to the request.
- MUST NOT commit, push, stage, reset, clean, stash, force-push, or run other destructive git commands unless the user explicitly asks.
- MUST NOT alter Husky hooks, `.lintstagedrc.json` or ignore files to bypass checks, and MUST NOT use `--no-verify`.
- Follow existing repository conventions (LF endings per `.gitattributes`).
- Report changed files, commands run and their results.

## Validation Checklist

- [ ] `git status` reviewed before and after the task.
- [ ] Nothing staged or committed unprompted.
- [ ] Hooks and ignore files unchanged.

## References

- [.gitattributes](../../.gitattributes), [.husky/pre-commit](../../.husky/pre-commit)
