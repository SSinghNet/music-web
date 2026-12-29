import { expect, test, type Locator, type Page, type Route } from '@playwright/test';

const ann = { id: 'user-1', username: 'ann', display_name: 'Ann', picture_url: '' };
const bob = { id: 'user-2', username: 'bob', display_name: 'Bob', picture_url: '' };
const at = '2026-12-01T10:00:00Z';

const summary = (n: number) => ({
	id: `release-${n}`,
	title: `Release ${n}`,
	artist_credits: [],
	type: 'RELEASE_TYPE_ALBUM',
	disambiguation: '',
	edition_note: '',
	cover_url: ''
});

const review = (user: typeof ann, score: number, text: string) => ({
	id: `review-${user.id}`,
	user,
	release: summary(1),
	score,
	text_markdown: text,
	created_at: at,
	updated_at: at
});

type Review = ReturnType<typeof review>;
type Item = { id: string; release: ReturnType<typeof summary> };
type Body = {
	score?: number;
	text_markdown?: string;
	name?: string;
	description?: string;
	position?: number;
	release_id?: string;
};

class Api {
	calls: string[] = [];
	reviews: Review[] = [review(bob, 60, '**Loud**<img src=x onerror=alert(1)>')];
	listened: string[] = [];
	toListen: string[] = [];
	reviewed: string[] = [];
	lists = [
		{
			id: 'list-1',
			user: ann,
			name: 'Winter',
			description: 'Cold\nmusic',
			item_count: 0,
			cover_urls: []
		}
	];
	items: Item[] = [];
	holding: Record<string, string> = { 'list-1': 'held-1' };
	#created = 1;

	constructor(itemCount = 30) {
		this.items = Array.from({ length: itemCount }, (_, index) => ({
			id: `item-${index + 1}`,
			release: summary(index + 1)
		}));
	}

	answer = async (route: Route) => {
		const request = route.request();
		const url = new URL(request.url());
		this.calls.push(`${request.method()} ${url.pathname}`);
		const body = (request.postDataJSON() ?? {}) as Body;
		const found = this.#find(request.method(), url.pathname, url.searchParams, body);
		if (typeof found === 'object') return route.fulfill({ json: found });
		await route.fulfill({
			status: found,
			json: {
				code: 1,
				message: found === 409 ? 'release is already in the list' : 'not found',
				details: []
			}
		});
	};

	#page<T>(name: string, rows: T[], query: URLSearchParams) {
		const size = Number(query.get('page_size') ?? 25);
		const to = Number(query.get('page') ?? 1) * size;
		const from = to - size;
		return {
			[name]: rows.slice(from, to),
			next_page_token: to < rows.length ? String(to) : '',
			total_size: rows.length
		};
	}

	#find(method: string, path: string, query: URLSearchParams, body: Body): object | number {
		const mine = this.reviews.findIndex(({ user }) => user.id === ann.id);
		const itemIndex = this.items.findIndex(({ id }) => path.endsWith(`/items/${id}`));
		const list = this.lists.find(({ id }) => path.startsWith(`/v1/lists/${id}`));
		switch (`${method} ${path}`) {
			case 'POST /v1/auth/refresh':
				return {
					tokens: {
						access_token: 'token',
						access_token_expires_at: '2099-01-01T00:00:00Z',
						refresh_token: ''
					}
				};
			case 'GET /v1/me':
				return {
					profile: { ...ann, bio: '' },
					admin: false,
					listened_count: new Set([...this.listened, ...this.reviewed]).size
				};
			case 'GET /v1/releases/release-1':
				return {
					release: {
						...summary(1),
						secondary_types: [],
						record_labels: [],
						tags: [],
						links: [],
						media: [],
						other_editions: [],
						new_music: [],
						stats: {
							review_count: this.reviews.length,
							average_score:
								this.reviews.reduce((sum, { score }) => sum + score, 0) / this.reviews.length,
							listen_count: '0',
							listener_count: '0',
							musicbrainz_votes: 0
						},
						musicbrainz: { release_group_id: '', edition_id: '', recording_id: '' }
					}
				};
			case 'GET /v1/releases/release-1/reviews':
				return this.#page('reviews', this.reviews, query);
			case 'GET /v1/reviews/review-user-1':
				return { review: this.reviews.find(({ id }) => id === 'review-user-1') ?? {} };
			case 'GET /v1/reviews/review-user-2':
				return { review: this.reviews.find(({ id }) => id === 'review-user-2') ?? {} };
			case 'GET /v1/me/release-states':
				return {
					states: query.getAll('release_ids').map((id) => {
						const mineToo = this.reviewed.includes(id) ? review(ann, 80, 'Fine') : undefined;
						const written = id === 'release-1' && mine >= 0 ? this.reviews[mine] : mineToo;
						return {
							release_id: id,
							review: written,
							listened_at: this.listened.includes(id) || written ? at : undefined,
							marked: this.listened.includes(id),
							to_listen_at: this.toListen.includes(id) ? at : undefined
						};
					})
				};
			case 'PUT /v1/releases/release-1/review': {
				this.toListen = this.toListen.filter((id) => id !== 'release-1');
				const saved = review(ann, body.score ?? 0, body.text_markdown ?? '');
				if (mine < 0) this.reviews.unshift(saved);
				else this.reviews[mine] = saved;
				return { review: saved };
			}
			case 'DELETE /v1/releases/release-1/review':
				this.reviews.splice(mine, 1);
				return {};
			case 'PUT /v1/releases/release-1/listened':
				this.toListen = this.toListen.filter((id) => id !== 'release-1');
				this.listened.push('release-1');
				return {};
			case 'PUT /v1/releases/release-1/to-listen':
				this.toListen.unshift('release-1');
				return {};
			case 'GET /v1/me/to-listen':
				return this.#page(
					'releases',
					this.toListen.map((id) => ({
						release: summary(Number(id.split('-')[1])),
						saved_at: at
					})),
					query
				);
			case 'GET /v1/me/listened':
				return this.#page(
					'releases',
					[...new Set([...this.listened, ...this.reviewed])].map((id) => ({
						release: summary(Number(id.split('-')[1])),
						marked_at: at,
						reviewed: this.reviewed.includes(id),
						marked: this.listened.includes(id)
					})),
					query
				);
			case 'GET /v1/usernames/ann':
				return {
					profile: {
						...ann,
						bio: 'Hello\nthere',
						review_count: 1234,
						list_count: this.lists.length
					}
				};
			case 'GET /v1/users/user-1/reviews':
				return this.#page('reviews', [review(ann, 91, 'Good')], query);
			case 'GET /v1/users/user-1/lists':
				return this.#page('lists', this.lists, query);
			case 'GET /v1/me/lists':
				return this.#page(
					'lists',
					this.lists.map((entry) => ({ list: entry, item_id: this.holding[entry.id] ?? '' })),
					query
				);
			case 'GET /v1/users/user-1/chart-years':
				return { years: query.get('kind') === 'CHART_KIND_TRACK' ? [2001] : [2020, 1997] };
			case 'GET /v1/users/user-1/charts':
				return this.#page(
					'entries',
					[1, 1, 3].map((rank, index) => ({
						rank,
						release: { ...summary(index + 1), title: `${query.get('year')} no. ${index + 1}` },
						score: 90 - rank
					})),
					query
				);
			case 'POST /v1/lists': {
				const created = {
					id: `list-${++this.#created}`,
					user: ann,
					name: body.name ?? '',
					description: body.description ?? '',
					item_count: 0,
					cover_urls: []
				};
				this.lists.unshift(created);
				return { list: created };
			}
		}
		if (method === 'DELETE' && path.endsWith('/listened')) {
			this.listened = this.listened.filter((id) => !path.includes(`/${id}/`));
			return {};
		}
		if (method === 'DELETE' && path.endsWith('/to-listen')) {
			this.toListen = this.toListen.filter((id) => !path.includes(`/${id}/`));
			return {};
		}
		if (!list) return 404;
		if (method === 'DELETE' && path.endsWith(`/items/${this.holding[list.id]}`)) {
			delete this.holding[list.id];
			return {};
		}
		if (itemIndex >= 0) {
			const [item] = this.items.splice(itemIndex, 1);
			if (method === 'PATCH') this.items.splice((body.position ?? 0) - 1, 0, item);
			return method === 'PATCH' ? { item: { ...item, position: body.position } } : {};
		}
		if (path.endsWith('/items')) {
			if (method === 'GET') {
				const rows = this.items.map((item, index) => ({ ...item, position: index + 1 }));
				return this.#page('items', rows, query);
			}
			if (this.holding[list.id]) return 409;
			this.holding[list.id] = `new-${list.id}`;
			return { item: { id: `new-${list.id}`, position: 1, release: summary(1) } };
		}
		if (method === 'DELETE') this.lists = this.lists.filter((other) => other !== list);
		else Object.assign(list, body);
		return { list };
	}
}

async function open(page: Page, path: string, { signedIn = true, api = new Api() } = {}) {
	await page.route('**/v1/**', api.answer);
	if (signedIn) {
		await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
	}
	await page.goto(path);
	return api;
}

const titles = (page: Page) =>
	page.getByRole('list', { name: 'Releases' }).getByRole('link', { name: /^Release/ });
const listPicker = (page: Page) => page.getByRole('combobox', { name: 'List', exact: true });

const listened = (page: Page) => page.getByRole('button', { name: 'Listened', exact: true });
const toListen = (page: Page) => page.getByRole('button', { name: 'To listen', exact: true });
const write = (page: Page) => page.getByRole('button', { name: 'Write a review' });
const rewrite = (page: Page) => page.getByRole('button', { name: 'Edit your review' });

async function expectHint(page: Page, button: Locator, hint: string) {
	await button.blur();
	await page.mouse.move(0, 0);
	await button.hover();
	await expect(page.locator('.tooltip')).toHaveText(hint);
}

async function expectLists(page: Page, names: string[]) {
	await listPicker(page).press('ArrowDown');
	await expect(page.getByRole('option')).toHaveText(names);
	await page.keyboard.press('Escape');
	await expect(page.getByRole('option')).toHaveCount(0);
}

const position = (page: Page, n: number) =>
	page
		.getByRole('listitem')
		.filter({ has: page.getByRole('link', { name: `Release ${n}`, exact: true }) })
		.locator('.place');

test('visitors read reviews without anything personal being asked for', async ({ page }) => {
	const api = await open(page, '/releases/release-1', { signedIn: false });
	const reviews = page.getByRole('list', { name: 'Reviews' });
	await expect(reviews.getByText('60', { exact: false })).toBeVisible();
	await expect(reviews.getByText('Loud')).toBeVisible();
	await expect(page.getByRole('region', { name: 'Reviews' }).locator('.scores')).toHaveText(
		/Average\s*60/
	);
	await expect(reviews.getByRole('link', { name: 'Bob', exact: true })).toHaveAttribute(
		'href',
		'/users/bob'
	);
	await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toHaveAttribute(
		'href',
		'/sign-in?next=%2Freleases%2Frelease-1'
	);
	await reviews.getByRole('link', { name: 'Read review by Bob' }).click();
	await expect(page).toHaveURL('/reviews/review-user-2');
	await expect(page.getByText('Loud')).toBeVisible();
	await expect(page.locator('[onerror]')).toHaveCount(0);
	expect(api.calls.filter((call) => /\/v1\/(me|auth)/.test(call))).toEqual([]);
});

test('your state appears when the session starts after the release', async ({ page }) => {
	const api = new Api();
	let start = () => {};
	const started = new Promise<void>((resolve) => (start = resolve));
	await page.route('**/v1/**', api.answer);
	await page.route('**/v1/me', async (route) => {
		await started;
		await api.answer(route);
	});
	await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
	await page.goto('/releases/release-1');
	await expect(page.getByRole('list', { name: 'Reviews' })).toBeVisible();
	await expect.poll(() => api.calls).toContain('GET /v1/me/release-states');
	await expect(write(page)).toHaveCount(0);
	start();
	await expect(write(page)).toBeVisible();
});

test('a review can be written, edited and deleted', async ({ page }) => {
	await open(page, '/releases/release-1');
	const form = page.getByRole('form', { name: 'Your review' });
	const score = form.getByLabel('Score, 0 to 100');
	const reviews = page.getByRole('list', { name: 'Reviews' }).getByRole('article');
	await expect(reviews).toHaveCount(1);
	await expect(page.getByRole('group', { name: 'Your activity' }).getByRole('button')).toHaveCount(
		3
	);

	await listened(page).press('Enter');
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'true');
	await expect(listened(page)).toBeFocused();
	await expectHint(page, listened(page), 'Listened, marked December 1, 2026');
	await listened(page).press('Enter');
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'false');

	await write(page).press('Enter');
	await form.getByRole('button', { name: 'Save review' }).click();
	expect(await score.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
	await score.fill('101');
	expect(await score.evaluate((input: HTMLInputElement) => input.validity.rangeOverflow)).toBe(
		true
	);
	await page.keyboard.press('Escape');
	await expect(form).toBeHidden();
	await expect(write(page)).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(score).toHaveValue('101');

	await score.fill('0');
	await score.press('Enter');
	await expect(form).toBeHidden();
	await expect(rewrite(page)).toBeFocused();
	await expect(page.getByText('Review saved.')).toBeVisible();
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'true');
	await expect(listened(page)).toHaveAttribute('aria-disabled', 'true');
	await expectHint(page, listened(page), 'Listened, because you reviewed it');
	await expect(reviews).toHaveCount(2);

	await rewrite(page).click();
	await score.fill('80');
	await form.getByLabel('Review (optional)').fill('Better now');
	await form.getByRole('button', { name: 'Save review' }).click();
	await expect(reviews.first()).toContainText('Score 80');
	await expect(reviews.first().getByRole('link', { name: 'Read review by Ann' })).toBeVisible();

	await rewrite(page).click();
	await page.getByRole('button', { name: 'Delete review' }).press('Enter');
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete review' }).press('Enter');
	await expect(form).toBeHidden();
	await expect(reviews).toHaveCount(1);
	await expect(page.getByText('Review deleted.')).toBeVisible();
	await expect(write(page)).toBeFocused();
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'false');
	await write(page).click();
	await expect(score).toHaveValue('');
});

test('your own review is edited and deleted on its page', async ({ page }) => {
	const api = new Api();
	api.reviews.unshift(review(ann, 70, 'First'));
	await open(page, '/reviews/review-user-1', { api });
	const main = page.getByRole('main');
	const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
	await expect(trail.getByRole('listitem')).toHaveCount(3);
	await expect(trail.locator('[aria-current=page]')).toHaveText('Review by Ann');
	await expect(main.getByRole('article')).toContainText('First');

	await rewrite(page).press('Enter');
	const form = page.getByRole('form', { name: 'Your review' });
	await form.getByLabel('Score, 0 to 100').fill('75');
	await form.getByLabel('Review (optional)').fill('Second');
	await form.getByRole('button', { name: 'Save review' }).click();
	await expect(form).toBeHidden();
	await expect(main.getByRole('article')).toContainText('Second');
	await expect(main.getByRole('article')).toContainText('Score 75');
	await expect(page.getByText('Review saved.')).toBeVisible();
	await expect(rewrite(page)).toBeFocused();

	await rewrite(page).click();
	await page.getByRole('button', { name: 'Delete review' }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete review' }).click();
	await expect(page).toHaveURL('/releases/release-1');
	await expect(page.getByRole('list', { name: 'Reviews' }).getByRole('article')).toHaveCount(1);
});

test('a review is written with the formatting buttons and previewed', async ({ page }) => {
	const api = await open(page, '/releases/release-1');
	await write(page).click();
	const dialog = page.getByRole('dialog', { name: 'Your review' });
	const text = dialog.getByLabel('Review (optional)');
	await dialog.getByLabel('Score, 0 to 100').fill('70');
	await text.fill('Loud');
	await text.selectText();
	await dialog.getByRole('button', { name: 'Bold' }).click();
	await expect(text).toHaveValue('**Loud**');
	await expect(text).toBeFocused();
	await page.keyboard.press('ControlOrMeta+z');
	await expect(text).toHaveValue('Loud');
	await text.selectText();
	await page.keyboard.press('ControlOrMeta+i');
	await expect(text).toHaveValue('_Loud_');
	await text.fill('- one');
	await page.keyboard.press('Enter');
	await page.keyboard.type('two');
	await expect(text).toHaveValue('- one\n- two');
	await dialog.getByRole('button', { name: 'Preview' }).press('Enter');
	const preview = dialog.getByRole('region', { name: 'Preview' });
	await expect(preview.getByRole('listitem')).toHaveText(['one', 'two']);
	await expect(text).toBeHidden();
	await dialog.getByRole('button', { name: 'Preview' }).press('Enter');
	await expect(text).toHaveValue('- one\n- two');
	await dialog.getByRole('button', { name: 'Save review' }).click();
	await expect(dialog).toBeHidden();
	expect(api.reviews[0].text_markdown).toBe('- one\n- two');
});

test('the mark is removed from a reviewed release, which stays listened', async ({ page }) => {
	await open(page, '/releases/release-1');
	const form = page.getByRole('form', { name: 'Your review' });
	await listened(page).click();
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'true');
	await write(page).click();
	await form.getByLabel('Score, 0 to 100').fill('70');
	await form.getByRole('button', { name: 'Save review' }).click();
	await expect(form).toBeHidden();
	await expectHint(
		page,
		listened(page),
		'Reviewed, and marked as listened. Press to remove the mark'
	);

	await listened(page).press('Enter');
	await expect(listened(page)).toHaveAttribute('aria-disabled', 'true');
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'true');
	await expect(listened(page)).toBeFocused();

	await rewrite(page).click();
	await page.getByRole('button', { name: 'Delete review' }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete review' }).click();
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'false');
});

test('a release is added to and removed from your lists', async ({ page }) => {
	const api = new Api();
	api.lists.push({
		id: 'list-9',
		user: ann,
		name: 'Summer',
		description: '',
		item_count: 0,
		cover_urls: []
	});
	await open(page, '/releases/release-1', { api });
	const holding = page.getByRole('list', { name: 'Your lists with this release' });
	const form = page.getByRole('form', { name: 'Add to a list' });
	await expect(holding.getByRole('link')).toHaveText(['Winter']);
	const add = page.getByRole('button', { name: 'Add to a list' });
	await add.click();
	await expectLists(page, ['New list', 'Summer']);

	await form.getByLabel('Name').fill('Spring');
	await form.getByRole('button', { name: 'Add' }).click();
	await expect(form).toBeHidden();
	await expect(add).toBeFocused();
	await expect(page.getByText('Added to Spring.')).toBeVisible();
	await expect(holding.getByRole('link')).toHaveText(['Spring', 'Winter']);
	await add.click();
	await expectLists(page, ['New list', 'Summer']);
	await form.getByLabel('Name').press('Escape');
	await expect(form).toBeHidden();

	await page.getByRole('button', { name: 'Remove from Spring' }).press('Enter');
	await expect(page.getByText('Removed from Spring.')).toBeVisible();
	await expect(holding.getByRole('link')).toHaveText(['Winter']);
	await expect(page.getByRole('button', { name: 'Remove from Winter' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(holding).toBeHidden();
	await expect(page.getByRole('region', { name: 'Your lists' })).toBeFocused();
	await add.click();
	await expectLists(page, ['New list', 'Spring', 'Winter', 'Summer']);
	expect(api.holding).toEqual({});
});

test('a list that gained the release elsewhere is explained and moved over', async ({ page }) => {
	const api = new Api();
	api.holding = {};
	await open(page, '/releases/release-1', { api });
	const form = page.getByRole('form', { name: 'Add to a list' });
	await page.getByRole('button', { name: 'Add to a list' }).click();
	await listPicker(page).fill('nothing');
	await expect(form.getByText('Nothing found.')).toBeVisible();
	await listPicker(page).fill('wint');
	await expect(page.getByRole('option')).toHaveText(['Winter']);
	await page.keyboard.press('Enter');
	await expect(listPicker(page)).toHaveValue('Winter');
	await expect(form.getByLabel('Name')).toBeHidden();
	await listPicker(page).fill('not a list');
	await page.keyboard.press('Tab');
	await expect(listPicker(page)).toHaveValue('Winter');
	api.holding = { 'list-1': 'held-1' };
	await form.getByRole('button', { name: 'Add' }).click();
	await expect(form.getByRole('alert')).toHaveText('Release is already in the list.');
	await expectLists(page, ['New list']);
	await page.getByRole('button', { name: 'Close' }).click();
	await expect(page.getByRole('button', { name: 'Remove from Winter' })).toBeVisible();
});

test('a new list is not created twice when adding to it fails', async ({ page }) => {
	const api = await open(page, '/releases/release-1');
	let failing = true;
	await page.route('**/v1/lists/list-2/items', (route) =>
		failing ? route.fulfill({ status: 503, body: 'busy' }) : api.answer(route)
	);
	const form = page.getByRole('form', { name: 'Add to a list' });
	await page.getByRole('button', { name: 'Add to a list' }).click();
	await form.getByLabel('Name').fill('Spring');
	await form.getByRole('button', { name: 'Add' }).click();
	await expect(form.getByRole('alert')).toBeVisible();
	await expect(listPicker(page)).toHaveValue('Spring');
	failing = false;
	await form.getByRole('button', { name: 'Add' }).click();
	await expect(page.getByText('Added to Spring.')).toBeVisible();
	expect(api.calls.filter((call) => call === 'POST /v1/lists')).toHaveLength(1);
});

test('list items move and leave, also across loaded pages', async ({ page }) => {
	await open(page, '/lists/list-1');
	await expect(titles(page)).toHaveCount(25);

	const down = page.getByRole('button', { name: 'Move Release 1 down' });
	await down.press('Enter');
	await expect(position(page, 1)).toHaveText('Position 2');
	await expect(down).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(position(page, 1)).toHaveText('Position 3');
	await expect(down).toBeFocused();

	const up = page.getByRole('button', { name: 'Move Release 1 up' });
	await up.press('Enter');
	await expect(position(page, 1)).toHaveText('Position 2');
	await up.press('Enter');
	await expect(position(page, 1)).toHaveText('Position 1');
	await expect(down).toBeFocused();

	await page.getByRole('button', { name: 'Remove Release 2', exact: true }).press('Enter');
	await expect(page.getByText('Removed Release 2.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Remove Release 3', exact: true })).toBeFocused();
	await expect(titles(page)).toHaveCount(25);
	await expect(page.getByText('Showing 1 to 25 of 29')).toBeVisible();

	const choose = page.getByRole('button', { name: 'Move Release 1 to a position' });
	await choose.press('Enter');
	const far = page.getByRole('dialog', { name: 'Move Release 1' }).getByLabel('Position, 1 to 29');
	await far.press('Escape');
	await expect(choose).toBeFocused();
	await choose.press('Enter');
	await expect(far).toHaveValue('1');
	await far.fill('28');
	await far.press('Enter');
	await expect(page.getByText('Moved Release 1 to position 28.')).toBeVisible();
	await expect(page.getByRole('region', { name: 'Releases in this list' })).toBeFocused();

	await page.getByRole('button', { name: 'Next page' }).click();
	await expect(titles(page)).toHaveText([28, 29, 1, 30].map((n) => `Release ${n}`));
});

test('listened releases go straight to the last page and to a page number', async ({ page }) => {
	const api = new Api();
	for (let number = 1; number <= 60; number++) api.listened.push(`release-${number}`);
	await open(page, '/listened', { api });
	const releases = page.getByRole('list', { name: 'Listened releases' }).getByRole('article');
	const number = page.getByLabel('Page, 1 to 3');
	await expect(releases).toHaveCount(25);
	await expect(page.getByText(/^Showing/)).toHaveCount(0);
	await expect(number).toHaveAttribute('enterkeyhint', 'go');
	await page.getByRole('button', { name: 'Last page' }).click();
	await expect(number).toHaveValue('3');
	await expect(releases).toHaveCount(10);
	await number.fill('2');
	await number.press('Enter');
	await expect(releases).toHaveCount(25);
	await expect(number).toHaveValue('2');
});

test('a long list keeps its place and the focus far down', async ({ page }) => {
	const api = new Api(130);
	await open(page, '/lists/list-1', { api });
	for (const number of [2, 3, 4, 5]) {
		await page.getByRole('button', { name: 'Next page' }).press('Enter');
		await expect(page.getByLabel('Page, 1 to 6')).toHaveValue(String(number));
	}
	const up = page.getByRole('button', { name: 'Move Release 110 up' });
	await up.press('Enter');
	await expect(position(page, 110)).toHaveText('Position 109');
	await expect(up).toBeFocused();
	await expect(up).toBeInViewport();
	await expect(titles(page)).toHaveCount(25);

	await page.getByRole('button', { name: 'Remove Release 125', exact: true }).press('Enter');
	await expect(page.getByText('Showing 101 to 125 of 129')).toBeVisible();
	await expect(titles(page).last()).toHaveText('Release 126');
	await expect(page.getByRole('button', { name: 'Remove Release 124', exact: true })).toBeFocused();

	await page.getByRole('button', { name: 'Next page' }).press('Enter');
	await expect(titles(page)).toHaveText(api.items.slice(125).map(({ release }) => release.title));
});

test('a question that is cancelled gives the focus back', async ({ page }) => {
	await open(page, '/lists/list-1');
	const edit = page.getByRole('button', { name: 'Edit list' });
	await edit.press('Enter');
	const remove = page.getByRole('button', { name: 'Delete list' });
	await remove.press('Enter');
	await expect(page.getByRole('alertdialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('alertdialog')).toBeHidden();
	await expect(remove).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(edit).toBeFocused();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Winter');
});

test('the owner edits and deletes a list', async ({ page }) => {
	await open(page, '/lists/list-1');
	const form = page.getByRole('form', { name: 'Edit list' });
	const edit = page.getByRole('button', { name: 'Edit list' });
	await edit.click();
	await form.getByLabel('Name').fill('Autumn');
	await form.getByRole('button', { name: 'Save list' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Autumn');
	await expect(form).toBeHidden();
	await expect(page.getByText('List saved.')).toBeVisible();
	await expect(edit).toBeFocused();
	await edit.click();
	await page.getByRole('button', { name: 'Delete list' }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete list' }).click();
	await expect(page).toHaveURL('/users/ann/lists');
	await expect(page.getByText('No lists yet.')).toBeVisible();
});

test('visitors only read a list', async ({ page }) => {
	const api = await open(page, '/lists/list-1', { signedIn: false });
	await expect(titles(page)).toHaveCount(25);
	await expect(
		page.getByRole('main').getByRole('button', { name: /^(Move|Remove|Edit)/ })
	).toHaveCount(0);
	expect(api.calls.filter((call) => call.includes('/v1/me'))).toEqual([]);
});

test('a profile shows reviews, lists and charts', async ({ page }) => {
	const api = new Api();
	api.reviews = [review(ann, 91, 'Good')];
	await open(page, '/users/ann', { api });
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ann');
	const card = page.getByRole('list', { name: 'Reviews' }).getByRole('article');
	await expect(card.getByRole('definition').first()).toHaveText('91');
	await expect(card.getByText('You', { exact: true })).toBeVisible();
	await expect(card.getByText('Good')).toHaveCount(0);
	await card.getByRole('button', { name: 'Reviewed: details of Release 1' }).press('Enter');
	const details = page.getByRole('dialog', { name: 'Release 1' });
	await expect(details.getByText('Average score')).toHaveCount(0);
	await details.getByRole('button', { name: /your review$|a review$/ }).click();
	const editor = page.getByRole('dialog', { name: 'Your review' });
	await expect(editor.getByLabel('Score, 0 to 100')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(editor).toHaveCount(0);
	await expect(details).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(details).toHaveCount(0);
	await expect(card.getByRole('button', { name: /^Reviewed/ })).toBeFocused();

	const sections = page.getByRole('navigation', { name: 'Profile' });
	await expect(sections.getByRole('link')).toHaveText([
		'Reviews (1,234)',
		'Lists (1)',
		'Charts',
		'Statistics'
	]);
	await sections.getByRole('link', { name: 'Lists' }).click();
	const form = page.getByRole('form', { name: 'New list' });
	const create = page.getByRole('button', { name: 'New list' });
	await create.press('Enter');
	await form.getByLabel('Name').fill('Spring');
	await form.getByRole('button', { name: 'Create list' }).click();
	await expect(form).toBeHidden();
	await expect(page.getByText('List created.')).toBeVisible();
	await expect(create).toBeFocused();
	await expect(page.getByRole('link', { name: 'Spring' })).toBeVisible();
	await create.click();
	await expect(form.getByLabel('Name')).toHaveValue('');
	await page.keyboard.press('Escape');
	await expect(sections.getByRole('link', { name: 'Lists (2)' })).toBeVisible();

	await sections.getByRole('link', { name: 'Charts' }).click();
	const ranks = page.getByRole('list', { name: 'Chart' }).locator('.place');
	await expect(ranks).toHaveText(['Rank 1', 'Rank 1', 'Rank 3']);
	await expect(page.getByLabel('Year', { exact: true })).toHaveText('2020');
	await page.getByLabel('Year', { exact: true }).click();
	await page.getByRole('option', { name: '1997' }).click();
	await expect(page).toHaveURL('/users/ann/charts?kind=album&year=1997');
	await expect(page.getByRole('link', { name: '1997 no. 1' })).toBeVisible();
	await page.getByRole('link', { name: 'Tracks' }).click();
	await expect(page).toHaveURL('/users/ann/charts?kind=track');
	await expect(page.getByRole('link', { name: '2001 no. 1' })).toBeVisible();
	await page.goBack();
	await expect(page.getByLabel('Year', { exact: true })).toHaveText('1997');
});

test('visitors cannot create lists, and unknown users are not found', async ({ page }) => {
	await open(page, '/users/ann/lists', { signedIn: false });
	await expect(page.getByRole('link', { name: 'Winter' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'New list' })).toHaveCount(0);
	await page.goto('/users/nobody');
	await expect(page.getByRole('alert')).toHaveText('Not found.');
});

test('listened releases can be unmarked with the keyboard', async ({ page }) => {
	const api = new Api();
	api.listened = ['release-3', 'release-1', 'release-2'];
	api.reviewed = ['release-1', 'release-4'];
	await open(page, '/listened', { api });
	const listed = page.getByRole('list', { name: 'Listened releases' }).getByRole('link');
	const row = (n: number) =>
		page.getByRole('listitem').filter({ has: page.getByRole('link', { name: `Release ${n}` }) });
	await expect(listed).toHaveText(['Release 3', 'Release 1', 'Release 2', 'Release 4']);
	await expect(page.getByText('You have listened to 4 releases')).toBeVisible();
	await expect(row(4).getByRole('definition')).toHaveText('80');
	await expect(row(3).getByRole('definition')).toHaveCount(0);
	const details = page.getByRole('dialog');
	const unmark = async (reviewed = false) => {
		const button = details.getByRole('button', { name: 'Listened', exact: true });
		await button.press('Enter');
		await expect(button).toHaveAttribute(
			reviewed ? 'aria-disabled' : 'aria-pressed',
			String(reviewed)
		);
		await expect(button).not.toHaveClass(/busy/);
		await page.keyboard.press('Escape');
	};

	await page.getByRole('button', { name: 'Listened: details of Release 3' }).press('Enter');
	await expect(details.getByText('December 1, 2026')).toBeVisible();
	await unmark();
	await expect(listed).toHaveText(['Release 1', 'Release 2', 'Release 4']);
	await expect(page.getByText('Release 3 is no longer listened.')).toBeVisible();
	await expect(page.getByText('You have listened to 3 releases')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Reviewed: details of Release 1' })).toBeFocused();

	await page.keyboard.press('Enter');
	await expect(details.getByText('Fine')).toBeVisible();
	await unmark(true);
	await expect(listed).toHaveText(['Release 2', 'Release 1', 'Release 4']);
	await expect(page.getByText('You have listened to 3 releases')).toBeVisible();

	api.reviewed = [];
	await page.getByRole('button', { name: 'Listened: details of Release 2' }).press('Enter');
	await unmark();
	await expect(listed).toHaveCount(0);
	await expect(page.getByRole('region', { name: 'Listened releases' })).toBeFocused();
});

test('listened asks visitors to sign in', async ({ page }) => {
	const api = await open(page, '/listened', { signedIn: false });
	await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toBeVisible();
	expect(api.calls).toEqual([]);
});

test('a release is saved to listen to, and leaves the list when it is heard', async ({ page }) => {
	await open(page, '/releases/release-1');
	await toListen(page).press('Enter');
	await expect(toListen(page)).toHaveAttribute('aria-pressed', 'true');
	await expect(toListen(page)).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(toListen(page)).toHaveAttribute('aria-pressed', 'false');

	await toListen(page).click();
	await expect(toListen(page)).toHaveAttribute('aria-pressed', 'true');
	await listened(page).click();
	await expect(listened(page)).toHaveAttribute('aria-pressed', 'true');
	await expect(toListen(page)).toBeHidden();

	await listened(page).click();
	await toListen(page).click();
	await expect(toListen(page)).toHaveAttribute('aria-pressed', 'true');
	await write(page).click();
	const form = page.getByRole('form', { name: 'Your review' });
	await form.getByLabel('Score, 0 to 100').fill('70');
	await form.getByRole('button', { name: 'Save review' }).click();
	await expect(listened(page)).toHaveAttribute('aria-disabled', 'true');
	await expect(toListen(page)).toBeHidden();
});

test('releases to listen to are listed and removed with the keyboard', async ({ page }) => {
	const api = new Api();
	api.toListen = ['release-3', 'release-1'];
	await open(page, '/to-listen', { api });
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('To listen');
	const listed = page.getByRole('list', { name: 'Releases to listen to' }).getByRole('link');
	await expect(listed).toHaveText(['Release 3', 'Release 1']);
	await page.getByRole('button', { name: 'Remove Release 3 from your listen list' }).press('Enter');
	await expect(listed).toHaveText(['Release 1']);
	await expect(page.getByText('Release 3 is no longer on your listen list.')).toBeVisible();
	await expect(
		page.getByRole('button', { name: 'Remove Release 1 from your listen list' })
	).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByText('Nothing to listen to yet.')).toBeVisible();
	await expect(page.getByRole('region', { name: 'Releases to listen to' })).toBeFocused();
});

test('to listen asks visitors to sign in', async ({ page }) => {
	const api = await open(page, '/to-listen', { signedIn: false });
	await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toBeVisible();
	expect(api.calls).toEqual([]);
});

test('an unsaved review survives a session that ends', async ({ page }) => {
	const api = new Api();
	let ended = false;
	await page.route('**/v1/**', async (route) => {
		const { pathname } = new URL(route.request().url());
		if (pathname === '/v1/auth/login') {
			ended = false;
			return route.fulfill({
				json: {
					tokens: {
						access_token: 'token',
						access_token_expires_at: '2099-01-01T00:00:00Z',
						refresh_token: ''
					}
				}
			});
		}
		const refused = ended && (pathname.startsWith('/v1/auth') || pathname.endsWith('/review'));
		await (refused ? route.fulfill({ status: 401, json: {} }) : api.answer(route));
	});
	await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
	await page.goto('/releases/release-1');
	const form = page.getByRole('form', { name: 'Your review' });
	const text = form.getByLabel('Review (optional)');
	await write(page).click();
	await form.getByLabel('Score, 0 to 100').fill('70');
	await text.fill('A long text');
	ended = true;
	await form.getByRole('button', { name: 'Save review' }).click();
	await expect(form).toBeHidden();
	await page.getByRole('main').getByRole('link', { name: 'Sign in' }).click();
	await page.getByLabel('Username').fill('ann');
	await page.getByLabel('Password').fill('secret');
	await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click();
	await write(page).click();
	await expect(text).toHaveValue('A long text');
	await expect(form.getByLabel('Score, 0 to 100')).toHaveValue('70');
	await form.getByRole('button', { name: 'Save review' }).click();
	await expect(
		page.getByRole('group', { name: 'Your activity' }).getByText('Review saved.')
	).toBeVisible();
	await page.getByRole('link', { name: 'Tags' }).click();
	await expect(page).toHaveURL('/tags');
	await page.goBack();
	await rewrite(page).click();
	await expect(text).toHaveValue('A long text');
});

test('text typed while a review is being saved stays', async ({ page }) => {
	const api = await open(page, '/releases/release-1');
	let save = () => {};
	const saved = new Promise<void>((resolve) => (save = resolve));
	await page.route('**/v1/releases/release-1/review', async (route) => {
		await saved;
		await api.answer(route);
	});
	const form = page.getByRole('form', { name: 'Your review' });
	const text = form.getByLabel('Review (optional)');
	const button = form.getByRole('button', { name: 'Save review' });
	await write(page).click();
	await form.getByLabel('Score, 0 to 100').fill('70');
	await text.fill('First');
	await button.press('Enter');
	await expect(button).toBeDisabled();
	await expect(button).toBeFocused();
	await text.fill('First and second');
	save();
	await expect(form.getByText('Review saved.')).toBeVisible();
	await expect(text).toHaveValue('First and second');
	expect(api.reviews[0].text_markdown).toBe('First');
});
