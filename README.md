# music-web

Web app for the music catalog: browsing, reviews, lists, charts, Spotify plays, and admin pages under `/admin`. It is a SvelteKit app built to static files and served by Apache.

It gets all its data from the REST API of [music-central](https://github.com/SSinghNet/music-central). The API contract is in [music-contracts](https://github.com/SSinghNet/music-contracts).

## Run

This needs Node 24.15 or later, but not 25, and `music-central` on `localhost:8082`.

```sh
npm ci
npm run dev
```

The app is on `http://localhost:5173`. The dev server forwards `/v1` to `music-central`.

| Variable       | Purpose                                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `API_PROXY`    | Where `npm run dev` and `npm run preview` forward `/v1`. Defaults to `http://localhost:8082`                                              |
| `VITE_API_URL` | Address of the API without `/v1`, such as `https://api.example.com`. Read at build time. If unset, the app calls `/v1` on its own address |

## Sign in

Accounts are created by the admin. On plain HTTP, `music-central` needs `INSECURE_COOKIES=true`, as in the Compose file of `music-platform`.

To try Spotify locally, open `http://127.0.0.1:8000` instead of `localhost`, because Spotify returns to that address and the session belongs to one host.

## Test

```sh
npm run lint
npm run check
./check-comments.sh
npm test
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` builds the app and tests it in Chromium.

## API types

`src/lib/api/schema.d.ts` is generated from the contract. The version of the contract is `contractsRef` in `tools/package.json`. After changing it, run:

```sh
npm ci --prefix tools
npm run generate
```

## Docker

```sh
docker build -t music-web .
docker run --rm -p 127.0.0.1:8000:8080 -e API_UPSTREAM=http://host.docker.internal:8082 music-web
./check-server.sh http://localhost:8000
```

Apache listens on 8080 and forwards `/v1` to `API_UPSTREAM`, which defaults to `http://central:8082`.

## Deploy

1. Run `npm run build`, with `VITE_API_URL` if the API is at another address.
2. Copy everything in `build/` to the document root, including the hidden file `.htaccess`.

The app must be at the root of its domain, not in a subfolder. Apache needs `mod_rewrite` and must allow `.htaccess` files. With `mod_headers`, browsers also cache the app's files.

If the API is at another address, `music-central` must allow requests from the web app's origin. Otherwise Apache must forward `/v1` to it.
