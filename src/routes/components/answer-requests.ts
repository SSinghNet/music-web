import { accessToken } from '#lib/api/access-token.ts';
import { session } from '#lib/state/session.svelte.ts';
import { sampleAnswer } from './sample-answers.ts';

export const refusal = 'This is a sample. Nothing was sent.';

const refreshCall = 'POST /v1/auth/refresh';
const signOutCall = 'POST /v1/auth/logout';

export function answerRequests() {
	const send = window.fetch;
	let answering = true;
	let sampleUsedLast = false;

	window.fetch = async (input, init) => {
		const request = new Request(input, init);
		const url = new URL(request.url);
		const call = `${request.method} ${url.pathname}`;
		if (!answering || isForTheSite(call, sampleUsedLast)) return send(request);
		if (call === refreshCall) return Response.json(sampleGrant());
		return (request.method === 'GET' && sampleAnswer(url)) || refused();
	};

	function pause() {
		if (answering && !session.starting) accessToken.forget();
		answering = false;
	}

	return {
		pause,
		used(isSample: boolean) {
			sampleUsedLast = isSample;
		},
		resume() {
			answering = true;
		},
		end() {
			pause();
			window.fetch = send;
		}
	};
}

function isForTheSite(call: string, sampleUsedLast: boolean): boolean {
	if (call.includes('/_app/')) return true;
	if (call === signOutCall) return !sampleUsedLast;
	return session.starting && [refreshCall, 'GET /v1/me'].includes(call);
}

function sampleGrant() {
	return {
		tokens: {
			access_token: 'sample',
			access_token_expires_at: new Date(0).toISOString(),
			refresh_token: ''
		}
	};
}

function refused(): Response {
	return Response.json({ message: refusal }, { status: 409 });
}
