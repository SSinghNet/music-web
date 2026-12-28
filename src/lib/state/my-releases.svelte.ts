import { SvelteMap } from 'svelte/reactivity';
import { listReleaseStates, type ReleaseState } from '#lib/api/library.ts';

const largestRequest = 100;
const states = new SvelteMap<string, ReleaseState>();
const waiting = new Set<string>();
let owner = $state('');

export function myRelease(userId: string | undefined, releaseId: string) {
	return userId === undefined || userId !== owner ? undefined : states.get(releaseId);
}

export function requestMyRelease(userId: string, releaseId: string) {
	if (userId !== owner) {
		states.clear();
		waiting.clear();
		owner = userId;
	}
	if (waiting.size === 0) queueMicrotask(() => void send());
	waiting.add(releaseId);
}

async function send() {
	const asker = owner;
	const ids = [...waiting];
	waiting.clear();
	for (let from = 0; from < ids.length; from += largestRequest) {
		const found = await listReleaseStates(ids.slice(from, from + largestRequest)).catch(() => []);
		if (asker !== owner) return;
		for (const state of found) states.set(state.release_id, state);
	}
}
