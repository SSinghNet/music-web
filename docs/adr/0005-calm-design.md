# 5. A calm and uncluttered design

## Status

Accepted, 2026-12-28.

## Context

The app was built undesigned, with every visual value in one file. The owner then designed it in the running app, one component at a time. The owner likes it calm and uncluttered.

## Decision

- Sections open on the page with a thin line. Tinted boxes around every section were tried on the release page, and the owner rejected them.
- The cover's tint is used only in cards and page headers.
- Actions are icon buttons with tooltips, because the owner found text for each of them too much clutter.
- Writing a review or score opens a dialog with a Markdown editor, to keep the release page uncluttered.
- Release pages show no ratings or reviews from MusicBrainz or ListenBrainz.
- Lists have pages. The owner does not like "Load more".
- The owner chose these too, without a recorded reason: colors only from the old site, Instrument Sans as the font, tables instead of charts in statistics, and no year filter on artist and tag pages.

## Consequences

- An icon button needs a label for screen readers and a tooltip.
- A list can go to the first, previous, next and last page, and to a page number typed between them. The feed and the MusicBrainz search have no count, so they only go forward, back and to the start.
- The font and the Spotify logos are served from the app's own files.
