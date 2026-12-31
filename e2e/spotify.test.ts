import { expect, test, type Page, type Route } from '@playwright/test';

const cover = 'https://i.scdn.co/image/wide';
const track = (n: number) => ({
	title: `Song ${n}`,
	url: `https://open.spotify.com/track/${n}`,
	artists: [
		{ name: 'Björk', url: 'https://open.spotify.com/artist/1' },
		{ name: 'Thom Yorke', url: 'https://open.spotify.com/artist/2' }
	],
	duration: '255s',
	album: {
		title: `Record ${n}`,
		url: `https://open.spotify.com/album/${n}`,
		artists: [{ name: 'Björk', url: 'https://open.spotify.com/artist/1' }],
		release_date: { year: 1997, month: 9, day: 22 },
		cover_url: cover
	}
});
const plays = {
	now_playing: { track: track(99), playing: true, progress: '62s' },
	recent: Array.from({ length: 50 }, (_, n) => ({
		track: track(n + 1),
		played_at: new Date(Date.UTC(2026, 11, 27, 10, -n)).toISOString()
	}))
};
const release = {
	id: 'release-1',
	title: 'Record 1',
	artist_credits: [],
	type: 'RELEASE_TYPE_ALBUM',
	disambiguation: '',
	edition_note: '',
	cover_url: '',
	secondary_types: [],
	record_labels: [],
	tags: [],
	links: [],
	media: [],
	other_editions: [],
	new_music: []
};
const linked = { available: true, linked: true, linked_at: '2026-12-01T00:00:00Z' };
const unlinked = { available: true, linked: false };
const failure = (status: number, field?: string) => ({
	status,
	json: {
		code: 0,
		message: 'refused',
		details: field ? [{ '@type': 'x', field_violations: [{ field, description: 'is old' }] }] : []
	}
});

type Answer = Parameters<Route['fulfill']>[0];

async function mock(page: Page, answers: Record<string, () => Answer | Promise<Answer>>) {
	const all: typeof answers = {
		'POST /v1/auth/refresh': () => ({
			json: {
				tokens: {
					access_token: 'token',
					access_token_expires_at: new Date(Date.now() + 900_000).toISOString(),
					refresh_token: ''
				}
			}
		}),
		'GET /v1/me': () => ({
			json: {
				profile: {
					id: 'user-1',
					username: 'avery',
					display_name: 'Avery',
					bio: '',
					picture_url: ''
				},
				admin: false
			}
		}),
		'GET /v1/me/spotify': () => ({ json: linked }),
		'GET /v1/me/spotify/plays': () => ({ json: plays }),
		'GET /v1/releases/release-1': () => ({ json: { release } }),
		...answers
	};
	const calls: { call: string; body: unknown }[] = [];
	await page.route('**/v1/**', async (route) => {
		const request = route.request();
		const call = `${request.method()} ${new URL(request.url()).pathname}`;
		calls.push({ call, body: request.postDataJSON() });
		await route.fulfill((await all[call]?.()) ?? failure(404));
	});
	await page.route(cover, (route) =>
		route.fulfill({
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"/>'
		})
	);
	return (wanted: string) => calls.filter(({ call }) => call === wanted);
}

const signIn = (page: Page) =>
	page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));

const complete = 'POST /v1/me/spotify/link/complete';
const add = 'POST /v1/me/spotify/releases';

test.describe('signed in', () => {
	test.beforeEach(({ page }) => signIn(page));

	test('says when the server has no Spotify app', async ({ page }) => {
		const calls = await mock(page, {
			'GET /v1/me/spotify': () => ({ json: { available: false, linked: false } })
		});
		await page.goto('/library/spotify');
		await expect(page.getByText('Spotify is not set up on this server.')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Link Spotify' })).toBeHidden();
		expect(calls('GET /v1/me/spotify/plays')).toHaveLength(0);
	});

	test('linking goes to Spotify and nowhere else', async ({ page }) => {
		let address = 'https://example.com/authorize';
		await mock(page, {
			'GET /v1/me/spotify': () => ({ json: unlinked }),
			'POST /v1/me/spotify/link': () => ({ json: { authorize_url: address } })
		});
		await page.route('https://accounts.spotify.com/**', (route) =>
			route.fulfill({ contentType: 'text/html', body: 'Spotify asks' })
		);
		await page.goto('/library/spotify');
		await page.getByRole('button', { name: 'Link Spotify' }).click();
		await expect(page.getByRole('alert')).toContainText('not Spotify’s');
		await expect(page).toHaveURL('/library/spotify');
		address = 'https://accounts.spotify.com/authorize?state=a';
		await page.getByRole('button', { name: 'Link Spotify' }).click();
		await expect(page).toHaveURL(address);
	});

	test('shows at most 20 plays at a time, with links and whole covers', async ({ page }) => {
		const calls = await mock(page, {});
		await page.goto('/library/spotify');
		await expect(page.getByText('Spotify is linked since December 1, 2026.')).toBeVisible();
		await expect(page.getByText('Playing at 1:02 of 4:15')).toBeVisible();
		const recent = page.getByRole('list', { name: 'Recent plays' });
		await expect(recent.getByRole('article')).toHaveCount(20);
		await expect(recent.getByRole('link', { name: 'Song 1', exact: true })).toHaveAttribute(
			'href',
			'https://open.spotify.com/track/1'
		);
		await expect(recent.getByRole('link', { name: 'Record 1', exact: true })).toHaveAttribute(
			'href',
			'https://open.spotify.com/album/1'
		);
		await expect(recent.getByRole('link', { name: 'Thom Yorke' }).first()).toHaveAttribute(
			'href',
			'https://open.spotify.com/artist/2'
		);
		await expect(recent.getByText('Björk, Thom Yorke').first()).toBeVisible();
		await expect(recent.locator('img').first()).toHaveCSS('object-fit', 'contain');

		await expect(page.getByRole('img', { name: 'Spotify', exact: true })).toHaveCount(2);
		await page.getByRole('button', { name: 'Next page' }).click();
		await expect(recent.getByRole('article')).toHaveCount(20);
		await page.getByRole('button', { name: 'Next page' }).click();
		await expect(page.getByLabel('Page, 1 to 3')).toHaveValue('3');
		await expect(recent.getByRole('article')).toHaveCount(10);
		await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled();
		await expect(recent).toBeFocused();

		await page.getByRole('button', { name: 'Refresh plays' }).click();
		await expect(page.getByLabel('Page, 1 to 3')).toHaveValue('1');
		expect(calls('GET /v1/me/spotify/plays')).toHaveLength(2);
		const stored = await page.evaluate(() =>
			JSON.stringify([{ ...localStorage }, { ...sessionStorage }, history.state])
		);
		expect(stored).not.toContain('Song');
	});

	test('adds an album, with a waiting text and a retry', async ({ page }) => {
		let answer: Answer = failure(503);
		let finish = () => {};
		const calls = await mock(page, {
			[add]: async () => {
				await new Promise<void>((resolve) => (finish = resolve));
				return answer;
			}
		});
		await page.goto('/library/spotify');
		await page.getByRole('button', { name: 'Add album Record 1', exact: true }).click();
		await expect(page.getByText('Looking it up in MusicBrainz.')).toBeVisible();
		finish();
		await expect(page.getByRole('alert')).toContainText('could not answer');
		answer = { json: { release } };
		await page.getByRole('button', { name: 'Try again: add album Record 1', exact: true }).click();
		await expect(page.getByText('Looking it up in MusicBrainz.')).toBeVisible();
		await expect.poll(() => calls(add).length).toBe(2);
		finish();
		await expect(page).toHaveURL('/releases/release-1');
		expect(calls(add)[1].body).toEqual({
			title: 'Record 1',
			artists: ['Björk'],
			type: 'RELEASE_TYPE_ALBUM',
			release_date: { year: 1997, month: 9, day: 22 }
		});
	});

	test('says when a track has no match', async ({ page }) => {
		const calls = await mock(page, { [add]: () => failure(404) });
		await page.goto('/library/spotify');
		await page.getByRole('button', { name: 'Add track Song 1', exact: true }).click();
		await expect(page.getByRole('alert')).toHaveText(
			'MusicBrainz has no clear match for this yet.'
		);
		expect(calls(add)[0].body).toMatchObject({
			title: 'Song 1',
			artists: ['Björk', 'Thom Yorke'],
			type: 'RELEASE_TYPE_TRACK'
		});
	});

	test('unlinking asks first and removes the plays', async ({ page }) => {
		const calls = await mock(page, { 'DELETE /v1/me/spotify': () => ({ json: {} }) });
		await page.goto('/library/spotify');
		await expect(page.getByRole('list', { name: 'Recent plays' })).toBeVisible();
		const question = page.getByRole('alertdialog', { name: 'Unlink Spotify?' });
		await page.getByRole('button', { name: 'Unlink Spotify' }).click();
		await question.getByRole('button', { name: 'Cancel' }).click();
		await expect(question).toBeHidden();
		expect(calls('DELETE /v1/me/spotify')).toHaveLength(0);
		await page.getByRole('button', { name: 'Unlink Spotify' }).click();
		await question.getByRole('button', { name: 'Unlink Spotify' }).click();
		await expect(page.getByRole('button', { name: 'Link Spotify', exact: true })).toBeVisible();
		await expect(page.getByRole('list', { name: 'Recent plays' })).toBeHidden();
	});

	test('offers to link again when the link has ended', async ({ page }) => {
		await mock(page, { 'GET /v1/me/spotify/plays': () => failure(400) });
		await page.goto('/library/spotify');
		await expect(page.getByRole('alert')).toContainText('the link has ended');
		await expect(page.getByRole('button', { name: 'Link Spotify', exact: true })).toBeVisible();
	});

	test('the callback completes the link once and leaves no trace of the code', async ({ page }) => {
		let addressWhenSent = '';
		const calls = await mock(page, {
			[complete]: () => {
				addressWhenSent = page.url();
				return { json: {} };
			}
		});
		await page.goto('/releases/release-1');
		await page.goto('/callback?code=secret-code&state=secret-state');
		await expect(page).toHaveURL('/library/spotify');
		await expect(page.getByText('Spotify is linked')).toBeVisible();
		expect(calls(complete)).toEqual([
			{ call: complete, body: { code: 'secret-code', state: 'secret-state' } }
		]);
		expect(new URL(addressWhenSent).search).toBe('');
		await page.goBack();
		await expect(page).toHaveURL('/releases/release-1');
	});

	test('an expired state is explained, and a reload does not send it again', async ({ page }) => {
		const calls = await mock(page, { [complete]: () => failure(400, 'state') });
		await page.goto('/callback?code=a&state=b');
		await expect(page.getByRole('alert')).toHaveText(
			'This link attempt has expired or is not yours.'
		);
		await expect(page).toHaveURL('/callback');
		await page.reload();
		await expect(page.getByRole('alert')).toHaveText('There is no link to complete here.');
		expect(calls(complete)).toHaveLength(1);
		await page.getByRole('link', { name: 'Go back to the Spotify page' }).click();
		await expect(page).toHaveURL('/library/spotify');
	});

	test('the callback says when the user refused', async ({ page }) => {
		const calls = await mock(page, {});
		await page.goto('/callback?error=access_denied&state=b');
		await expect(page.getByRole('alert')).toContainText('You did not allow access');
		await expect(page).toHaveURL('/callback');
		expect(calls(complete)).toHaveLength(0);
	});

	test('the callback waits while the session cannot start', async ({ page }) => {
		let down = true;
		const calls = await mock(page, { [complete]: () => ({ json: {} }) });
		await page.route('**/v1/auth/refresh', (route) =>
			down ? route.fulfill(failure(503)) : route.fallback()
		);
		await page.goto('/callback?code=a&state=b');
		await expect(page.getByRole('alert')).toContainText('could not answer');
		expect(calls(complete)).toHaveLength(0);
		down = false;
		await page.getByRole('button', { name: 'Try again' }).click();
		await expect(page).toHaveURL('/library/spotify');
		expect(calls(complete)).toHaveLength(1);
	});
});

test('both pages ask a signed-out visitor to sign in and send nothing', async ({ page }) => {
	const calls = await mock(page, {});
	await page.goto('/library/spotify');
	await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toBeVisible();
	await page.goto('/callback?code=a&state=b');
	await expect(page.getByRole('alert')).toContainText('You are not signed in');
	await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toHaveAttribute(
		'href',
		'/sign-in?next=%2Flibrary%2Fspotify'
	);
	await expect(page).toHaveURL('/callback');
	expect(calls(complete)).toHaveLength(0);
	expect(calls('GET /v1/me/spotify')).toHaveLength(0);
});
