export type Answer = { code: string; state: string } | { problem: string };

export function readAnswer(query: Pick<URLSearchParams, 'get'>): Answer {
	const error = query.get('error');
	if (error === 'access_denied') {
		return { problem: 'You did not allow access, so Spotify is not linked.' };
	}
	if (error !== null) return { problem: 'Spotify could not complete the link.' };
	const code = query.get('code');
	const state = query.get('state');
	if (!code || !state) return { problem: 'There is no link to complete here.' };
	return { code, state };
}
