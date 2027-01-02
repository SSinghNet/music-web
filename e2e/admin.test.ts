import { expect, test, type Page, type Route } from '@playwright/test';

const profile = (id: string, username: string, display_name: string) => ({
	id,
	username,
	display_name,
	bio: '',
	picture_url: '',
	review_count: 0,
	list_count: 0
});
const admin = profile('user-1', 'root', 'Root');
const ann = profile('user-2', 'ann', 'Ann');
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
	record_labels: [{ id: 'label-1', name: 'Creation' }],
	release_date: { year: 2026, month: 12, day: 0 },
	disambiguation: '',
	edition_note: '',
	cover_url: '',
	tags: [{ id: 'tag-1', name: 'rock', source: 'TAG_SOURCE_MUSICBRAINZ' }],
	links: [],
	media: [],
	other_editions: [],
	new_music: [],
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
	'/admin/queues/covers',
	'/admin/metadata?q=x',
	'/admin/reviews',
	'/admin/releases/release-1',
	'/admin/labels/label-1',
	'/admin/tags',
	'/admin/tags/tag-1',
	'/admin/artists/artist-1',
	'/admin/users',
	'/admin/users/user-2'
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
			escalated_count: 5,
			queues: [
				{
					kind: 'BACKGROUND_QUEUE_KIND_ARTIST_DETAILS',
					done: 900,
					waiting: 0,
					retrying: 0,
					failed: 0
				},
				{
					kind: 'BACKGROUND_QUEUE_KIND_LABEL_DETAILS',
					done: 1454,
					waiting: 12,
					retrying: 3,
					failed: 1300,
					next_retry_at: at
				}
			]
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
	await expect(page.getByRole('row', { name: 'Artist details 900 0 0 0' })).toBeVisible();
	await expect(
		page.getByRole('row', { name: /^Label details Next try: .*2026.* 1,454 12 3 / })
	).toBeVisible();
	await expect(page.getByRole('link', { name: '1,300 failed in Label details' })).toHaveAttribute(
		'href',
		'/admin/queues/label-details'
	);
	await expect(page.getByRole('row', { name: 'npr 7 3 blocked' })).toBeVisible();
	await expect(page.getByRole('link', { name: '5', exact: true })).toHaveAttribute(
		'href',
		'/admin/pending?status=escalated'
	);
});

const failure = (id: string, name: string, links: object = {}) => ({
	id,
	name,
	release_id: '',
	artist_id: '',
	record_label_id: '',
	pending_item_id: '',
	error: `${name} cannot be read`,
	failed_at: at,
	...links
});

test('failed jobs link to what failed and are retried one by one or all at once', async ({
	page
}) => {
	let left = [
		failure('failure-1', 'Winter', { release_id: 'release-1', pending_item_id: 'pending-1' }),
		failure('failure-2', 'Spring', { release_id: 'release-2' }),
		failure('failure-3', 'Ann', { artist_id: 'artist-1' }),
		failure('failure-4', 'Creation', { record_label_id: 'label-1' })
	];
	let busy = true;
	const { bodies, calls } = await open(page, '/admin/queues/small-covers', {
		'GET /v1/admin/queue-failures': () => ({
			failures: left,
			next_page_token: '',
			total_size: left.length
		}),
		'POST /v1/admin/queue-failures/retry': (route) => {
			if (busy) {
				busy = false;
				return refuse(503, 14, 'busy');
			}
			const { ids } = route.request().postDataJSON();
			const before = left.length;
			left = ids ? left.filter(({ id }) => !ids.includes(id)) : [];
			return { retried_count: before - left.length };
		}
	});
	await expect(page.getByRole('heading', { level: 1, name: 'Small covers' })).toBeVisible();
	for (const [name, address] of [
		['Winter', '/admin/pending/pending-1'],
		['Spring', '/admin/releases/release-2'],
		['Ann', '/admin/artists/artist-1'],
		['Creation', '/admin/labels/label-1']
	]) {
		await expect(main(page).getByRole('link', { name, exact: true })).toHaveAttribute(
			'href',
			address
		);
	}
	await expect(page.getByText('Winter cannot be read')).toBeVisible();
	expect(calls.find(({ call }) => call === 'GET /v1/admin/queue-failures')?.query).toContain(
		'kind=BACKGROUND_QUEUE_KIND_SMALL_COVERS'
	);

	const winter = page.getByRole('button', { name: 'Retry Winter' });
	await winter.click();
	await expect(alert(page)).toBeVisible();
	await expect(winter).toBeEnabled();
	await winter.click();
	await expect(winter).toBeHidden();
	await expect(page.getByText('Jobs to be tried again: 1')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Retry Spring' })).toBeFocused();

	await page.getByRole('button', { name: 'Retry all', exact: true }).click();
	await expect(page.getByText('Jobs to be tried again: 3')).toBeVisible();
	await expect(page.getByText('Nothing has failed in this queue.')).toBeVisible();
	const kind = 'BACKGROUND_QUEUE_KIND_SMALL_COVERS';
	expect(bodies('POST /v1/admin/queue-failures/retry')).toEqual([
		{ kind, ids: ['failure-1'] },
		{ kind, ids: ['failure-1'] },
		{ kind, all: true }
	]);
});

test('failed jobs that cannot be loaded are asked for again', async ({ page }) => {
	let broken = true;
	await open(page, '/admin/queues/covers', {
		'GET /v1/admin/queue-failures': () =>
			broken ? refuse(503, 14, 'busy') : { failures: [], next_page_token: '', total_size: 0 }
	});
	await expect(alert(page)).toBeVisible();
	broken = false;
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByText('Nothing has failed in this queue.')).toBeVisible();
});

test('a queue that does not exist is not found', async ({ page }) => {
	const { calls } = await open(page, '/admin/queues/nothing', {});
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	expect(calls.filter(({ call }) => call.includes('queue'))).toEqual([]);
});

test('pending filters stay in the address and go to the API', async ({ page }) => {
	const { calls } = await open(page, '/admin/pending', {
		'GET /v1/admin/pending/filters': { sources: ['nme', 'npr'] },
		'GET /v1/admin/pending': { items: [pending], next_page_token: '', total_size: 1 }
	});
	const form = page.getByRole('form', { name: 'Filter pending items' });
	await form.getByLabel('Search titles and artists').fill('winter');
	await form.getByLabel('Unmatched release').check();
	await form.getByLabel('Escalated').check();
	await expect(page).toHaveURL(/status=escalated/);
	await expect(form.getByLabel('Escalated')).toBeFocused();
	await form.getByLabel('nme').check();
	await form.getByLabel('Created from').fill('2026-12-01');
	await form.getByLabel('Created from').press('Enter');
	await expect(page).toHaveURL(
		'/admin/pending?q=winter&kind=unmatched&status=escalated&source=nme&from=2026-12-01&to='
	);
	await expect(form.getByLabel('Escalated')).toBeChecked();
	const last = calls.filter(({ call }) => call === 'GET /v1/admin/pending').at(-1);
	const sent = new URLSearchParams(last?.query);
	expect(sent.get('q')).toBe('winter');
	expect(sent.getAll('kinds')).toEqual(['PENDING_KIND_UNMATCHED_RELEASE']);
	expect(sent.getAll('statuses')).toEqual(['PENDING_STATUS_ESCALATED']);
	expect(sent.getAll('sources')).toEqual(['nme']);
	expect(sent.get('created_from.year')).toBe('2026');
	expect(sent.has('created_to.year')).toBe(false);
	await form.getByLabel('Created to').fill('not a date');
	await form.getByRole('link', { name: 'Clear filters' }).click();
	await expect(page).toHaveURL('/admin/pending');
	await expect(form.getByLabel('Created to')).toHaveValue('');
	await expect(form.getByLabel('Created from')).toHaveValue('');
	await expect(form.getByLabel('Search titles and artists')).toHaveValue('');
	await expect(form.getByLabel('Escalated')).not.toBeChecked();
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
		'Dismiss Winter LP? You can restore it later.'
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

test(
	'editions are asked for on request, and one can be chosen',
	{ tag: '@safari' },
	async ({ page }) => {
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
	}
);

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
	await expect(page).toHaveURL('/admin/metadata?q=winter&type=all');
	await expect(page.getByText('Searching MusicBrainz. This can take 30 seconds.')).toBeVisible();
	answerSearch();
	await expect(alert(page)).toHaveText('Too many attempts. Try again later.');
	await page.getByRole('button', { name: 'Try again' }).click();
	await page.getByRole('button', { name: 'Add to catalog: Winter (deluxe)' }).click();
	await expect(page.getByText('In the catalog: Winter')).toBeVisible();
	await expect(page.locator(':focus')).toContainText('In the catalog: Winter');
	expect(bodies('POST /v1/admin/releases')).toEqual([{ musicbrainz: candidate.musicbrainz }]);
});

const recording = '33333333-3333-4333-8333-333333333333';
const track = {
	...candidate,
	musicbrainz: { release_group_id: group, edition_id: '', recording_id: recording },
	title: 'Snow',
	type: 'RELEASE_TYPE_TRACK',
	edition_note: ''
};
const typeField = (page: Page) =>
	page.getByRole('form', { name: 'Search MusicBrainz' }).getByLabel('Type', { exact: true });
const chooseType = async (page: Page, name: string) => {
	await typeField(page).click();
	await page.getByRole('option', { name, exact: true }).click();
};
const searchedFor = (calls: { call: string; query: string }[]) =>
	calls
		.filter(({ call }) => call === 'GET /v1/admin/metadata/search')
		.map(({ query }) => new URLSearchParams(query))
		.map((sent) => [sent.get('q'), sent.get('type')]);

test(
	'a type is chosen, stays in the address, and a track is added by its recording',
	{ tag: '@safari' },
	async ({ page }) => {
		const { bodies, calls } = await open(page, '/admin/metadata', {
			'GET /v1/admin/metadata/search': (route) => {
				const type = new URL(route.request().url()).searchParams.get('type');
				const artist = { musicbrainz_id: 'mb-1', name: 'Snow Patrol', disambiguation: 'band' };
				return {
					releases: type === 'METADATA_SEARCH_TYPE_TRACK' ? [track] : [],
					artists: type === 'METADATA_SEARCH_TYPE_ARTIST' ? [artist] : [],
					next_page_token: ''
				};
			},
			'POST /v1/admin/releases': { release: { ...release, title: 'Snow' } }
		});
		const type = typeField(page);
		await chooseType(page, 'Tracks');
		await expect(type).toHaveText('Tracks');
		expect(searchedFor(calls)).toEqual([]);

		await main(page).getByRole('searchbox', { name: 'Search MusicBrainz' }).fill('snow');
		await main(page).getByRole('button', { name: 'Search MusicBrainz' }).click();
		await expect(page).toHaveURL('/admin/metadata?q=snow&type=track');
		await expect(main(page).getByRole('link', { name: 'Snow' })).toHaveAttribute(
			'href',
			`https://musicbrainz.org/recording/${recording}`
		);

		await chooseType(page, 'EPs');
		await expect(page).toHaveURL('/admin/metadata?q=snow&type=ep');
		await expect(page.getByText('No EPs found.')).toBeVisible();
		await expect(type).toBeFocused();

		await chooseType(page, 'Artists');
		await expect(
			page.getByRole('list', { name: 'MusicBrainz artists' }).getByRole('link', {
				name: 'Snow Patrol'
			})
		).toHaveAttribute('href', 'https://musicbrainz.org/artist/mb-1');
		await expect(page.getByText(/^No .* found/)).toHaveCount(0);

		await page.goBack();
		await expect(type).toHaveText('EPs');
		await page.goBack();
		await expect(type).toHaveText('Tracks');
		await page.reload();
		await expect(type).toHaveText('Tracks');
		await page.getByRole('button', { name: 'Add to catalog: Snow' }).click();
		await expect(page.getByText('In the catalog: Snow')).toBeVisible();
		expect(bodies('POST /v1/admin/releases')).toEqual([{ musicbrainz: track.musicbrainz }]);
		expect(searchedFor(calls).slice(0, 3)).toEqual([
			['snow', 'METADATA_SEARCH_TYPE_TRACK'],
			['snow', 'METADATA_SEARCH_TYPE_EP'],
			['snow', 'METADATA_SEARCH_TYPE_ARTIST']
		]);
	}
);

test('an unknown type in the address searches for releases and artists', async ({ page }) => {
	const { calls } = await open(page, '/admin/metadata?q=snow&type=constructor', {
		'GET /v1/admin/metadata/search': { releases: [], artists: [], next_page_token: '' }
	});
	await expect(page.getByText('No releases found.')).toBeVisible();
	await expect(typeField(page)).toHaveText('Releases and artists');
	expect(searchedFor(calls)).toEqual([['snow', 'METADATA_SEARCH_TYPE_UNSPECIFIED']]);
});

test('a scraped track is searched for among tracks and resolved by its recording', async ({
	page
}) => {
	const item = {
		...pending,
		original: { ...pending.original, title: 'Snow', type: 'RELEASE_TYPE_TRACK' }
	};
	const { bodies, calls } = await open(page, '/admin/pending/pending-1', {
		'GET /v1/admin/pending/pending-1': detail(item),
		'GET /v1/admin/pending/pending-1/candidates': { candidates: [] },
		'GET /v1/admin/metadata/search': { releases: [track], artists: [], next_page_token: '' },
		'POST /v1/admin/pending/pending-1/resolve': { release }
	});
	const type = typeField(page);
	await expect(type).toHaveText('Tracks');
	await type.click();
	await expect(page.getByRole('option')).toHaveText([
		'Releases',
		'Albums',
		'EPs',
		'Singles',
		'Tracks'
	]);
	await page.keyboard.press('Escape');
	await main(page).getByRole('button', { name: 'Search MusicBrainz' }).click();
	await page.getByRole('button', { name: 'Choose Snow' }).click();
	await expect(page.getByLabel('Recording ID')).toHaveValue(recording);
	await page.getByRole('button', { name: 'Resolve' }).click();
	await answerQuestion(page, 'Resolve');
	await expect(page.getByText('Resolved', { exact: true })).toBeVisible();
	expect(searchedFor(calls)).toEqual([['Snow Ann', 'METADATA_SEARCH_TYPE_TRACK']]);
	expect(bodies('POST /v1/admin/pending/pending-1/resolve')).toEqual([
		{ musicbrainz: track.musicbrainz }
	]);
});

test('a rematch finds a track and moves to its recording', async ({ page }) => {
	const { bodies, calls } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'GET /v1/admin/metadata/search': { releases: [track], artists: [], next_page_token: '' },
		'POST /v1/admin/releases/release-1/rematch': { release: { ...release, id: 'release-2' } }
	});
	await unfold(page, 'Fix a wrong match');
	await expect(typeField(page)).toHaveText('Releases');
	await chooseType(page, 'Tracks');
	await page.getByRole('button', { name: 'Choose Snow' }).click();
	await page.getByRole('button', { name: 'Move to this release' }).click();
	await answerQuestion(page, 'Move to this release');
	await expect
		.poll(() => bodies('POST /v1/admin/releases/release-1/rematch'))
		.toEqual([{ musicbrainz: track.musicbrainz }]);
	expect(searchedFor(calls)).toEqual([['Winter Ann', 'METADATA_SEARCH_TYPE_TRACK']]);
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

test('labels are kept, added by name and removed', async ({ page }) => {
	const { bodies } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'PATCH /v1/admin/releases/release-1': { release }
	});
	await unfold(page, 'Labels');
	const form = page.getByRole('form', { name: 'Labels' });
	await form.getByRole('button', { name: 'Add a label' }).click();
	await form.getByLabel('Name').nth(1).fill('Sire');
	await form.getByRole('button', { name: 'Save labels' }).click();
	await expect(page.getByText('Labels saved.')).toBeVisible();
	await form.getByRole('button', { name: 'Remove label 1' }).click();
	await form.getByLabel('Name').fill('Sub Pop');
	await form.getByRole('button', { name: 'Save labels' }).click();
	await expect.poll(() => bodies('PATCH /v1/admin/releases/release-1').length).toBe(2);
	expect(bodies('PATCH /v1/admin/releases/release-1')[0]).toEqual({
		record_labels: {
			values: [
				{ id: 'label-1', name: 'Creation' },
				{ id: '', name: 'Sire' }
			]
		}
	});
	expect(bodies('PATCH /v1/admin/releases/release-1')[1]).toEqual({
		record_labels: { values: [{ id: '', name: 'Sub Pop' }] }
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
	await expect(page.locator(':focus')).toContainText('which is now on 6 releases');
	expect(bodies('POST /v1/admin/tags/tag-1/merge')).toEqual([{ into_tag_id: 'tag-2' }]);
});

test('a label is renamed, given its MusicBrainz name back, then merged', async ({ page }) => {
	const label = { id: 'label-1', name: 'Warp Records', release_count: 3 };
	const other = { id: 'label-2', name: 'Warp', release_count: 4 };
	let name = label.name;
	const { bodies } = await open(page, '/labels/label-1', {
		'GET /v1/record-labels/label-1': () => ({
			record_label: { ...label, name },
			details: {
				musicbrainz_id: 'mb-1',
				country: '',
				ended: false,
				links: [],
				parents: []
			}
		}),
		'GET /v1/record-labels/label-1/releases': {
			releases: [],
			next_page_token: '',
			total_size: 0
		},
		'PATCH /v1/admin/record-labels/label-1': () => {
			name = name === label.name ? 'Warp UK' : label.name;
			return { record_label: { ...label, name } };
		},
		'GET /v1/search': {
			releases: [],
			artists: [],
			lists: [],
			tags: [],
			record_labels: [label, other],
			next_page_token: '',
			total_record_labels: 2
		},
		'POST /v1/admin/record-labels/label-1/merge': {
			record_label: { ...other, release_count: 6 }
		}
	});
	await page.getByRole('link', { name: 'Edit this label' }).click();
	const field = page.getByRole('textbox', { name: 'Name' });
	const rename = page.getByRole('button', { name: 'Rename' });
	await field.fill('Warp UK');
	await rename.click();
	await expect(page.getByRole('heading', { name: 'Warp UK', exact: true })).toBeVisible();
	await field.fill('');
	await rename.click();
	await expect(page.getByRole('heading', { name: 'Warp Records', exact: true })).toBeVisible();
	await expect(field).toHaveValue('Warp Records');
	expect(bodies('PATCH /v1/admin/record-labels/label-1')).toEqual([
		{ name: 'Warp UK' },
		{ name: '' }
	]);
	const picker = page.getByRole('combobox', { name: 'Find the other label' });
	await picker.fill('warp');
	await expect(page.getByRole('option')).toHaveText(['Warp Records (3), this label', 'Warp (4)']);
	await expect(page.getByRole('option', { name: 'this label' })).toBeDisabled();
	await picker.press('Enter');
	await page.getByRole('button', { name: 'Merge', exact: true }).click();
	await expect(page.getByRole('alertdialog')).toHaveAccessibleName(
		'Merge Warp Records into Warp? Warp Records is no longer shown. This cannot be undone.'
	);
	await answerQuestion(page, 'Merge');
	await expect(page.locator(':focus')).toContainText('which is now on 6 releases');
	expect(bodies('POST /v1/admin/record-labels/label-1/merge')).toEqual([
		{ into_record_label_id: 'label-2' }
	]);
});

test('an artist is searched for, more are loaded at the end, and one is added', async ({
	page
}) => {
	const artist = (n: number) => ({ id: `artist-${n}`, name: `Artist ${n}`, disambiguation: '' });
	const { bodies, calls } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'GET /v1/search': (route) => {
			const later = new URL(route.request().url()).searchParams.get('page') === '2';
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

const account = (of: typeof ann, more: object = {}) => ({
	user: { profile: of, admin: false, disabled: false, created_at: at, ...more }
});

test('chosen items are dismissed together, and a dismissed one is restored', async ({ page }) => {
	const item = (n: number, status = 'PENDING_STATUS_ESCALATED') => ({
		...pending,
		id: `pending-${n}`,
		status,
		original: { ...pending.original, title: `Item ${n}` }
	});
	let items = [item(1), item(2), item(3)];
	const { bodies } = await open(page, '/admin/pending?status=retrying&status=escalated', {
		'GET /v1/admin/pending/filters': { sources: ['nme'] },
		'GET /v1/admin/pending': (route) => {
			const wanted = new URL(route.request().url()).searchParams.getAll('statuses');
			const found = items.filter(({ status }) => wanted.includes(status));
			return { items: found, next_page_token: '', total_size: found.length };
		},
		'POST /v1/admin/pending/dismiss': (route) => {
			const { ids } = route.request().postDataJSON() as { ids: string[] };
			items = items.map((one, index) =>
				ids.includes(one.id) ? item(index + 1, 'PENDING_STATUS_DISMISSED') : one
			);
			return { dismissed_count: ids.length };
		},
		'POST /v1/admin/pending/pending-1/restore': () => {
			items = [item(1), ...items.slice(1)];
			return { item: items[0] };
		}
	});
	const views = page.getByRole('navigation', { name: 'Pending items' });
	await expect(views.getByRole('link', { name: 'Open items' })).toHaveAttribute(
		'aria-current',
		'page'
	);
	await expect(page.getByRole('button', { name: 'Dismiss chosen (0)' })).toBeDisabled();
	await page.getByRole('button', { name: 'Choose all shown' }).click();
	await page.getByRole('checkbox', { name: 'Choose Item 3' }).uncheck();
	await page.getByRole('button', { name: 'Dismiss chosen (2)' }).click();
	await expect(page.getByRole('alertdialog')).toHaveAccessibleName(
		'Dismiss the chosen items (2)? You can restore them later.'
	);
	await answerQuestion(page, 'Dismiss chosen (2)');
	await expect(page.getByText('Items dismissed: 2')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Item 1' })).toBeHidden();
	await expect(page.getByRole('link', { name: 'Item 3' })).toBeVisible();
	await expect(page.getByRole('region', { name: 'Items' })).toBeFocused();
	expect(bodies('POST /v1/admin/pending/dismiss')).toEqual([{ ids: ['pending-1', 'pending-2'] }]);
	await views.getByRole('link', { name: 'Dismissed items' }).click();
	await expect(page).toHaveURL('/admin/pending?status=dismissed');
	await expect(page.getByRole('checkbox', { name: /^Choose/ })).toHaveCount(0);
	await page.getByRole('button', { name: 'Restore Item 1' }).click();
	await expect(page.getByRole('link', { name: 'Item 1' })).toBeHidden();
	await expect(page.getByRole('button', { name: 'Restore Item 2' })).toBeFocused();
});

test('a refused restore says why, and a restored item can be worked on', async ({ page }) => {
	const dismissed = { ...pending, status: 'PENDING_STATUS_DISMISSED' };
	let covered = true;
	await open(page, '/admin/pending/pending-1', {
		'GET /v1/admin/pending/pending-1': detail(dismissed),
		'GET /v1/admin/pending/pending-1/candidates': { candidates: [] },
		'POST /v1/admin/pending/pending-1/restore': () => {
			if (!covered) return { item: pending };
			covered = false;
			return refuse(400, 9, 'the release has a cover now, so nothing is missing');
		}
	});
	const restore = page.getByRole('button', { name: 'Restore' });
	await restore.click();
	await expect(alert(page)).toHaveText('The release has a cover now, so nothing is missing.');
	await restore.click();
	await expect(page.getByText('Escalated', { exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Dismiss' })).toBeVisible();
});

test('tags are sorted by name or by most releases', async ({ page }) => {
	const { calls } = await open(page, '/admin/tags', {
		'GET /v1/tags': {
			tags: [{ id: 'tag-1', name: 'rock', release_count: 3 }],
			next_page_token: '',
			total_size: 1
		}
	});
	await expect(page.getByRole('link', { name: 'rock' })).toBeVisible();
	await page.getByLabel('Sort by').click();
	await page.getByRole('option', { name: 'Most releases' }).click();
	await expect(page).toHaveURL('/admin/tags?sort=releases');
	await expect(page.getByLabel('Sort by')).toHaveText('Most releases');
	const sorts = () =>
		calls
			.filter(({ call }) => call === 'GET /v1/tags')
			.map(({ query }) => new URLSearchParams(query).get('sort'));
	await expect.poll(sorts).toEqual(['TAG_SORT_NAME', 'TAG_SORT_MOST_RELEASES']);
});

test('a used release is not deleted, and a deleted one leaves for the releases', async ({
	page
}) => {
	let used = true;
	await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'GET /v1/releases': { releases: [], next_page_token: '', total_size: 0 },
		'DELETE /v1/admin/releases/release-1': () => {
			if (!used) return {};
			used = false;
			return refuse(
				400,
				9,
				'the release was not deleted, because it is still used (reviews: 2, list entries: 1)'
			);
		}
	});
	const remove = page.getByRole('button', { name: 'Delete release' });
	await remove.click();
	await answerQuestion(page, 'Delete release');
	await expect(alert(page)).toContainText('still used (reviews: 2, list entries: 1)');
	await expect(page).toHaveURL('/admin/releases/release-1');
	await remove.click();
	await answerQuestion(page, 'Delete release');
	await expect(page).toHaveURL('/releases');
});

test('leaving while a release is deleted does not jump later', async ({ page }) => {
	let finish = () => {};
	const held = new Promise<void>((resolve) => (finish = resolve));
	await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'GET /v1/tags': { tags: [], next_page_token: '', total_size: 0 },
		'DELETE /v1/admin/releases/release-1': async () => {
			await held;
			return {};
		}
	});
	await page.getByRole('button', { name: 'Delete release' }).click();
	await answerQuestion(page, 'Delete release');
	await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Tags' }).click();
	await expect(page).toHaveURL('/admin/tags');
	const answered = page.waitForResponse((response) => response.request().method() === 'DELETE');
	finish();
	await (await answered).finished();
	await page.waitForTimeout(300);
	await expect(page).toHaveURL('/admin/tags');
});

test('tracks are renamed, moved and timed, with the release length', async ({ page }) => {
	const track = (position: number, title: string, duration: string) => ({
		position,
		number: `A${position}`,
		title,
		duration,
		artist_credits: [],
		recording_id: ''
	});
	const full = {
		...release,
		duration: '245.400s',
		media: [
			{
				position: 1,
				format: 'Vinyl',
				title: '',
				tracks: [track(1, 'Snow', '185.4s'), track(2, 'Ice', '60s')]
			},
			{ position: 2, format: 'Vinyl', title: '', tracks: [track(1, 'Frost', '30s')] }
		]
	};
	let bad = true;
	const { bodies } = await open(page, '/admin/releases/release-1', {
		'GET /v1/releases/release-1': { release: full },
		'GET /v1/admin/releases/release-1/covers': { covers: [] },
		'PATCH /v1/admin/releases/release-1': () => {
			if (!bad) {
				const tracks = [track(1, 'Black ice', '60s'), track(2, 'Snow', '190s')];
				return { release: { ...full, media: [{ ...full.media[0], tracks }, full.media[1]] } };
			}
			bad = false;
			const field = 'media.values[0].tracks[0].title';
			return refuse(400, 3, 'invalid', [
				{ field_violations: [{ field, description: 'is too long' }] }
			]);
		}
	});
	await unfold(page, 'Tracks and length');
	const form = page.getByRole('form', { name: 'Tracks and length' });
	await expect(form.getByLabel('Length of the release')).toHaveValue('4:05');
	const length = form.getByLabel('Length of track A1, Vinyl 1');
	await length.fill('3 minutes');
	const save = form.getByRole('button', { name: 'Save tracks and length' });
	await save.click();
	await expect(length).toBeFocused();
	expect(bodies('PATCH /v1/admin/releases/release-1')).toEqual([]);
	await length.fill('3:10');
	await form.getByRole('button', { name: 'Move Ice up' }).click();
	await expect(form.getByRole('button', { name: 'Move Ice down' })).toBeFocused();
	await form.getByLabel('Title of track A1, Vinyl 1').fill('Black ice');
	await save.click();
	await expect(alert(page)).toHaveText('Title of track A1, Vinyl 1 is too long.');
	await save.click();
	await expect(page.getByText('Tracks and length saved.')).toBeVisible();
	await expect(form.getByLabel('Length of track A2, Vinyl 1')).toHaveValue('3:10');
	expect(bodies('PATCH /v1/admin/releases/release-1').at(-1)).toEqual({
		media: {
			values: [
				{
					position: 1,
					tracks: [
						{ position: 2, title: 'Black ice' },
						{ position: 1, duration: '190s' }
					]
				}
			]
		}
	});
});

test('an artist is edited, and the photo is set and removed', async ({ page }) => {
	const artist = {
		id: 'artist-1',
		name: 'Ann',
		sort_name: 'Ann',
		disambiguation: '',
		country: '',
		image_url: '',
		links: []
	};
	const credit = {
		author: 'Bo',
		license: 'CC BY 4.0',
		license_url: 'https://example.com/license',
		source_url: ''
	};
	const photo = 'https://images.example/ann.webp';
	const { bodies, calls } = await open(page, '/artists/artist-1', {
		'GET /v1/artists/artist-1': { artist },
		'GET /v1/artists/artist-1/releases': { releases: [], next_page_token: '', total_size: 0 },
		'PATCH /v1/admin/artists/artist-1': (route) => ({
			artist: { ...artist, ...route.request().postDataJSON() }
		}),
		'PUT /v1/admin/artists/artist-1/image': (route) => ({
			artist: {
				...artist,
				image_url: photo,
				image_credit: route.request().postDataJSON().credit
			}
		}),
		'POST /v1/uploads': {
			upload_id: 'upload-1',
			upload_url: 'https://storage.example/upload-1',
			headers: {}
		},
		'DELETE /v1/admin/artists/artist-1/image': {},
		'GET /v1/admin/artists/artist-1/edits': { fields: [] }
	});
	await page.route('https://storage.example/**', (route) =>
		route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' } })
	);
	await page.route(photo, (route) => route.fulfill({ status: 404 }));
	await page.getByRole('link', { name: 'Edit this artist' }).click();
	const details = page.getByRole('form', { name: 'Details' });
	await details.getByLabel('Bio').fill('A singer.');
	await details.getByRole('button', { name: 'Save details' }).click();
	await expect(page.getByText('Details saved.')).toBeVisible();
	expect(bodies('PATCH /v1/admin/artists/artist-1')).toEqual([
		{ bio: { text: 'A singer.', source_url: '', license: '' } }
	]);
	const form = page.getByRole('form', { name: 'Set the photo' });
	await form
		.getByLabel('Photo file')
		.setInputFiles({ name: 'ann.png', mimeType: 'image/png', buffer: Buffer.from('png') });
	await form.getByRole('button', { name: 'Set photo' }).click();
	await expect(page.getByText('Photo saved.')).toBeVisible();
	await form.getByLabel('Photo from').click();
	await page.getByRole('option', { name: 'An address' }).click();
	await form.getByLabel('Image address').fill('https://example.com/ann.png');
	await form.getByLabel('Author').fill(credit.author);
	await form.getByLabel('License', { exact: true }).fill(credit.license);
	await form.getByLabel('License address').fill(credit.license_url);
	await form.getByRole('button', { name: 'Set photo' }).click();
	await expect(main(page).getByRole('link', { name: 'CC BY 4.0' })).toBeVisible();
	expect(bodies('PUT /v1/admin/artists/artist-1/image')).toEqual([
		{
			upload_id: 'upload-1',
			credit: { author: '', license: '', license_url: '', source_url: '' }
		},
		{ url: 'https://example.com/ann.png', credit }
	]);
	await page.getByRole('button', { name: 'Remove photo' }).click();
	await answerQuestion(page, 'Remove photo');
	await expect(page.getByText('No photo.')).toBeVisible();
	expect(calls.map(({ call }) => call)).toContain('DELETE /v1/admin/artists/artist-1/image');
});

test('fields of an artist that were edited by hand are updated automatically again', async ({
	page
}) => {
	const artist = { id: 'artist-1', name: 'By hand', sort_name: '', image_url: '', links: [] };
	let fields = ['ARTIST_FIELD_NAME', 'ARTIST_FIELD_BIO'];
	const { bodies } = await open(page, '/admin/artists/artist-1', {
		'GET /v1/artists/artist-1': { artist },
		'GET /v1/admin/artists/artist-1/edits': () => ({ fields }),
		'POST /v1/admin/artists/artist-1/edits/reset': () => {
			fields = ['ARTIST_FIELD_BIO'];
			return { artist };
		}
	});
	const form = page.getByRole('form', { name: 'Edited by hand' });
	await form.getByRole('button', { name: 'Update automatically again' }).click();
	await expect(form.getByText('Choose at least one field.')).toBeVisible();
	await form.getByLabel('Name').click();
	await form.getByRole('button', { name: 'Update automatically again' }).click();
	await expect(page.getByText('The artist will be looked up again shortly.')).toBeVisible();
	await expect(form.getByLabel('Name')).toBeHidden();
	await expect(form.getByLabel('Bio')).toBeVisible();
	expect(bodies('POST /v1/admin/artists/artist-1/edits/reset')).toEqual([
		{ fields: ['ARTIST_FIELD_NAME'] }
	]);
});

test('only the admin sees the link to edit an artist', async ({ page }) => {
	await open(
		page,
		'/artists/artist-1',
		{
			'GET /v1/artists/artist-1': { artist: { id: 'artist-1', name: 'Ann', links: [] } },
			'GET /v1/artists/artist-1/releases': { releases: [], next_page_token: '', total_size: 0 }
		},
		false
	);
	await expect(page.getByRole('heading', { name: 'Ann' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Root' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Edit this artist' })).toBeHidden();
});

test('users are created and searched for in the address', async ({ page }) => {
	let users = [account(admin, { admin: true }).user];
	const { calls } = await open(page, '/admin/users', {
		'GET /v1/admin/users': () => ({ users, next_page_token: '', total_size: users.length }),
		'POST /v1/admin/users': () => {
			users = [...users, account(ann).user];
			return account(ann);
		}
	});
	const form = page.getByRole('form', { name: 'New user' });
	await form.getByLabel('Username').fill('ann');
	await form.getByLabel('Password').fill('a long password');
	await form.getByRole('button', { name: 'Create user' }).click();
	await expect(page.getByRole('link', { name: 'Ann' })).toHaveAttribute(
		'href',
		'/admin/users/user-2'
	);
	await page.getByRole('searchbox', { name: 'Find users' }).fill('an');
	await page.getByRole('button', { name: 'Find' }).click();
	await expect(page).toHaveURL('/admin/users?q=an');
	await expect(page.getByRole('heading', { name: 'Users found' })).toBeVisible();
	const last = calls.filter(({ call }) => call === 'GET /v1/admin/users').at(-1);
	expect(new URLSearchParams(last?.query).get('q')).toBe('an');
});

test(
	'one account is edited, reset, unblocked, disabled and enabled',
	{ tag: '@safari' },
	async ({ page }) => {
		const picture_url = 'https://images.example/ann.webp';
		const before = { ...ann, picture_url, review_count: 1200, list_count: 3 };
		let stored = account(before, { login_blocked_until: '2026-12-27T10:15:00Z' });
		const { bodies, calls } = await open(page, '/admin/users/user-2', {
			'GET /v1/admin/users/user-2': () => stored,
			'PATCH /v1/admin/users/user-2': (route) => {
				const { disabled, password, ...change } = route.request().postDataJSON();
				const { user } = stored;
				stored = {
					user: {
						...user,
						profile: { ...user.profile, ...change },
						disabled: disabled ?? user.disabled
					}
				};
				return stored;
			},
			'DELETE /v1/admin/users/user-2/picture': {},
			'DELETE /v1/admin/users/user-2/login-block': {}
		});
		await page.route(picture_url, (route) => route.fulfill({ status: 404 }));
		await expect(page.getByText('1,200')).toBeVisible();
		await expect(page.getByRole('link', { name: 'See the public profile' })).toHaveAttribute(
			'href',
			'/users/ann'
		);
		const group = page.getByRole('group', { name: 'Account of ann' });
		const blocked = page.getByText('Sign-in blocked until');
		await expect(blocked).toBeVisible();
		await page.getByRole('button', { name: 'Lift the block of ann' }).click();
		await expect(blocked).toBeHidden();
		await expect(group).toBeFocused();
		const removal = page.getByRole('button', { name: 'Remove picture of ann' });
		await removal.click();
		await answerQuestion(page, 'Remove picture');
		await expect(removal).toBeHidden();
		const edit = page.getByRole('form', { name: 'Edit ann' });
		await edit.getByLabel('Bio').fill('Hello');
		await edit.getByRole('button', { name: 'Save' }).click();
		await expect(page.getByText('User saved.')).toBeVisible();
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
			{ username: 'ann', display_name: 'Ann', bio: 'Hello' },
			{ password: 'another password' },
			{ disabled: true },
			{ disabled: false }
		]);
		expect(calls.filter(({ call }) => call.startsWith('DELETE')).map(({ call }) => call)).toEqual([
			'DELETE /v1/admin/users/user-2/login-block',
			'DELETE /v1/admin/users/user-2/picture'
		]);
	}
);

test('the admin cannot disable their own account', async ({ page }) => {
	await open(page, '/admin/users/user-1', {
		'GET /v1/admin/users/user-1': account(admin, { admin: true })
	});
	await expect(page.getByText('This is your account.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Disable root' })).toBeHidden();
	await expect(page.getByRole('form', { name: 'Reset password of root' })).toBeHidden();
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
	const reviewers = page.getByRole('list', { name: 'Reviews' });
	await expect(reviewers.getByRole('link', { name: 'Ann', exact: true })).toBeHidden();
	await expect(remove).toBeFocused();
	expect(removals().map(({ call }) => call)).toEqual(['DELETE /v1/admin/reviews/review-1']);
});

test(
	'all reviews are listed, searched for and removed one by one',
	{ tag: '@safari' },
	async ({ page }) => {
		const review = (n: number) => ({
			id: `review-${n}`,
			user: ann,
			release: { ...release, id: `release-${n}`, title: `Winter ${n}` },
			score: 70 + n,
			text_markdown: n === 1 ? 'A **cold** <b>album</b>.' : '',
			created_at: at,
			updated_at: at
		});
		let reviews = [review(1), review(2), review(3)];
		const { calls } = await open(page, '/admin/reviews', {
			'GET /v1/admin/reviews': (route) => {
				const sent = new URL(route.request().url()).searchParams;
				const start = 2 * (Number(sent.get('page')) - 1);
				const found = sent.has('q') ? [] : reviews;
				return {
					reviews: found.slice(start, start + 2),
					next_page_token: start + 2 < found.length ? 'more' : '',
					total_size: found.length
				};
			},
			...Object.fromEntries(
				[1, 2, 3].map((n) => [
					`DELETE /v1/admin/reviews/review-${n}`,
					() => {
						reviews = reviews.filter(({ id }) => id !== `review-${n}`);
						return {};
					}
				])
			)
		});
		await expect(page).toHaveTitle(/^Reviews/);
		await expect(
			page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Reviews' })
		).toHaveAttribute('aria-current', 'page');
		const rows = page.getByRole('list', { name: 'Reviews' }).getByRole('article');
		const first = rows.first();
		await expect(page.getByText('Showing 1 to 2 of 3')).toBeVisible();
		await expect(first.getByText('A cold album.')).toBeVisible();
		await expect(first.getByText('Score: 71')).toBeVisible();
		for (const [name, address] of [
			['Winter 1', '/releases/release-1'],
			['Ann', '/artists/artist-1'],
			['See review of Winter 1 (Ann) by Ann', '/reviews/review-1']
		]) {
			await expect(first.getByRole('link', { name, exact: true }).first()).toHaveAttribute(
				'href',
				address
			);
		}
		await expect(first.getByRole('link', { name: 'Ann', exact: true }).last()).toHaveAttribute(
			'href',
			'/admin/users/user-2'
		);

		const remove = (n: number) =>
			page.getByRole('button', { name: `Remove review of Winter ${n} (Ann) by Ann` });
		await page.getByRole('button', { name: 'Next page' }).click();
		await expect(rows).toHaveCount(1);
		await remove(3).click();
		await answerQuestion(page, 'Cancel');
		await expect(remove(3)).toBeFocused();
		await remove(3).click();
		await expect(page.getByRole('alertdialog')).toHaveAccessibleName(
			'Remove the review of Winter 3 (Ann) by Ann? This cannot be undone.'
		);
		await answerQuestion(page, 'Remove review');
		await expect(page.getByText('Showing 1 to 2 of 2')).toBeVisible();
		await expect(rows).toHaveCount(2);
		await expect(page.getByRole('region', { name: 'All reviews' })).toBeFocused();
		await remove(1).click();
		await answerQuestion(page, 'Remove review');
		await expect(rows).toHaveCount(1);
		await expect(remove(2)).toBeFocused();
		await remove(2).click();
		await answerQuestion(page, 'Remove review');
		await expect(page.getByText('There are no reviews yet.')).toBeVisible();

		await page.getByRole('searchbox', { name: 'Find reviews' }).fill('bob');
		await page.getByRole('button', { name: 'Find', exact: true }).click();
		await expect(page).toHaveURL('/admin/reviews?q=bob');
		await expect(page.getByText('No reviews found for “bob”.')).toBeVisible();
		const last = calls.filter(({ call }) => call === 'GET /v1/admin/reviews').at(-1);
		expect(new URLSearchParams(last?.query).get('q')).toBe('bob');
	}
);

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
	await expect(page.getByRole('link', { name: 'Read review by Ann' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Root' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Remove review' })).toBeHidden();
	await expect(page.getByRole('link', { name: 'Edit this release' })).toBeHidden();
});
