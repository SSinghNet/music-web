# 1. A static build on Apache

## Status

Accepted, 2026-12-27.

## Context

The owner's production host is Apache, and it only serves files.

## Decision

- The app is a static single page app. There is no Node server.
- SvelteKit builds it with `adapter-static`. Server rendering and prerendering are off, and `index.html` is the fallback page.
- `static/.htaccess` makes Apache return `index.html` for unknown paths, so links to any page work.
- The local image serves the same build and the same `.htaccess` with Apache.

## Consequences

- Pages have no content in their HTML, so link previews and search engines see little.
- Every page is answered with status 200, even if there is nothing at that address. The app shows the error itself.
- The browser calls the API directly. In production, either Apache forwards `/v1` to `music-central`, or `music-central` must allow the web app's origin.
- The address of the API is set at build time with `VITE_API_URL`, so changing it needs a new build.
- Without a server, the app cannot keep secrets. ADR 2 covers sign-in.
