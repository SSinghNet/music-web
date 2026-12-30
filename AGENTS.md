# music-web

SvelteKit 3, Svelte 5 and TypeScript web app for the music services. It is built to static files and served by Apache. See ADR 1.

It gets all its data from the REST API of `music-central`. The proto and OpenAPI files are in the `music-contracts` repo, in `music.central.v1`.

This repo is public. Never commit passwords, keys or tokens. Everything in the build is public too, including every `VITE_` variable.

- `src/routes`: the pages
- `src/lib/components`: the shared components that pages are made of
- `src/lib/theme/tokens.css`: every visual value, as variables
- `src/lib/state`: loading, paging, actions and the session
- `src/lib/api/schema.d.ts`: generated from the API contract. Never edit it by hand
- `tools`: generates it. The pinned contract version is `contractsRef` in `tools/package.json`
- `static/.htaccess`: how Apache serves the build, in production and locally
- `apache/httpd.conf`: the Apache configuration of the local image only
- `src/lib/site.ts`: the site name and the titles of browser tabs
- `e2e`: browser tests

SvelteKit is configured in `vite.config.ts`. There is no `svelte.config.js`.

## Rules

- The design is made with the owner, in the real app. New parts follow the release and review pages: sections open on the page with a thin line, the cover's tint only in cards and page headers, icon buttons with tooltips, and colors only from the tokens. The font is Instrument Sans. Read ADR 5, and ask the owner before changing the look.
- Build pages from the components in `src/lib/components`. Put visual values only in `src/lib/theme/tokens.css`.
- Never store a token or put one in an address. Read ADR 2 before changing sign-in.
- Show text written by users as plain text or through `src/lib/markdown.ts`, never with `{@html}` directly.
- If something is missing from the API, fix it in the API. Do not work around it here.
- There is no server. Every page runs in the browser, so do not add `+server.ts`, `+page.server.ts` or `+layout.server.ts` files.
- Imports from `#lib` need the file extension, such as `#lib/format.ts`.

## Commands

```sh
npm run format
npm run lint
npm run check
./check-comments.sh
npm test
npm run test:e2e
npm run test:safari
npm run generate
docker build -t music-web .
./check-server.sh http://localhost:8000
```

`check-server.sh` tests a running Apache. Run it after changing `.htaccess`, `httpd.conf` or the `Dockerfile`.

`test:e2e` uses Chromium, and `test:safari` runs the tests tagged `@safari` in WebKit. Tag a test of dialogs, focus or touch if it passes there.

In the generated types, a field is optional only if the API can leave it out: messages, dates, durations and fields marked `optional` in the proto. All other fields are always sent, even when empty.

## Comments and decisions

- Write no comments in code, markup, styles or configuration. This includes doc comments, TODOs and commented-out code. Generated code in `src/lib/api/schema.d.ts` is exempt.
- Use names and tests to make code clear. `./check-comments.sh` should print nothing.
- Record why a decision was made in `docs/adr/NNNN-title.md`, with Status, Context, Decision and Consequences. Write one only for a real decision.
- Never invent a reason. If the reason is not in the code, history or an ADR, ask.
- Read the relevant ADRs before changing behaviour they cover.
