import { expect, it, vi } from 'vitest';
import { listReleaseStates, type ReleaseState } from '#lib/api/library.ts';
import { myRelease, requestMyRelease, showMyRelease } from './my-releases.svelte.ts';

vi.mock('#lib/api/library.ts', () => ({ listReleaseStates: vi.fn() }));

const state = (marked: boolean): ReleaseState => ({ release_id: 'release-1', marked });

function answerLater() {
	let answer = (_: ReleaseState[]) => {};
	vi.mocked(listReleaseStates).mockImplementationOnce(
		() => new Promise((resolve) => (answer = resolve))
	);
	return (found: ReleaseState[]) => answer(found);
}

it('does not let an answer from before a change replace it', async () => {
	const before = answerLater();
	requestMyRelease('ann', 'release-1');
	await vi.waitFor(() => expect(listReleaseStates).toHaveBeenCalledOnce());
	showMyRelease('ann', state(true), false);

	const during = answerLater();
	requestMyRelease('ann', 'release-1');
	await vi.waitFor(() => expect(listReleaseStates).toHaveBeenCalledTimes(2));
	before([state(false)]);
	showMyRelease('ann', state(true), true);
	during([state(false)]);
	await Promise.resolve();
	expect(myRelease('ann', 'release-1')?.marked).toBe(true);

	const after = answerLater();
	requestMyRelease('ann', 'release-1');
	await vi.waitFor(() => expect(listReleaseStates).toHaveBeenCalledTimes(3));
	after([state(false)]);
	await vi.waitFor(() => expect(myRelease('ann', 'release-1')?.marked).toBe(false));
});

it('forgets the marks of someone else', () => {
	showMyRelease('ann', state(true), true);
	showMyRelease('bob', { release_id: 'release-2', marked: true }, true);
	expect(myRelease('bob', 'release-1')).toBeUndefined();
	expect(myRelease('ann', 'release-1')).toBeUndefined();
});
