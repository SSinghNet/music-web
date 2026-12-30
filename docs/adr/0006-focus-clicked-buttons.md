# 6. Focus clicked buttons in Safari

## Status

Accepted, 2026-12-30.

## Context

Safari does not focus a button that is clicked or tapped. When a dialog closes, focus goes back to what had it before, so in Safari it went to the page instead of the button that opened the dialog. A keyboard or screen reader then started again from another place. The browser tests in WebKit showed this for filters, editions and the admin pages.

## Decision

The root layout focuses a clicked button if focus is still on something around it. If focus is elsewhere, such as in a menu that the button has just opened, it stays there.

## Consequences

- Dialogs, confirmations and actions put focus back in the same place in every browser, without code in each component.
- Browsers that focus clicked buttons themselves are not affected.
