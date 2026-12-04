# AI Document Standards

## Purpose and audience

Defines how AI-facing assets are written and maintained so Claude Code and developers get consistent, low-noise guidance. Audience: developers and reviewers who edit `CLAUDE.md`, `.claude/`, and `docs/ai/`.

## Normative keywords

- **MUST / MUST NOT**: mandatory; a violation blocks review.
- **SHOULD**: default; deviations need a short stated reason.
- **MAY**: optional.

Statements MUST be actionable and testable (a reviewer can check them against a diff). Exceptions MUST be written next to the rule and need approval from the file owner (see Review).

## Document types and source of truth

| Type         | Location                           | Role                                   | Loaded                                  |
| ------------ | ---------------------------------- | -------------------------------------- | --------------------------------------- |
| Project map  | `CLAUDE.md`                        | Concise navigation, protocol, commands | Automatically at launch                 |
| Global rule  | `.claude/rules/*.md`, no `paths`   | Normative, applies to all tasks        | Automatically at launch                 |
| Scoped rule  | `.claude/rules/*.md`, with `paths` | Normative for matching files           | When Claude reads/edits a matching file |
| Settings     | `.claude/settings.json`            | Tool-level permissions                 | Automatically                           |
| Project docs | `docs/*.md`                        | Detailed design explanation            | On demand                               |
| AI docs      | `docs/ai/*.md`                     | Standards and validation records       | On demand                               |
| Skill        | `.claude/skills/<name>/SKILL.md`   | Invocable procedure                    | On invocation                           |

Precedence: rules are normative; project docs explain design; source and tests show current behavior. If they disagree, report the discrepancy and ask the owner; do not silently rewrite any of them.

Day 2 added project skills under `.claude/skills/`, workflows under `docs/ai/workflows/`, and templates under `docs/ai/templates/`. Their runtime discovery is verified only where [validation-day2.md](validation-day2.md) records observed evidence.

## Authoring conventions

- Language: concise technical English for AI assets. (Existing `docs/*.md` are Vietnamese; keep their language when editing them.)
- Exact filenames: `CLAUDE.md`, `SKILL.md` (uppercase). Other docs: `kebab-case.md`.
- Headings: one `#` title, then `##`/`###` in order; no skipped levels.
- References: relative Markdown links from the file's own location (e.g. `../../docs/architecture.md`). Every link target MUST exist.
- Progressive disclosure: `CLAUDE.md` routes; rules state constraints; docs explain. Do not use bulk `@imports` (imports do not reduce context cost).
- No duplicated policy bodies: state a rule once, link from elsewhere. Short cross-references to a critical rule are allowed.
- MUST NOT include secrets, tokens, personal paths, or machine-specific config.
- MUST NOT include fabricated evidence; validation records state PASS only with observed evidence.
- Examples SHOULD be short and drawn from real repository paths.
- `CLAUDE.md` SHOULD stay under ~150 lines; rules SHOULD stay concise. No fixed length mandates beyond that.

## Frontmatter and path scope

- Global rules have no frontmatter.
- Scoped rules use YAML `paths` (a list of quoted globs relative to the repository root):

```yaml
---
paths:
  - 'src/**/*.tsx'
---
```

- Globs MUST match real files (verify with a file listing). Avoid scopes so narrow they miss tests, hooks or config.
- Critical cross-cutting constraints MUST live in a global rule, not only in a scoped one.

## Rule template

```markdown
# <Name> Rules

## Purpose

## Scope (state "Global" or the frontmatter globs and why)

## Mandatory Rules

## Validation Checklist (concise, checkable)

## References (verified relative links)
```

## Skill standards

- Location: `.claude/skills/<name>/SKILL.md` (uppercase `SKILL.md`; `<name>` is kebab-case and equals frontmatter `name`).
- Frontmatter: `name` and a concise `description` stating when to use it and when not. Other metadata (e.g. `disable-model-invocation`, `allowed-tools`) only if verified for the environment and justified in the skill; none are used today.
- Body sections: Objective, Triggers (and non-triggers), Inputs, Required context, Procedure (or workflow link), Approval gates, Quality checks, Output, Failure behavior. Prefer under 150 lines.
- A skill is a procedure: it points to rules and workflows instead of copying them. State that paths are repository-root-relative. Separate read-only from authorized-implementation modes.
- Skills and rules are instructions, not guarantees of compliance. Explicit `/skill-name` invocation is the supported path; automatic selection is not guaranteed.

## Workflow standards

Workflows live in `docs/ai/workflows/*.md` and are ordinary Markdown, not executable pipelines. Required sections: Purpose, Entry criteria, Required context, Phases (each with action and expected evidence), Decision gates, Exit criteria, Failure paths, Report format. A skill links to its workflow rather than duplicating it.

## Templates

Task and report templates live in `docs/ai/templates/`. Mark required vs optional fields; examples are illustrative, contain no secrets or real data, and are not global rules.

## Update triggers

Update the affected asset in the same change when: the stack or a dependency major version changes; architecture, layering or public API changes; `package.json` scripts change; a new feature type or test pattern is introduced; a rule is violated repeatedly or found wrong; Claude Code settings/rules syntax changes.

## Review and conflict handling

- Changes to `.claude/` and `docs/ai/` are reviewed like code; a human owner (repository maintainers) approves.
- Changes to security, git, or permission rules need explicit maintainer approval.
- On conflict between assets: stop, record the discrepancy, ask the owner. The lower-precedence item is fixed only after that decision.

## Settings and permissions

`.claude/settings.json` uses least privilege: allow narrowly scoped read/validation commands; `ask` for git writes and dependency changes; `deny` force-push and secret-file reads. Never use broad `Bash(*)` or bypass modes.

Limitations: rules are guidance and permissions are tool-level controls; neither is a complete security guarantee. Bash argument patterns are fragile (e.g. `git -C . push` may not match `git push *`); use sandboxing or hooks if hard enforcement is needed (none added at this stage). Settings merge across user/project/managed scopes with deny > ask > allow, and managed policy takes precedence.
