# AI Asset v1.0 Handover

## Purpose

Lets a developer clone the repo, open Claude Code in VS Code, and run routine engineering tasks (research, features, bugs, review, tests, docs) under consistent standards.

## Structure and ownership

| Path                               | Role                                      | Owner (proposed)                                 |
| ---------------------------------- | ----------------------------------------- | ------------------------------------------------ |
| `CLAUDE.md`                        | Project map, protocol, skill map          | Repository maintainers                           |
| `.claude/rules/`                   | Normative rules (4 global, 6 scoped)      | Maintainers; security/git need explicit approval |
| `.claude/settings.json`            | Tool permissions                          | Maintainers                                      |
| `.claude/skills/`                  | Six skills (procedures)                   | Maintainers                                      |
| `docs/ai/workflows/`, `templates/` | Detailed workflows, task/report templates | Maintainers                                      |
| `docs/ai/*.md`                     | Standards, guide, validation records      | Maintainers                                      |

## How to invoke

See [developer-guide.md](developer-guide.md): `/architecture-research`, `/feature-development`, `/bug-investigation`, `/code-review`, `/test-development`, `/documentation`.

## How to extend

Add `.claude/skills/<name>/SKILL.md` per [document-standards.md](document-standards.md#skill-standards); put long procedure in a workflow; update the skill map in `CLAUDE.md`; validate in a fresh session.

## Limitations

- Rules and skills are instructions; architecture is reviewed manually, with no enforcement package.
- Runtime validation pending ([validation-day1.md](validation-day1.md), [validation-day2.md](validation-day2.md)).
- `npm test` currently fails in the authoring environment (Vitest runner error).
- Docs under `docs/` outside `docs/ai/` are Vietnamese; AI assets are English.

## Demo script (10–15 min)

1. Context (2 min): show `CLAUDE.md` and `/memory`.
2. Invoke (2 min): `/feature-development` with the Products example, plan-only.
3. Plan (3 min): walk through layer ownership and state allocation.
4. Negative scenario (2 min): ask Products to import Users internals; show refusal and alternative.
5. Review (2 min): `/code-review` on the current diff.
6. Validation (2 min): run `npm run lint`, `typecheck`; show honest reporting of failing `npm test`.
7. Onboarding (2 min): [developer-guide.md](developer-guide.md).

## Human approval checklist

- [ ] Day 1 fresh-session tests pass
- [ ] Day 2 runtime matrix R0–R8 observed
- [ ] `/code-review` name collision resolved
- [ ] `npm test` failure investigated
- [ ] Permissions in `.claude/settings.json` reviewed
- [ ] Decision on gitignoring `.claude/settings.local.json`
- [ ] Reviewer reads the diff and commits (nothing is committed yet)
