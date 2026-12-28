# 4. Limit scripts with a Content-Security-Policy

## Status

Accepted, 2026-12-27.

## Context

The page holds an access token in memory and shows text written by users. ADR 3 asks to check Bits UI before adding a policy, because it sets inline styles from scripts.

## Decision

- SvelteKit writes the policy into `index.html` at build time, with the hash of its start script. Only that script and the app's own files run. It is configured in `vite.config.ts`.
- Plugins, frames, a changed base address and forms sent to other sites are blocked.
- `.htaccess` sends `frame-ancestors 'none'`, which browsers ignore inside a page.
- Styles are not limited, because `app.html` and SvelteKit use inline styles.
- Requests and images are not limited. The storage address for uploads comes from the API and is not known at build time, and images come from several sites.

## Consequences

- A script added to a page does not run, even if the Markdown sanitiser misses it.
- The policy does not stop a script that does run from sending data elsewhere.
- Another site cannot show the app in a frame.
- A script from another site, such as an analytics tool, needs a change to the policy.
