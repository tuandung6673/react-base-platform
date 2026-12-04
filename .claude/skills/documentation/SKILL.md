---
name: documentation
description: Create or update project documentation such as feature specs, guides, onboarding or handover docs so they match the actual source and config. Docs-only by default; not for code changes, reviews or research.
---

# documentation

Invoke: `/documentation <doc to create/update and what changed>`

Paths are repository-root-relative. Default scope is documentation files only.

## Objective

Keep docs accurate, concise and consistent with source of truth.

## Triggers

Use for: new or updated docs, feature specs, onboarding, handover.
Do NOT use for: code changes (`/feature-development`), research (`/architecture-research`).

## Inputs

Target doc(s), what changed, audience. Ask only for blocking gaps.

## Required context

`docs/ai/document-standards.md`, the existing target doc, and the source/config the doc describes (`package.json`, relevant `src/` files). Existing `docs/*.md` are written in Vietnamese; keep their language. AI assets under `.claude/` and `docs/ai/` are English.

## Procedure

1. Read source/config first; treat code as current truth and rules as normative. Report doc/source disagreements rather than silently rewriting either.
2. Label status clearly: implemented, planned, mocked, unverified.
3. Edit only affected sections; remove obsolete duplication carefully; keep canonical terminology.
4. Verify every relative link and every command against `package.json`.
5. Never include secrets, tokens or real customer data.

## Approval gates

Changes to security, git or permission rules need explicit maintainer approval. No git add/commit/push.

## Output

Changed docs, evidence checked (links, commands), remaining gaps; use `docs/ai/templates/implementation-report.md` for larger changes.

## Failure behavior

If a fact cannot be verified, write it as unverified or omit it; do not invent.
