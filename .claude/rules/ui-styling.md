---
paths:
  - 'src/**/*.tsx'
  - 'src/**/*.scss'
---

# UI and Styling Rules

## Purpose

Consistent Ant Design + SCSS UI.

## Scope

All TSX and SCSS under `src/`.

## Mandatory Rules

- Use Ant Design components directly; MUST NOT add blanket wrapper libraries or components that add no behavior.
- MUST NOT introduce Tailwind or any new UI/styling library.
- Component styles in `ComponentName.module.scss` beside the component; `app/styles/global.scss` only for genuinely global needs.
- Use existing Ant theme tokens (`src/app/providers/antd-theme.ts`); do not hard-code values that a token provides.
- Layouts MUST be responsive and keyboard-accessible; provide loading, error and empty states.
- Reusable UI MUST NOT call business APIs.
- Follow the existing patterns in `features/users/components` and `app/layouts`.

## Validation Checklist

- [ ] No new styling/UI dependency.
- [ ] Styles are module-scoped unless truly global.
- [ ] Keyboard and empty/error/loading states verified.

## References

- [docs/architecture.md](../../docs/architecture.md) §12–§13
- [src/app/providers/antd-theme.ts](../../src/app/providers/antd-theme.ts)
