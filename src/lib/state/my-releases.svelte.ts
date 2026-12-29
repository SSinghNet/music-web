import { SvelteMap } from 'svelte/reactivity';
import { listReleaseStates, type ReleaseState } from '#lib/api/library.ts';

const largestRequest = 100;
const states = new SvelteMap<string, ReleaseState>();
const waiting = new Set<string>();
const changed = new Map<string, number>();
let owner = $state('');
let clock = 0;

export function myRelease(userId: string | undefined, releaseId: string) {
	return userId === undefined || userId !== owner ? undefined : states.get(releaseId);
}

export function requestMyRelease(userId: string, releaseId: string) {
	keepOnly(userId);
	if (waiting.size === 0) queueMicrotask(() => void send());
	waiting.add(releaseId);
}

export function showMyRelease(userId: string, state: ReleaseState, settled: boolean) {
	keepOnly(userId);
	changed.set(state.release_id, settled ? ++clock : Infinity);
	states.set(state.release_id, state);
}

function keepOnly(userId: string) {
	if (userId === owner) return;
	states.clear();
	waiting.clear();
	changed.clear();
	owner = userId;
}

async function send() {
	const asker = owner;
	const ids = [...waiting];
	waiting.clear();
	const asked = ++clock;
	for (let from = 0; from < ids.length; from += largestRequest) {
		const found = await listReleaseStates(ids.slice(from, from + largestRequest)).catch(() => []);
		if (asker !== owner) return;
		for (const state of found) {
			if ((changed.get(state.release_id) ?? 0) < asked) states.set(state.release_id, state);
		}
	}
}
