import { session } from '#lib/state/session.svelte.ts';

export const refusal = 'This is a sample. Nothing was sent.';

export function refuseRequests(leaving: () => boolean): () => void {
	const send = window.fetch;
	window.fetch = (input, init) => {
		const request = new Request(input, init);
		return leaving() || isForTheSite(request) ? send(request) : Promise.resolve(refused());
	};
	return () => (window.fetch = send);
}

function isForTheSite({ method, url }: Request): boolean {
	const { pathname } = new URL(url);
	const call = `${method} ${pathname}`;
	if (pathname.includes('/_app/') || call === 'POST /v1/auth/logout') return true;
	return session.starting && ['POST /v1/auth/refresh', 'GET /v1/me'].includes(call);
}

function refused(): Response {
	return Response.json({ message: refusal }, { status: 409 });
}
