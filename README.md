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

## Theming

Every colour, size, border, font and mark is a CSS variable in `src/lib/theme/tokens.css`, set on `:root`, so popups and dialogs at the end of the page get them too. Colours are pairs for light and dark mode, chosen by the device. The font is Instrument Sans, served from the app's own files through the `@fontsource-variable/instrument-sans` package (OFL-1.1). Its license is served with the app as `static/instrument-sans-license.txt`. The Spotify logos in `src/lib/components/spotify/logo` are Spotify's own files; do not change them.

- `tokens.css`: the values
- `base.css`: page and links
- `components.css`: buttons, fields and the parts built on [Bits UI](https://bits-ui.com), using the values

`--button-*`, `--field-*` and `--checkbox-*` cover the controls, `--popup-*` and `--option-*` cover lists and menus, and `--dialog-*` and `--overlay-background` cover dialogs. Other component styles are in the component's own file, and take their values from the same variables.

Icons come from [Lucide](https://lucide.dev) (ISC license). Import each from its own file, such as `@lucide/svelte/icons/check`. A button that shows only an icon is `IconButton`, which has a name for screen readers and a tooltip.

Shared class names:

| Part              | Classes                                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Buttons and links | `button`, `icon-button`, `tooltip`, `external-link`, `nav`, `nav-link`                                                  |
| Fields            | `field`, `field-label`, `field-control`, `field-status`, `group`, `group-label`                                         |
| Checkbox          | `checkbox-field`, `checkbox`, `checkbox-mark`, `checkbox-label`                                                         |
| Select, combobox  | `select`, `select-mark`, `combobox`, `combobox-trigger`, `popup`, `popup-list`, `option`                                |
| Menu              | `menu-trigger`, `popup menu`, `menu-item`, `menu-separator`                                                             |
| Dialogs           | `dialog-overlay`, `dialog`, `dialog-title`, `dialog-actions`                                                            |
| Folding part      | `disclosure`, `disclosure-trigger`, `disclosure-content`                                                                |
| Content           | `heading`, `badge`, `image`, `avatar`, `avatar-image`, `avatar-fallback`, `figures`, `facts`, `fact-term`, `fact-value` |
| Messages          | `message` with `status` or `error`, `spinner`                                                                           |
| Statistics        | `table`                                                                                                                 |
| Layout            | `stack`, `cluster`, `collection`                                                                                        |

States are attributes: `[data-state='open']`, `[data-state='checked']`, `[data-highlighted]`, `[data-selected]`, `[data-disabled]` and `[aria-current='page']`. Popups and dialogs also have `[data-starting-style]` and `[data-ending-style]` for transitions. Animations and transitions are cut short for people who ask for reduced motion.

`/components` shows every component in its main states with sample data, and lets you try token values. It is not linked from the site, needs no sign-in or API, and sends and saves nothing. A new component needs a sample in `src/routes/components`, or a test fails.

## Test

```sh
npm run lint
npm run check
./check-comments.sh
npm test
npx playwright install chromium webkit
npm run test:e2e
npm run test:safari
```

`npm run test:e2e` builds the app and tests it in Chromium. `npm run test:safari` runs only the tests tagged `@safari`, in WebKit, the engine of Safari, as an iPhone. It cannot replace a check on a real iPhone.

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

1. Run `npm ci` and `npm run build`. Set `VITE_API_URL` for the build if the API is at another address.
2. Copy everything in `build/` to the document root, including the hidden file `.htaccess`.
3. Set `SPOTIFY_REDIRECT_URI` of `music-central` to `/callback` on the app's address, such as `https://music.example.com/callback`, and add the same address in Spotify's dashboard.

The app must be at the root of its domain, not in a subfolder, and needs HTTPS.

Apache needs `mod_rewrite`, `Options FollowSymLinks` and `AllowOverride FileInfo` for the document root. With `mod_headers`, it also sends the caching and security headers, and with `mod_deflate` and `mod_filter` it compresses the app's files. The app works without those three, but slower and with less protection.

### The API behind the same Apache

This needs `mod_proxy` and `mod_proxy_http`. Leave `VITE_API_URL` unset.

```apache
<VirtualHost *:443>
	ServerName music.example.com
	SSLEngine on
	SSLCertificateFile /path/to/fullchain.pem
	SSLCertificateKeyFile /path/to/privkey.pem

	DocumentRoot /var/www/music-web
	<Directory /var/www/music-web>
		Options FollowSymLinks
		AllowOverride FileInfo
		Require all granted
	</Directory>

	<Location /v1>
		AddOutputFilterByType DEFLATE application/json
	</Location>
	ProxyPass /v1 http://api-server:8082/v1 timeout=120
</VirtualHost>
```

Use HTTPS or a private network between Apache and the API, because passwords and tokens go over it.

### The API at another address

Use this if Apache may only serve files. Build with `VITE_API_URL=https://api.example.com`. The app and the API must share a parent domain, or the browser does not send the sign-in cookie.

Set `WEB_ORIGIN` of `music-central` to the app's address, such as `https://music.example.com`.

### Check it

```sh
./check-server.sh https://music.example.com
```

Then check that visitors on plain HTTP are sent to HTTPS:

```sh
curl -sI http://music.example.com/
```

The answer should be 301 or 308 with a `Location` that starts with `https://`. If it is not, turn on the HTTPS redirect in the settings of the web host. `.htaccess` has no redirect, because behind a proxy that ends HTTPS it could send visitors around in a loop.

`.htaccess` also sends `Strict-Transport-Security`, which tells browsers to use only HTTPS for this address. They remember it for one day (`max-age=86400`). After a few weeks in which HTTPS worked and the certificate has renewed itself, raise it to one year (`max-age=31536000`). Until the time is over, a browser that has seen the header refuses the site if HTTPS breaks.
