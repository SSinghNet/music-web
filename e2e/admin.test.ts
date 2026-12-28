import { expect, test, type Page, type Route } from '@playwright/test';

const admin = { id: 'user-1', username: 'root', display_name: 'Root', bio: '', picture_url: '' };
const ann = { id: 'user-2', username: 'ann', display_name: 'Ann', bio: '', picture_url: '' };
const at = '2026-12-01T10:00:00Z';
const group = '11111111-1111-4111-8111-111111111111';
const edition = '22222222-2222-4222-8222-222222222222';

const tokens = {
	access_token: 'access',
	access_token_expires_at: new Date(Date.now() + 3_600_000).toISOString(),
	refresh_token: ''
};

const release = {
	id: 'release-1',
	title: 'Winter',
	artist_credits: [{ artist_id: 'artist-1', name: 'Ann', join_phrase: '' }],
	type: 'RELEASE_TYPE_ALBUM',
	secondary_types: ['Live'],
	release_date: { year: 2026, month: 12, day: 0 },
	disambiguation: '',
	edition_note: '',
	cover_url: '',
	tags: [{ id: 'tag-1', name: 'rock', source: 'TAG_SOURCE_MUSICBRAINZ' }],
	links: [],
	media: [],
	other_editions: [],
	musicbrainz: { release_group_id: group, edition_id: '', recording_id: '' }
};

const candidate = {
	musicbrainz: { release_group_id: group, edition_id: edition, recording_id: '' },
	title: 'Winter (deluxe)',
	artist_credits: [{ artist_id: '', name: 'Ann', join_phrase: '' }],
	type: 'RELEASE_TYPE_ALBUM',
	cover_url: '',
	confidence: 0.9,
	edition_note: 'deluxe'
};

const pending = {
	id: 'pending-1',
	kind: 'PENDING_KIND_UNMATCHED_RELEASE',
	status: 'PENDING_STATUS_ESCALATED',
	source: 'nme',
	link: 'https://example.com/winter',
	original: {
		title: 'Winter LP',
		artists: ['Ann'],
		type: 'RELEASE_TYPE_ALBUM',
		review_markdown: '',
		tags: []
	},
	release_id: '',
	retry_count: 3,
	created_at: at
};

const detail = (item: object) => ({
	item,
	attempts: [{ attempted_at: at, error: 'no match found' }],
	candidates: [],
	candidates_unavailable: false
});

type Answer = object | ((route: Route) => object | Promise<object>);

const refuse = (status: number, code: number, message = '', details: object[] = []) => ({
	failed: { status, json: { code, message, details } }
});

async function open(page: Page, path: string, answers: Record<string, Answer>, isAdmin = true) {
	const calls: { call: string; query: string; body: unknown }[] = [];
	const all: typeof answers = {
		'POST /v1/auth/refresh': { tokens },
		'GET /v1/me': { profile: admin, admin: isAdmin },
		...answers
	};
	await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
	await page.route('**/v1/**', async (route) => {
		const request = route.request();
		const url = new URL(request.url());
		const call = `${request.method()} ${url.pathname}`;
		calls.push({ call, query: url.search, body: request.postDataJSON() });
		const answer = all[call] ?? refuse(404, 5);
		const found = typeof answer === 'function' ? await answer(route) : answer;
		if ('failed' in found) await route.fulfill(found.failed as { status: number; json: object });
		else await route.fulfill({ json: found });
	});
	await page.goto(path);
	return {
		calls,
		bodies: (call: string) => calls.filter((made) => made.call === call).map((made) => made.body)
	};
}

const answerQuestion = (page: Page, button: string) =>
	page.getByRole('alertdialog').getByRole('button', { name: button, exact: true }).click();
const unfold = (page: Page, title: string) =>
	page.getByRole('button', { name: title, exact: true }).click();
const main = (page: Page) => page.getByRole('main');
const alert = (page: Page) => main(page).getByRole('alert');

for (const path of [
	'/admin',
	'/admin/pending',
	'/admin/pending/pending-1',
	'/admin/metadata?q=x',
	'/admin/releases/release-1',
	'/admin/tags',
	'/admin/tags/tag-1',
	'/admin/users'
]) {
	test(`${path} asks for nothing when the user is not the admin`, async ({ page }) => {
		const { calls } = await open(page, path, {}, false);
		await expect(page.getByText('This page is only for the admin.')).toBeVisible();
		expect(calls.map(({ call }) => call)).toEqual(['POST /v1/auth/refresh', 'GET /v1/me']);
	});
}

test('the overview shows counts without Kafka, and scrape jobs with errors', async ({ page }) => {
	await open(page, '/admin', {
		'GET /v1/admin/ingest': {
			lag: [],
			lag_unavailable: true,
			sources: [{ source: 'nme', releases: '1200' }],
			retrying_count: 2,
			escalated_count: 5
		},
		'GET /v1/admin/scrape-jobs': {
			jobs: [
				{
					id: 'job-1',
					status: 'SCRAPE_JOB_STATUS_FAILED',
					pages: 2,
					published: '7',
					errors: '1',
					error: 'some sites failed',
					sources: [{ source: 'npr', published: '7', failed_fetches: '3', error: 'blocked' }],
					started_at: at
				}
			],
			next_page_token: '',
			total_size: 1
		}
	});
	await expect(alert(page)).toHaveText('Kafka could not be asked. Refresh to try again.');
	await expect(page.getByText('1,200')).toBeVisible();
	await expect(page.getByRole('row', { name: 'npr 7 3 blocked' })).toBeVisible();
	await expect(page.getByRole('link', { name: '5', exact: true })).toHaveAttribute(
		'href',
		'/admin/pending?status=escalated'
	);
});

test('pending filters stay in the address and go to the API', async ({ page }) => {
	const { calls } = await open(page, '/admin/pending', {
		'GET /v1/admin/pending/filters': { sources: ['nme', 'npr'] },
		'GET /v1/admin/pending': { items: [pending], next_page_token: '', total_size: 1 }
	});
	const form = page.getByRole('form', { name: 'Filter pending items' });
	await form.getByLabel('Unmatched release').check();
	await form.getByLabel('Escalated').check();
	await form.getByLabel('nme').check();
	await form.getByLabel('Created from').fill('2026-12-01');
	await form.getByRole('button', { name: 'Apply' }).click();
	await expect(page).toHaveURL(
		'/admin/pending?kind=unmatched&status=escalated&source=nme&from=2026-12-01&to='
	);
	await expect(form.getByLabel('Escalated')).toBeChecked();
	const last = calls.filter(({ call }) => call === 'GET /v1/admin/pending').at(-1);
	const sent = new URLSearchParams(last?.query);
	expect(sent.getAll('kinds')).toEqual(['PENDING_KIND_UNMATCHED_RELEASE']);
	expect(sent.getAll('statuses')).toEqual(['PENDING_STATUS_ESCALATED']);
	expect(sent.getAll('sources')).toEqual(['nme']);
	expect(sent.get('created_from.year')).toBe('2026');
	expect(sent.has('created_to.year')).toBe(false);
});

test('items are dismissed after a question, and retried by source', async ({ page }) => {
	const second = { ...pending, id: 'pending-2', original: { ...pending.original, title: 'Other' } };
	let items = [pending, second];
	const { bodies } = await open(page, '/admin/pending', {
		'GET /v1/admin/pending/filters': { sources: ['nme'] },
		'GET /v1/admin/pending': () => ({ items, next_page_token: '', total_size: items.length }),
		'POST /v1/admin/pending/retry': { retried_count: 4 },
		'POST /v1/admin/pending/pending-1/dismiss': () => {
			items = [second];
			return {};
		}
	});
	const dismiss = page.getByRole('button', { name: 'Dismiss Winter LP' });
	await dismiss.click();
	await answerQuestion(page, 'Cancel');
	await expect(page.getByRole('alertdialog')).toBeHidden();
	await expect(dismiss).toBeFocused();
	expect(bodies('POST /v1/admin/pending/pending-1/dismiss')).toEqual([]);
	const retry = page.getByRole('form', { name: 'Retry escalated releases' });
	await retry.getByLabel('nme').check();
	await retry.getByRole('button', { name: 'Retry all from the chosen sources' }).click();
	await expect(page.getByText('Releases to be tried again: 4')).toBeVisible();
	expect(bodies('POST /v1/admin/pending/retry')).toEqual([{ sources: ['nme'] }]);
	await dismiss.click();
	await expect(page.getByRole('alertdialog')).toHaveAccessibleName(
		'Dismiss Winter LP? This cannot be undone.'
	);
	await answerQuestion(page, 'Dismiss');
	await expect(dismiss).toBeHidden();
	await expect(page.getByRole('button', { name: 'Retry Other' })).toBeFocused();
});

test('an old album is resolved with a candidate and a score', async ({ page }) => {
	const review = '<img src=x onerror=alert(1)>\n[link](javascript:alert(1))';
	const album = {
		...pending,
		source: '',
		link: '',
		original: { ...pending.original, review_markdown: review, tags: ['cold'] }
	};
	let busy = true;
	const { bodies } = await open(page, '/admin/pending/pending-1', {
		'GET /v1/admin/pending/pending-1': detail(album),
		'GET /v1/admin/pending/pending-1/candidates': { candidates: [candidate] },
		'POST /v1/admin/pending/pending-1/resolve': () => {
			if (busy) {
				busy = false;
				return refuse(503, 14, 'busy');
			}
			return { release };
		}
	});
	await expect(page.getByText('<img src=x onerror=alert(1)>')).toBeVisible();
	await expect(main(page).locator('img[src=x]')).toHaveCount(0);
	await expect(page.getByText('no match found')).toBeVisible();
	await page.getByRole('button', { name: 'Choose Winter (deluxe)' }).click();
	await expect(page.getByLabel('Release group ID')).toBeFocused();
	await expect(page.getByLabel('Edition ID')).toHaveValue(edition);
	await page.getByLabel('Score, 0 to 100').fill('80');
	const resolve = page.getByRole('button', { name: 'Resolve' });
	await resolve.click();
	await answerQuestion(page, 'Resolve');
	await expect(alert(page)).toHaveText('The server could not answer. Try again in a moment.');
	await resolve.click();
	await answerQuestion(page, 'Resolve');
	await expect(page.getByText('Resolved', { exact: true })).toBeVisible();
	await expect(resolve).toBeHidden();
	await expect(page.getByRole('link', { name: 'See the release' })).toHaveAttribute(
		'href',
		'/releases/release-1'
	);
	expect(bodies('POST /v1/admin/pending/pending-1/resolve')).toEqual(
		Array(2).fill({ musicbrainz: candidate.musicbrainz, score: 80 })
	);
});

test('an item is shown at once, and a busy MusicBrainz can be asked again', async ({ page }) => {
	let answer = () => {};
	const asked = new Promise<void>((resolve) => (answer = resolve));
	let tries = 0;
	const { calls } = await open(page, '/admin/pending/pending-1', {
		'GET /v1/admin/pending/pending-1': detail(pending),
		'GET /v1/admin/pending/pending-1/candidates': async () => {
			if (++tries > 1) return { candidates: [candidate] };
			await asked;
			return refuse(503, 14, 'busy');
		}
	});
	await expect(page.getByRole('heading', { name: 'Winter LP' })).toBeVisible();
	await expect(page.getByText('Looking it up in MusicBrainz.')).toBeVisible();
	expect(calls.find(({ call }) => call === 'GET /v1/admin/pending/pending-1')?.query).toBe(
		'?without_candidates=true'
	);
	answer();
	await expect(alert(page)).toHaveText(
		'MusicBrainz could not be asked. It is often busy. Try again.'
	);
	await expect(page.getByText('No candidates.')).toBeHidden();
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByRole('button', { name: 'Choose Winter (deluxe)' })).toBeVisible();
	await expect(page.getByLabel('Score, 0 to 100')).toBeHidden();
});

test('editions are asked for on request, and one can be chosen', async ({ page }) => {
	const editions = `/v1/admin/metadata/release-groups/${group}/editions`;
	const { bodies, calls } = await open(page, '/admin/metadata', {
		[`GET ${editions}`]: {
			editions: [
				{
					id: edition,
					title: 'Winter',
					disambiguation: 'deluxe',
					date: { year: 2026, month: 12, day: 4 },
					country: 'GB',
					status: 'Official',
					format: 'CD',
					track_count: 14
				}
			]
		},
		'POST /v1/admin/releases': { release }
	});
	const show = page.getByRole('button', { name: 'Show its editions' });
	await expect(show).toBeDisabled();
	await page.getByLabel('Release group ID').fill(group);
	await expect(show).toBeEnabled();
	expect(calls.filter(({ call }) => call.endsWith(editions))).toEqual([]);
	await show.click();
	const dialog = page.getByRole('dialog', { name: 'Editions' });
	await expect(
		dialog.getByRole('row', { name: 'Winter (deluxe) December 4, 2026 GB CD 14 Official' })
	).toBeVisible();
	await dialog.getByRole('button', { name: 'Close' }).click();
	await expect(show).toBeFocused();
	await show.click();
	await dialog.getByRole('button', { name: /^Choose edition Winter, deluxe/ }).click();
	await expect(dialog).toBeHidden();
	await expect(page.getByLabel('Edition ID')).toHaveValue(edition);
	await expect(page.getByLabel('Edition ID')).toBeFocused();
	await page.getByRole('button', { name: 'Add to catalog' }).click();
	await expect(page.getByText('In the catalog: Winter')).toBeVisible();
	expect(bodies('POST /v1/admin/releases')).toEqual([
		{ musicbrainz: { release_group_id: group, edition_id: edition, recording_id: '' } }
	]);
});

test('a missing cover names its release and is not resolved by matching', async ({ page }) => {
	const { original: _, ...cover } = pending;
	await open(page, '/admin/pending/pending-1', {
		'GET /v1/admin/pending/pending-1': detail({
			...cover,
			kind: 'PENDING_KIND_MISSING_COVER',
			release_id: 'release-1',
			release
		})
	});
	await expect(page.getByRole('heading', { name: 'Winter' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Add a cover' })).toHaveAttribute(
		'href',
		'/admin/releases/release-1'
	);
	await expect(page.getByRole('button', { name: 'Retry now' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Resolve' })).toBeHidden();
});

test('a search says it waits, can be tried again, and adds a release', async ({ page }) => {
	let answerSearch = () => {};
	const asked = new Promise<void>((resolve) => (answerSearch = resolve));
	let searches = 0;
	const { bodies } = await open(page, '/admin/metadata', {
		'GET /v1/admin/metadata/search': async () => {
			if (++searches === 1) {
				await asked;
				return refuse(429, 8);
			}
			return { releases: [candidate], artists: [], next_page_token: '' };
		},
		'POST /v1/admin/releases': { release }
	});
	await main(page).getByRole('searchbox', { name: 'Search MusicBrainz' }).fill('winter');
	await main(page).getByRole('button', { name: 'Search MusicBrainz' }).click();
	await expect(page).toHaveURL('/admin/metadata?q=winter');
	await expect(page.getByText('Searching MusicBrainz. This can take 30 seconds.')).toBeVisible();
	answerSearch();
	await expect(alert(page)).toHaveText('Too many attempts. Try again later.');
	await page.getByRole('button', { name: 'Try again' }).click();
	await page.getByRole('button', { name: 'Add to catalog: Winter (deluxe)' }).click();
	await expect(page.getByText('In the catalog: Winter')).toBeVisible();
	expect(bodies('POST /v1/admin/releases')).toEqual([{ musicbrainz: candidate.musicbrainz }]);
});

test('leaving while a release is added does not jump later', async ({ page }) => {
	let answer = () => {};
	const asked = new Promise<void>((resolve) => (answer = resolve));
	await open(page, '/admin/metadata?q=winter', {
		'GET /v1/admin/metadata/search': {
			releases: [candidate],
			artists: [],
			next_page_token: ''
		},
		'POST /v1/admin/releases': async () => {
			await asked;
			return { release };
		},
		'GET /v1/admin/users': { users: [], next_page_token: '', total_size: 0 }
	});
	await page.getByRole('button', { name: 'Add to catalog: Winter (deluxe)' }).click();
	await expect(page.getByText('Looking it up in MusicBrainz.')).toBeVisible();
	await page.getByRole('link', { name: 'Users' }).click();
	const answered = page.waitForResponse('**/v1/admin/releases');
	answer();
	await answered;
	await expect(page.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
	await expect(page).toHaveURL('/admin/users');
});

test('editing one part of a release keeps unsaved text in the others', async ({ page }) => {
	let stored = release;
	const { bodies } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': () => ({ release: stored }),
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'PATCH /v1/admin/releases/release-1': (route) => {
			const sent = route.request().postDataJSON();
			if (sent.title === 'bad') {
				return refuse(400, 3, 'invalid', [
					{ field_violations: [{ field: 'title', description: 'is not good' }] }
				]);
			}
			stored = { ...stored, title: sent.title };
			return { release: stored };
		}
	});
	await unfold(page, 'Details');
	await unfold(page, 'Description');
	const details = page.getByRole('form', { name: 'Details' });
	const description = page.getByRole('form', { name: 'Description' }).getByLabel('Description');
	await description.fill('Unsaved');
	await details.getByLabel('Title').fill('bad');
	await details.getByRole('button', { name: 'Save details' }).click();
	await expect(alert(page)).toHaveText('Title is not good.');
	await details.getByLabel('Title').fill('Spring');
	await details.getByRole('button', { name: 'Save details' }).click();
	await expect(page.getByText('Details saved.')).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Spring' })).toBeVisible();
	await expect(description).toHaveValue('Unsaved');
	expect(bodies('PATCH /v1/admin/releases/release-1').at(-1)).toEqual({
		title: 'Spring',
		type: 'RELEASE_TYPE_ALBUM',
		secondary_types: { values: ['Live'] },
		release_date: { year: 2026, month: 12, day: 0 },
		first_release_date: { year: 0, month: 0, day: 0 },
		disambiguation: '',
		edition_note: ''
	});
});

test('chosen metadata fields are applied, and none chosen applies nothing', async ({ page }) => {
	const { bodies } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'GET /v1/admin/releases/release-1/metadata-diff': {
			differences: [
				{ field: 'title', stored: 'Winter', current: 'Winter!' },
				{ field: 'tags', stored: ['rock'], current: ['rock', 'pop'] }
			]
		},
		'POST /v1/admin/releases/release-1/metadata-diff/apply': {
			release: { ...release, title: 'Winter!' }
		}
	});
	await page.getByRole('button', { name: 'Compare with MusicBrainz' }).click();
	await expect(page.getByRole('row', { name: 'Tags rock rock, pop' })).toBeVisible();
	const apply = page.getByRole('button', { name: 'Apply chosen fields' });
	await apply.click();
	await answerQuestion(page, 'Apply chosen fields');
	await expect(alert(page)).toHaveText('Choose at least one field.');
	await page.getByRole('checkbox', { name: 'Title' }).check();
	await apply.click();
	await answerQuestion(page, 'Apply chosen fields');
	await expect(page.getByText('Changes applied.')).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Winter!' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'Tags rock rock, pop' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'Title' })).toBeHidden();
	expect(bodies('POST /v1/admin/releases/release-1/metadata-diff/apply')).toEqual([
		{ fields: ['title'] }
	]);
});

test('a refused rematch says why, and a rematch links to the right release', async ({ page }) => {
	let conflict = true;
	const { bodies } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'POST /v1/admin/releases/release-1/rematch': () => {
			if (!conflict) return { release: { ...release, id: 'release-2', title: 'Right' } };
			conflict = false;
			return refuse(400, 9, 'nothing was moved, because one of each pair would be lost');
		}
	});
	await unfold(page, 'Fix a wrong match');
	const form = page.getByRole('form', { name: 'Rematch' });
	await form.getByLabel('Release group ID').fill(` ${group} `);
	const move = form.getByRole('button', { name: 'Move to this release' });
	await move.click();
	await answerQuestion(page, 'Move to this release');
	await expect(alert(page)).toContainText('Nothing was moved, because one of each pair');
	await move.click();
	await answerQuestion(page, 'Move to this release');
	await expect(page.getByRole('link', { name: 'Right' })).toHaveAttribute(
		'href',
		'/admin/releases/release-2'
	);
	await expect(form).toBeHidden();
	expect(bodies('POST /v1/admin/releases/release-1/rematch')[1]).toEqual({
		musicbrainz: { release_group_id: group, edition_id: '', recording_id: '' }
	});
});

test('tags and covers of a release change and are shown', async ({ page }) => {
	let tags = release.tags;
	let covers = [
		{
			id: 'cover-1',
			url: '',
			source: 'COVER_SOURCE_COVER_ART_ARCHIVE',
			shown: true,
			created_at: at
		}
	];
	const { bodies } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': () => ({ release: { ...release, tags } }),
		'GET /v1/admin/releases/release-1/covers': () => ({ covers }),
		'POST /v1/admin/releases/release-1/tags': () => {
			const tag = { id: 'tag-2', name: 'cold', source: 'TAG_SOURCE_MANUAL' };
			tags = [...tags, tag];
			return { tag };
		},
		'DELETE /v1/admin/releases/release-1/tags/tag-1': () => {
			tags = tags.filter((tag) => tag.id !== 'tag-1');
			return {};
		},
		'POST /v1/uploads': {
			upload_id: 'upload-1',
			upload_url: 'https://storage.example.com/1',
			headers: {}
		},
		'POST /v1/admin/releases/release-1/covers': (route) => {
			const { shown } = route.request().postDataJSON();
			const cover = {
				id: `cover-${covers.length + 1}`,
				url: '',
				source: 'COVER_SOURCE_ADMIN',
				shown,
				created_at: at
			};
			covers = [cover, ...covers.map((other) => ({ ...other, shown: other.shown && !shown }))];
			return { cover };
		},
		'DELETE /v1/admin/releases/release-1/covers/cover-1': () => {
			covers = covers.filter((cover) => cover.id !== 'cover-1');
			return {};
		}
	});
	await page.route('https://storage.example.com/**', (route) =>
		route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' } })
	);
	await page.getByRole('textbox', { name: 'Tag', exact: true }).fill('cold');
	await page.getByRole('button', { name: 'Add tag' }).click();
	const list = page.getByRole('list', { name: 'Tags on this release' });
	await expect(list.getByRole('listitem')).toHaveCount(2);
	await page.getByRole('button', { name: 'Remove tag rock' }).click();
	await answerQuestion(page, 'Remove');
	await expect(list.getByRole('listitem')).toHaveCount(1);
	await expect(page.getByRole('button', { name: 'Remove tag cold' })).toBeFocused();

	const shownCovers = page.getByRole('list', { name: 'Covers' }).getByRole('listitem');
	await page.getByLabel('Cover file').setInputFiles({
		name: 'cover.png',
		mimeType: 'image/png',
		buffer: Buffer.from('picture')
	});
	await page.getByRole('button', { name: 'Upload cover' }).click();
	await expect(shownCovers).toHaveCount(2);
	await page.getByLabel('Image address').fill('https://example.com/cover.jpg');
	await page.getByLabel('Show this cover').nth(1).uncheck();
	await page.getByRole('button', { name: 'Add cover', exact: true }).click();
	await expect(shownCovers).toHaveCount(3);
	expect(bodies('POST /v1/admin/releases/release-1/covers')).toEqual([
		{ upload_id: 'upload-1', shown: true },
		{ url: 'https://example.com/cover.jpg', shown: false }
	]);
	await shownCovers
		.filter({ hasText: 'From the Cover Art Archive' })
		.getByRole('button', { name: /Remove/ })
		.click();
	await answerQuestion(page, 'Remove');
	await expect(shownCovers).toHaveCount(2);
});

test('a tag is renamed, then merged after a question', async ({ page }) => {
	const tag = { id: 'tag-1', name: 'rock', release_count: 3 };
	const other = { id: 'tag-2', name: 'pop', release_count: 4 };
	const { bodies } = await open(page, '/admin/tags', {
		'GET /v1/tags': { tags: [tag], next_page_token: '', total_size: 1 },
		'GET /v1/tags/tag-1': { tag },
		'PATCH /v1/admin/tags/tag-1': { tag: { ...tag, name: 'Rock' } },
		'GET /v1/search': {
			releases: [],
			artists: [],
			lists: [],
			tags: [tag, other],
			next_page_token: '',
			total_tags: 2
		},
		'POST /v1/admin/tags/tag-1/merge': { tag: { ...other, release_count: 6 } }
	});
	await page.getByRole('link', { name: 'rock' }).click();
	await page.getByRole('textbox', { name: 'Name' }).fill('Rock');
	await page.getByRole('button', { name: 'Rename' }).click();
	await expect(page.getByRole('heading', { name: 'Rock', exact: true })).toBeVisible();
	const merge = page.getByRole('button', { name: 'Merge', exact: true });
	const picker = page.getByRole('combobox', { name: 'Find the other tag' });
	await merge.click();
	await expect(picker).toBeFocused();
	await picker.fill('p');
	await expect(page.getByRole('option')).toHaveText(['rock (3), this tag', 'pop (4)']);
	await expect(page.getByRole('option', { name: 'this tag' })).toBeDisabled();
	await picker.press('Enter');
	await expect(picker).toHaveValue('pop (4)');
	await merge.click();
	await expect(page.getByRole('alertdialog')).toHaveAccessibleName(
		'Merge Rock into pop? Rock is deleted. This cannot be undone.'
	);
	await answerQuestion(page, 'Merge');
	await expect(page.getByText('which is now on 6 releases')).toBeVisible();
	expect(bodies('POST /v1/admin/tags/tag-1/merge')).toEqual([{ into_tag_id: 'tag-2' }]);
});

test('an artist is searched for, more are loaded at the end, and one is added', async ({
	page
}) => {
	const artist = (n: number) => ({ id: `artist-${n}`, name: `Artist ${n}`, disambiguation: '' });
	const { bodies, calls } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'GET /v1/search': (route) => {
			const later = new URL(route.request().url()).searchParams.get('page_token') === 'next';
			return {
				releases: [],
				tags: [],
				lists: [],
				artists: Array.from({ length: 20 }, (_, index) => artist(index + (later ? 21 : 1))),
				next_page_token: later ? '' : 'next',
				total_artists: 40
			};
		},
		'PATCH /v1/admin/releases/release-1': { release }
	});
	await unfold(page, 'Artists');
	const picker = page.getByRole('combobox', { name: 'Find an artist in the catalog' });
	await picker.pressSequentially('art');
	const options = page.getByRole('option');
	await expect(options).toHaveCount(20);
	expect(calls.filter(({ call }) => call === 'GET /v1/search')).toHaveLength(1);
	await options.last().scrollIntoViewIfNeeded();
	await expect(options).toHaveCount(40);
	await page.getByRole('option', { name: 'Artist 33' }).click();
	await expect(picker).toHaveValue('Artist 33');
	await page.getByRole('button', { name: 'Add artist' }).click();
	await expect(picker).toHaveValue('');
	await expect(page.getByRole('group', { name: 'Artist 2' })).toBeVisible();
	await page.getByRole('button', { name: 'Save artists' }).click();
	await expect(page.getByText('Artists saved.')).toBeVisible();
	expect(bodies('PATCH /v1/admin/releases/release-1')).toEqual([
		{
			artist_credits: {
				values: [
					...release.artist_credits,
					{ artist_id: 'artist-33', name: 'Artist 33', join_phrase: '' }
				]
			}
		}
	]);
});

test('users are created, reset, disabled and enabled', async ({ page }) => {
	const row = (profile: typeof ann, isAdmin = false) => ({
		profile,
		admin: isAdmin,
		disabled: false,
		created_at: at
	});
	let users = [row(admin, true)];
	const { bodies } = await open(page, '/admin/users', {
		'GET /v1/admin/users': () => ({ users, next_page_token: '', total_size: users.length }),
		'POST /v1/admin/users': () => {
			users = [...users, row(ann)];
			return { user: row(ann) };
		},
		'PATCH /v1/admin/users/user-2': (route) => {
			const { disabled = false } = route.request().postDataJSON();
			return { user: { ...row(ann), disabled } };
		}
	});
	await expect(page.getByText('This is your account.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Disable root' })).toBeHidden();
	const form = page.getByRole('form', { name: 'New user' });
	await form.getByLabel('Username').fill('ann');
	await form.getByLabel('Password').fill('a long password');
	await form.getByRole('button', { name: 'Create user' }).click();
	const reset = page.getByRole('form', { name: 'Reset password of ann' });
	await reset.getByLabel('New password').fill('another password');
	await reset.getByRole('button').click();
	await answerQuestion(page, 'Reset password');
	await expect(page.getByText('Password reset.')).toBeVisible();
	await expect(reset.getByLabel('New password')).toHaveValue('');
	await page.getByRole('button', { name: 'Disable ann' }).click();
	await answerQuestion(page, 'Disable');
	await expect(page.getByText('Disabled', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Enable ann' }).click();
	await expect(page.getByText('Disabled', { exact: true })).toBeHidden();
	expect(bodies('PATCH /v1/admin/users/user-2')).toEqual([
		{ password: 'another password' },
		{ disabled: true },
		{ disabled: false }
	]);
});

test('the admin removes a review from the release page', async ({ page }) => {
	const review = (user: typeof ann, id: string) => ({
		id,
		user,
		score: 70,
		text_markdown: `By ${user.display_name}`,
		created_at: at,
		updated_at: at
	});
	let reviews = [review(ann, 'review-1'), review(admin, 'review-2')];
	const { calls } = await open(page, '/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/releases/release-1/reviews': () => ({
			reviews,
			next_page_token: '',
			total_size: reviews.length
		}),
		'GET /v1/me/release-states': { states: [{ release_id: 'release-1' }] },
		'DELETE /v1/admin/reviews/review-1': () => {
			reviews = reviews.slice(1);
			return {};
		}
	});
	const remove = page.getByRole('button', { name: 'Remove review' });
	await expect(remove).toHaveCount(2);
	await expect(page.getByRole('link', { name: 'Edit this release' })).toHaveAttribute(
		'href',
		'/admin/releases/release-1'
	);
	const removals = () => calls.filter(({ call }) => call.startsWith('DELETE'));
	await remove.first().click();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('alertdialog')).toBeHidden();
	expect(removals()).toEqual([]);
	await remove.first().click();
	await answerQuestion(page, 'Remove review');
	await expect(remove).toHaveCount(1);
	await expect(page.getByText('By Ann')).toBeHidden();
	await expect(remove).toBeFocused();
	expect(removals().map(({ call }) => call)).toEqual(['DELETE /v1/admin/reviews/review-1']);
});

test('only the admin sees the controls on the release page', async ({ page }) => {
	await open(
		page,
		'/releases/release-1',
		{
			'GET /v1/releases/release-1': { release },
			'GET /v1/releases/release-1/reviews': {
				reviews: [{ id: 'review-1', user: ann, score: 70, text_markdown: 'By Ann' }],
				next_page_token: '',
				total_size: 1
			},
			'GET /v1/me/release-states': { states: [{ release_id: 'release-1' }] }
		},
		false
	);
	await expect(page.getByText('By Ann')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Root' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Remove review' })).toBeHidden();
	await expect(page.getByRole('link', { name: 'Edit this release' })).toBeHidden();
});
