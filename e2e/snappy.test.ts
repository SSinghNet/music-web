import { expect, test, type Page, type Route } from '@playwright/test';

const at = '2026-12-01T10:00:00Z';
const ann = { id: 'user-1', username: 'ann', display_name: 'Ann', picture_url: '' };
const bob = { ...ann, id: 'user-2', username: 'bob', display_name: 'Bob' };

const summary = (n: number) => ({
	id: `release-${n}`,
	title: `Release ${n}`,
	artist_credits: [{ artist_id: 'artist-1', name: 'Björk', join_phrase: '' }],
	type: 'RELEASE_TYPE_ALBUM',
	release_date: { year: 1997, month: 9, day: 22 },
	disambiguation: '',
	edition_note: '',
	cover_url: '',
	tags: []
});

const track = (title: string) => ({
	position: 1,
	number: '1',
	title,
	artist_credits: summary(1).artist_credits,
	recording_id: ''
});

const full = (n: number) => ({
	...summary(n),
	secondary_types: ['Live'],
	record_labels: [],
	links: [],
	media: [{ position: 1, format: 'CD', title: '', tracks: [track(`Track of ${n}`)] }],
	other_editions: n === 1 ? [summary(2)] : [],
	new_music: []
});

const review = {
	id: 'review-1',
	user: bob,
	release: summary(1),
	score: 60,
	text_markdown: '**Loud** and _fast_',
	created_at: at,
	updated_at: at
};

const paged = (name: string, rows: object[]) => ({
	[name]: rows,
	next_page_token: '',
	total_size: rows.length
});

class Api {
	calls: string[] = [];
	listened = false;
	toListen = false;
	following = false;
	reviews: object[] = [];
	#held = new Map<string, Promise<void>>();
	#failing = new Map<string, number>();

	hold(call: string) {
		let release = () => {};
		this.#held.set(call, new Promise((resolve) => (release = resolve)));
		return () => {
			this.#held.delete(call);
			release();
		};
	}

	fail(call: string, status = 503) {
		this.#failing.set(call, status);
		return () => this.#failing.delete(call);
	}

	count = (call: string) => this.calls.filter((made) => made === call).length;

	answer = async (route: Route) => {
		const request = route.request();
		const url = new URL(request.url());
		const type = url.searchParams.getAll('types').join();
		const call = `${request.method()} ${url.pathname}${type && ` ${type}`}`;
		this.calls.push(call);
		await this.#held.get(call);
		const status = this.#failing.get(call);
		const found = status ? undefined : this.#find(call, url.searchParams);
		await route
			.fulfill(
				found
					? { json: found }
					: { status: status ?? 404, json: { code: 5, message: 'no', details: [] } }
			)
			.catch(() => {});
	};

	#find(call: string, query: URLSearchParams): object | undefined {
		const release = /^GET \/v1\/releases\/release-(\d)$/.exec(call);
		if (release) return { release: full(Number(release[1])) };
		if (/^GET \/v1\/releases\/release-\d\/reviews$/.test(call)) {
			return paged('reviews', this.reviews);
		}
		if (call.startsWith('GET /v1/new-music RELEASE_TYPE')) {
			const n = call.endsWith('ALBUM') ? 1 : call.endsWith('EP') ? 2 : 0;
			const item = { source: 'NPR', link: 'https://example.com', special_label: '' };
			return paged('items', n ? [{ ...item, id: `item-${n}`, release: summary(n) }] : []);
		}
		switch (call) {
			case 'POST /v1/auth/refresh':
				return {
					tokens: {
						access_token: 'token',
						access_token_expires_at: '2099-01-01T00:00:00Z',
						refresh_token: ''
					}
				};
			case 'GET /v1/me':
				return { profile: { ...ann, bio: '' }, admin: false, listened_count: 0 };
			case 'GET /v1/me/lists':
				return paged('lists', []);
			case 'GET /v1/me/release-states':
				return {
					states: query.getAll('release_ids').map((release_id) => ({
						release_id,
						marked: this.listened,
						listened_at: this.listened ? at : undefined,
						to_listen_at: this.toListen ? at : undefined
					}))
				};
			case 'PUT /v1/releases/release-1/listened':
				[this.listened, this.toListen] = [true, false];
				return {};
			case 'DELETE /v1/releases/release-1/listened':
				this.listened = false;
				return {};
			case 'PUT /v1/releases/release-1/to-listen':
				this.toListen = true;
				return {};
			case 'DELETE /v1/releases/release-1/to-listen':
				this.toListen = false;
				return {};
			case 'GET /v1/releases':
				return paged(
					'releases',
					[1, 2, 3, 4, 5, 6].map((n) => summary(n))
				);
			case 'GET /v1/new-music/filters':
				return { sources: ['NPR'], special_labels: [] };
			case 'GET /v1/usernames/bob':
				return { profile: { ...bob, bio: '', follower_count: this.following ? 1 : 0 } };
			case 'GET /v1/users/user-2/reviews':
				return paged('reviews', []);
			case 'GET /v1/me/following/user-2':
				return { following: this.following, followed_by: false };
			case 'PUT /v1/me/following/user-2':
				this.following = true;
				return {};
			case 'DELETE /v1/me/following/user-2':
				this.following = false;
				return {};
		}
	}
}

async function open(page: Page, path: string, { signedIn = false, api = new Api() } = {}) {
	await page.route('**/v1/**', api.answer);
	if (signedIn) {
		await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
	}
	await page.goto(path);
	return api;
}

const card = (page: Page, n: number) =>
	page.getByRole('link', { name: `Release ${n}`, exact: true });
const title = (page: Page) => page.getByRole('heading', { level: 1 });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const first = 'GET /v1/releases/release-1';
const mark = 'PUT /v1/releases/release-1/listened';
const unmark = 'DELETE /v1/releases/release-1/listened';
const writes = (api: Api) => api.calls.filter((call) => /^(PUT|DELETE)/.test(call));

test('a release shows what its card knew until the rest arrives', async ({ page }) => {
	const api = await open(page, '/releases');
	const answer = api.hold(first);
	await card(page, 1).click();
	const main = page.getByRole('main');
	await expect(title(page)).toHaveText('Release 1');
	await expect(page).toHaveTitle('Release 1 · SSingh.Net Music');
	await expect(main.getByRole('link', { name: 'Björk' })).toBeVisible();
	await expect(main.getByText('Album', { exact: true })).toBeVisible();
	await expect(main.getByRole('status').filter({ hasText: 'Loading…' })).toHaveCount(1);
	await expect(page.getByRole('heading', { name: 'Reviews' })).toHaveCount(0);
	await expect(page.getByText('No reviews yet.')).toHaveCount(0);
	answer();
	await expect(page.getByText('Track of 1')).toBeVisible();
	await expect(main.getByText('Album, Live')).toBeVisible();
	await expect(page.getByText('No reviews yet.')).toBeVisible();
	await expect(main.getByText('Loading…')).toHaveCount(0);
});

test('a release that is gone leaves nothing of its card', async ({ page }) => {
	const api = await open(page, '/releases');
	api.fail(first, 404);
	const answer = api.hold(first);
	await card(page, 1).click();
	await expect(title(page)).toHaveText('Release 1');
	answer();
	await expect(page.getByRole('alert')).toHaveText('Not found.');
	await expect(title(page)).toHaveText('Release');
	await expect(page.getByText('Björk')).toHaveCount(0);
});

test('a release that fails can be tried again', async ({ page }) => {
	const api = await open(page, '/releases');
	const recover = api.fail(first);
	await card(page, 1).click();
	await expect(page.getByRole('alert')).toContainText('could not answer');
	recover();
	await button(page, 'Try again').click();
	await expect(page.getByText('Track of 1')).toBeVisible();
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('another edition replaces everything of the one before', async ({ page }) => {
	const api = await open(page, '/releases/release-1');
	await expect(page.getByText('Track of 1')).toBeVisible();
	const answer = api.hold('GET /v1/releases/release-2');
	await card(page, 2).click();
	await expect(title(page)).toHaveText('Release 2');
	await expect(page.getByText('Track of 1')).toHaveCount(0);
	answer();
	await expect(page.getByText('Track of 2')).toBeVisible();
});

test('resting on a title loads its release once, and passing over cards loads none', async ({
	page
}) => {
	const api = await open(page, '/releases');
	const box = async (n: number) => (await card(page, n).boundingBox())!;
	const [from, to] = [await box(1), await box(3)];
	const loads = () => api.calls.filter((call) => /release-\d/.test(call)).length;
	await page.mouse.move(from.x + 5, from.y - 60);
	await page.mouse.move(to.x + 5, to.y - 60, { steps: 30 });
	await page.waitForTimeout(100);
	expect(loads()).toBe(0);

	await page.mouse.move(from.x + 5, from.y + 5);
	await expect.poll(loads).toBe(2);
	await page.mouse.move(from.x + 8, from.y + 8, { steps: 5 });
	await card(page, 1).click();
	await expect(page.getByText('Track of 1')).toBeVisible();
	expect(loads()).toBe(2);
});

test('a load that failed on hover is made again on opening', async ({ page }) => {
	const api = await open(page, '/releases');
	const recover = api.fail(first);
	await card(page, 1).hover();
	await expect.poll(() => api.count(first)).toBe(1);
	await page.waitForTimeout(100);
	recover();
	await card(page, 1).click();
	await expect(page.getByText('Track of 1')).toBeVisible();
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('resting on titles does not lose the list to come back to', async ({ page }) => {
	const api = await open(page, '/releases');
	for (const n of [1, 2, 3, 4, 5, 6]) {
		await card(page, n).hover();
		await expect.poll(() => api.count(`GET /v1/releases/release-${n}`)).toBe(1);
	}
	const before = api.count('GET /v1/releases');
	await card(page, 6).click();
	await expect(page.getByText('Track of 6')).toBeVisible();
	await page.goBack();
	await expect(card(page, 1)).toBeVisible();
	expect(api.count('GET /v1/releases')).toBe(before);
});

test('marks and lists are asked for without waiting for the release', async ({ page }) => {
	const api = new Api();
	const answer = api.hold(first);
	await open(page, '/releases/release-1', { signedIn: true, api });
	await expect.poll(() => api.count('GET /v1/me/lists')).toBe(1);
	await expect.poll(() => api.count('GET /v1/me/release-states')).toBe(1);
	answer();
	await expect(button(page, 'Listened')).toHaveAttribute('aria-pressed', 'false');
	await expect(page.getByText('Not in any of your lists.')).toBeVisible();
	expect(api.count('GET /v1/me/lists')).toBe(1);
});

test('visitors are not asked for marks or lists', async ({ page }) => {
	const api = await open(page, '/releases/release-1');
	await expect(page.getByText('Track of 1')).toBeVisible();
	expect(api.calls.filter((call) => call.includes('/v1/me'))).toEqual([]);
});

test('marks change at once and keep focus while they are saved', async ({ page }) => {
	const api = await open(page, '/releases/release-1', { signedIn: true });
	await button(page, 'To listen').press('Enter');
	await expect.poll(() => api.toListen).toBe(true);
	const answer = api.hold(mark);
	await button(page, 'Listened').press('Enter');
	await expect(button(page, 'Listened')).toHaveAttribute('aria-pressed', 'true');
	await expect(button(page, 'Listened')).toBeFocused();
	await expect(button(page, 'To listen')).toHaveCount(0);
	expect(api.listened).toBe(false);
	answer();
	await expect.poll(() => api.listened).toBe(true);
	await expect(button(page, 'Listened')).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('quick presses are saved one after another and end as pressed', async ({ page }) => {
	const api = await open(page, '/releases/release-1', { signedIn: true });
	const answer = api.hold(mark);
	const listened = button(page, 'Listened');
	await listened.press('Enter');
	await listened.press('Enter');
	await listened.press('Enter');
	await listened.press('Enter');
	await expect(listened).toHaveAttribute('aria-pressed', 'false');
	expect(writes(api)).toEqual([mark]);
	answer();
	await expect.poll(() => writes(api)).toEqual([mark, unmark]);
	await expect(listened).toHaveAttribute('aria-pressed', 'false');
	expect(api.listened).toBe(false);
});

test('a mark that is not saved is undone and says so', async ({ page }) => {
	const api = await open(page, '/releases/release-1', { signedIn: true });
	const recover = api.fail(mark);
	const answer = api.hold(mark);
	const listened = button(page, 'Listened');
	await listened.press('Enter');
	await expect(listened).toHaveAttribute('aria-pressed', 'true');
	answer();
	await expect(page.getByRole('alert')).toContainText('Your change was not saved.');
	await expect(listened).toHaveAttribute('aria-pressed', 'false');
	await expect(listened).toBeFocused();
	await expect(button(page, 'To listen')).toBeVisible();
	recover();
	await listened.press('Enter');
	await expect(page.getByRole('alert')).toHaveCount(0);
	await expect.poll(() => api.listened).toBe(true);
	await expect(listened).toHaveAttribute('aria-pressed', 'true');
});

test('a card shows a mark that is still being saved, and its failure', async ({ page }) => {
	const api = await open(page, '/releases', { signedIn: true });
	await card(page, 1).click();
	api.fail(mark);
	const answer = api.hold(mark);
	await button(page, 'Listened').click();
	await expect(button(page, 'Listened')).toHaveAttribute('aria-pressed', 'true');
	await page.goBack();
	const check = page.getByRole('button', { name: 'Listened: details of Release 1' });
	await expect(check).toBeVisible();
	await page.waitForTimeout(200);
	await expect(check).toBeVisible();
	answer();
	await expect(check).toHaveCount(0);
});

test('following changes at once, and only the last press counts', async ({ page }) => {
	const api = await open(page, '/users/bob', { signedIn: true });
	const follow = 'PUT /v1/me/following/user-2';
	const answer = api.hold(follow);
	await button(page, 'Follow').press('Enter');
	await expect(button(page, 'Unfollow')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(button(page, 'Follow')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(button(page, 'Unfollow')).toBeVisible();
	answer();
	await expect(page.getByRole('link', { name: '1 follower', exact: true })).toBeVisible();
	await expect(button(page, 'Unfollow')).toBeVisible();
	expect(writes(api)).toEqual([follow]);
});

test('new music groups never move one that is already shown', async ({ page }) => {
	const api = new Api();
	const albums = api.hold('GET /v1/new-music RELEASE_TYPE_ALBUM');
	const singles = api.hold('GET /v1/new-music RELEASE_TYPE_SINGLE');
	await open(page, '/new-music', { api });
	await expect.poll(() => api.count('GET /v1/new-music RELEASE_TYPE_EP')).toBe(1);
	await page.waitForTimeout(100);
	await expect(page.getByRole('heading', { level: 2, name: 'EPs' })).toHaveCount(0);
	albums();
	await expect(card(page, 1)).toBeVisible();
	await expect(card(page, 2)).toBeVisible();
	const before = await card(page, 2).boundingBox();
	singles();
	await expect(page.getByRole('main').getByText('Loading…')).toHaveCount(0);
	expect(await card(page, 2).boundingBox()).toEqual(before);
});

const isMarkdownCode = (body: string) => body.includes('afterSanitizeAttributes');

test('the Markdown code is loaded only when a review is shown', async ({ page }) => {
	const api = new Api();
	const scripts: Promise<string>[] = [];
	page.on('response', (response) => {
		if (response.url().endsWith('.js')) scripts.push(response.text().catch(() => ''));
	});
	await open(page, '/releases', { api });
	await expect(card(page, 1)).toBeVisible();
	await page.waitForLoadState('networkidle');
	expect((await Promise.all(scripts)).some(isMarkdownCode)).toBe(false);
	api.reviews = [review];
	await card(page, 1).click();
	await expect(page.getByText('Loud and fast')).toBeVisible();
	expect((await Promise.all(scripts)).some(isMarkdownCode)).toBe(true);
});

test('a review can be read when the Markdown code does not arrive', async ({ page }) => {
	const api = new Api();
	api.reviews = [review];
	await page.route('**/*.js', async (route) => {
		const response = await route.fetch();
		if (isMarkdownCode(await response.text())) await route.abort();
		else await route.fulfill({ response });
	});
	await open(page, '/releases/release-1', { api });
	await expect(page.getByText('**Loud** and _fast_')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Read review by Bob' })).toBeVisible();
});
