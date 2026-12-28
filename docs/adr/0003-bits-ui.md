# 3. Bits UI inside the shared components

## Status

Accepted, 2026-12-27.

## Context

The app is undesigned. The owner wants components that are easy to style later.

## Decision

- The owner chose [Bits UI](https://bits-ui.com), a library of unstyled, accessible components for Svelte 5.
- Only the components in `src/lib/components/ui` import it. Pages and other components use those.
- Dialogs, selects, comboboxes, checkboxes, menus, avatars and folding parts use it. Buttons, text fields, text areas and file fields stay native.
- Navigation between addresses stays as links with `aria-current`. Bits UI tabs are not used for it.
- Visual values stay in `src/lib/theme/tokens.css`. The parts have our own class names, listed in the README.

## Consequences

- Questions before an action are dialogs in the page, not the browser's `confirm()`.
- Phones show our list for a select, not their own picker.
- Every page loads about 50 kB more compressed JavaScript.
- Bits UI needs `@internationalized/date` as a peer dependency, although no date component is used.
- Bits UI sets inline styles from scripts to place popups. Check this before adding a Content-Security-Policy.
