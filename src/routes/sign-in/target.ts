import { resolve } from '$app/paths';

export function targetAfterSignIn(next: string | null, origin: string): string {
	const fallback = resolve('/new-music');
	if (!next?.startsWith('/')) return fallback;
	const url = URL.parse(next, origin);
	if (url?.origin !== origin || url.pathname.startsWith('//')) return fallback;
	if (url.pathname.replace(/\/+$/, '') === resolve('/sign-in')) return fallback;
	return url.pathname + url.search + url.hash;
}
