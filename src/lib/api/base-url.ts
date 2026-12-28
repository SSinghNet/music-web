export const baseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

const basePath = baseUrl ? new URL(baseUrl).pathname.replace(/\/$/, '') : '';

export function apiPath(url: string): string {
	return new URL(url).pathname.slice(basePath.length);
}
