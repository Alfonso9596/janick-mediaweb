# Coding conventions

## Tooling

- Use 2 spaces and LF line endings.
- Prettier is the source of truth for formatting; do not use semicolons and use single
  quotes.
- Use `npm run lint` for a non-mutating lint check and `npm run lint:fix` only when
  lint fixes are desired.
- Use `npm run format:check` to verify formatting and `npm run format` to apply it.
- Run `npm run type-check` and `npm run build` before submitting changes.

## JavaScript and TypeScript

- Prefer named exports. Do not add default exports solely as mirrors of named exports.
- Prefer named imports and the `@/` alias for source imports.
- Use `const` for bindings that are not reassigned.
- Use clear, domain-specific names; avoid abbreviations and generic names such as
  `data`, except where the surrounding API makes that meaning explicit.
- Keep endpoint definitions and network functions in their corresponding
  `src/api/networks/*.network.ts` modules.
- Preserve existing public API names unless a rename is part of the change and all
  usages are updated.

## Vue

- Use Vue 3 Composition API patterns already established in the project.
- Keep component-specific logic in the component or an appropriate composable.
- Use `<script setup lang="ts">` for new components unless Options API is required.
- Prefer props and emitted events over shared mutable state for component communication.

## Styles

- Reuse existing layout and Tailwind utilities before adding component-specific styles.
- Keep global layout styles in `src/assets/layout/` and component styles scoped to their component.

## Pull requests

- Keep changes focused and do not include unrelated formatting changes.
- Update directly related documentation and examples.
- Verify lint, formatting, type-checking, and the production build.
