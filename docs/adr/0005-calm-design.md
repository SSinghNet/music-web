# 5. A calm and uncluttered design

## Status

Accepted, 2026-12-28. The parts about phones and touch screens were added on 2026-12-29, after an audit of the site on small screens. The parts about loading, tabs and search links were added the same day. The feed was removed on 2026-12-30 and following users on 2026-12-31, because the owner asked for it.

## Context

The app was built undesigned, with every visual value in one file. The owner then designed it in the running app, one component at a time. The owner likes it calm and uncluttered.

## Decision

- Sections open on the page with a thin line. Tinted boxes around every section were tried on the release page, and the owner rejected them.
- The cover's tint is used only in cards and page headers.
- Actions are icon buttons with tooltips, because the owner found text for each of them too much clutter.
- On touch screens the main actions, such as listened, to listen, review and edit, also show a short text. A tooltip does not appear there, so an icon alone says too little.
- Writing a review or score opens a dialog with a Markdown editor, to keep the release page uncluttered.
- Release pages show no ratings or reviews from MusicBrainz or ListenBrainz.
- On phones a release card shows only the cover, title, artist, date and score, and the type if there is room. A list or chart position sits on the cover. The rest is on the release page.
- On phones filters open in a panel from the bottom, the review editor fills the screen, and the release page has a small cover beside the title.
- On phones and touch screens the sections and the search button stay at the top while scrolling, and controls are 44 pixels high.
- While something loads, a placeholder of its shape holds its place, because the owner found it confusing when elements move as content arrives. The parts of a page that are already known show at once. Only what has a certain place gets a placeholder.
- While another page of a list loads, the old one stays, dimmed.
- What belongs to the signed-in person is in the Library, in the main menu: to listen, listened, reviews, lists, stats and Spotify, as one row of tabs without counts. The owner asked for this on 2026-12-30, and asked that these pages leave the account menu. Before that, your own pages shared a row of tabs with your profile.
- Your own profile has the same tabs as visitors see, without counts.
- An admin can hide the admin options with a button in the header, because the owner does not always want to see them. The browser remembers it. It changes only what is shown: the pages under `/admin` still open by their address.
- Search results have a row of links to each kind of result.
- Lists have pages. The owner does not like "Load more".
- The owner chose these too, without a recorded reason: colors only from the old site, Instrument Sans as the font, tables instead of charts in statistics, and no year filter on artist and tag pages.

## Consequences

- An icon button needs a label for screen readers and a tooltip.
- A list can go to the first, previous, next and last page, and to a page number typed between them. The MusicBrainz search has no count, so it only goes forward, back and to the start.
- The font and the Spotify logos are served from the app's own files.
- A component that loads something needs a placeholder of the same height. `e2e/steady.test.ts` checks that content comes in where its placeholder was.
