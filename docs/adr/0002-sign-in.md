# 2. Sign-in without storing tokens

## Status

Accepted, 2026-12-27.

## Context

The app is static files and has no server, so everything it stores can be read by any script on the page. A refresh token is valid for 30 days. Using a refresh token twice ends the session, and a user can have several tabs open.

## Decision

- `music-central` keeps the refresh token in an `HttpOnly` cookie. See its ADR 7.
- The access token is kept only in the memory of the page.
- Refreshing uses a Web Lock, so only one tab at a time does it.
- `localStorage` holds the ID of the signed-in user. It tells a new page whether to restore a session, and tells other tabs about signing in and out. The one other thing there is whether the admin options are hidden, which grants nothing.
- Text written by users is parsed as Markdown and sanitised in `src/lib/markdown.ts`, the only place that makes HTML from it.

## Consequences

- A reload asks for a new access token before it can show anything personal.
- In production, the web app and the API must share a parent domain, or the browser does not send the cookie.
- The cookie belongs to one host. Signing in on `localhost` does not sign in on `127.0.0.1`.
- Web Locks need HTTPS or `localhost`. Without them, two tabs that refresh at the same moment can end the session.
