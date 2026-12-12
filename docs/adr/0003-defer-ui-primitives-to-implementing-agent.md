# Defer UI Primitive Choices to the Implementing Coding Agent

`docs/prompts/STACK-CONTRACT.md` and `docs/prompts/pages/*.md` do not prescribe base UI primitive libraries (`Radix UI`, `@base-ui/react`, `react-aria-components`), `motion` major versions, or copy-paste paths for generic primitives (`Button`, `Input`, `Card`, `Select`, `Switch`, `ToggleGroup`, `Dialog`, `Drawer`). Instead, contracts lock the 12 visual tokens from `docs/DESIGN-SYSTEM.md`, WCAG 2.2 AA accessibility and behavioral Acceptance Criteria, and map specialized `adopt/*` domain components and technologies (audio, swipe deck, charts, emoji, PWA/BLE/Push, YOLO, WebAR, shaders) per **Screen**. This gives the implementing coding agent freedom to choose the cleanest compatible primitive stack at build time without conflicting across multiple UI registries.

## Considered Options

- **Pin one primitive ecosystem (`Radix` + `motion@12`) and exact file paths per Screen**: More deterministic upfront, but brittle when combining `audiocn-ui` (`@base-ui`), `intentui`/`untitleduico` (`react-aria`), and `animate-ui` (`motion@15`).
- **Omit all `adopt/*` citations from page briefs**: Maximizes freedom, but risks the implementing agent reinventing specialized `adopt/*` modules already audited on disk.

## Consequences

- `docs/prompts/pages/01-entry.md` and `02-setup-1.md` are updated to remove primitive copy-paste prescriptions and artificial library bans.
- Specialized `adopt/*` references remain mapped per **Screen** so zero domain capabilities are reinvented from scratch.
