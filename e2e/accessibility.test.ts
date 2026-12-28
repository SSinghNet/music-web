import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const long = 'Donaudampfschifffahrtsgesellschaft'.repeat(8);
const user = { id: 'user-1', username: 'ann', display_name: long, picture_url: '' };
const credit = { artist_id: 'artist-1', name: long, join_phrase: '' };
const release = {
	id: 'release-1',
	title: long,
	artist_credits: [credit],
	type: 'RELEASE_TYPE_ALBUM',
	secondary_types: [long],
	disambiguation: long,
	edition_note: '',
	cover_url: '',
	tags: [{ id: 'tag-1', name: long, source: 'TAG_SOURCE_MANUAL' }],
	links: [{ type: long, url: `https://${'a.'.repeat(50)}example.com` }],
	media: [1, 2].map((position) => ({
		position,
		format: long,
		title: long,
		tracks: [{ position: 1, number: 'A1', title: long, artist_credits: [credit] }]
	})),
	other_editions: [],
	new_music: [
		{
			id: 'mention-1',
			source: long,
			link: 'https://example.com',
			publish_date: '2026-12-01T00:00:00Z',
			special_label: long
		}
	]
};
const review = {
	id: 'review-1',
	user,
	release,
	score: 90,
	text_markdown: `${long}\n\n\`${long}\`\n\n    ${long}`,
	created_at: '2026-12-01T10:00:00Z',
	updated_at: '2026-12-01T10:00:00Z'
};
const artist = { id: 'artist-1', name: long, disambiguation: long, image_url: '', links: [] };
const tag = { id: 'tag-1', name: long, release_count: 3 };
const list = { id: 'list-1', user, name: long, description: long, item_count: 1, cover_urls: [] };
const everything = {
	release,
	artist: { ...artist, country: 'IS' },
	tag,
	list,
	profile: { ...user, bio: long, review_count: 1, list_count: 1 },
	releases: [release],
	artists: [artist],
	tags: [tag],
	lists: [list],
	review,
	reviews: [review],
	items: [{ id: 'item-1', release, position: 1, source: long, link: 'https://example.com' }],
	entries: [{ release, rank: 1, score: 90 }],
	years: [2026],
	sources: [long],
	special_labels: [long],
	next_page_token: '',
	total_size: 1
};

const problems = async (page: Page) =>
	(await new AxeBuilder({ page }).analyze()).violations.map(
		({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' ')}`
	);

for (const path of [
	'/new-music',
	'/releases',
	'/releases/release-1',
	'/reviews/review-1',
	'/artists/artist-1',
	'/tags',
	'/tags/tag-1',
	'/lists/list-1',
	'/users/ann',
	'/users/ann/charts',
	'/users/ann/lists',
	'/search?q=a',
	'/sign-in',
	'/nowhere'
]) {
	test(`${path} passes the automatic checks and fits a narrow screen`, async ({ page }) => {
		await page.route('**/v1/**', (route) => route.fulfill({ json: everything }));
		await page.setViewportSize({ width: 320, height: 640 });
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expect(page.getByText('Loading…')).toHaveCount(0);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
		expect(await problems(page)).toEqual([]);
	});
}

const at = '2026-12-01T10:00:00Z';
const pending = {
	id: 'pending-1',
	kind: 'PENDING_KIND_UNMATCHED_RELEASE',
	status: 'PENDING_STATUS_ESCALATED',
	source: long,
	link: 'https://example.com/winter',
	original: {
		title: long,
		artists: [long],
		type: 'RELEASE_TYPE_ALBUM',
		review_markdown: long,
		tags: [long]
	},
	release_id: '',
	retry_count: 3,
	created_at: at
};
const musicbrainz = {
	release_group_id: '11111111-1111-4111-8111-111111111111',
	edition_id: '',
	recording_id: ''
};
const spotifyTrack = {
	title: long,
	url: 'https://open.spotify.com/track/1',
	duration: '200s',
	artists: [{ name: long, url: 'https://open.spotify.com/artist/1' }],
	album: { title: long, url: 'https://open.spotify.com/album/1', artists: [], cover_url: '' }
};
const account = { profile: everything.profile, admin: false, disabled: false, created_at: at };
const signedInAnswers: Record<string, object> = {
	'/v1/auth/refresh': {
		tokens: {
			access_token: 'access',
			access_token_expires_at: '2099-01-01T00:00:00Z',
			refresh_token: ''
		}
	},
	'/v1/me': { profile: everything.profile, admin: true, listened_count: 1 },
	'/v1/me/feed': {
		activities: [
			{ id: 'activity-1', happened_at: at, review },
			{ id: 'activity-2', happened_at: at, list }
		],
		next_page_token: ''
	},
	'/v1/me/listened': {
		releases: [{ release, listened_at: at, reviewed: true }],
		next_page_token: '',
		total_size: 1
	},
	'/v1/me/to-listen': {
		releases: [{ release, saved_at: at }],
		next_page_token: '',
		total_size: 1
	},
	'/v1/me/release-states': {
		states: [{ release_id: 'release-1', listened_at: at, marked: true, review }]
	},
	'/v1/me/lists': { lists: [{ list, item_id: 'item-1' }], next_page_token: '', total_size: 1 },
	'/v1/me/sessions': {
		sessions: [{ id: 'session-1', created_at: at, last_used_at: at, current: true }],
		next_page_token: '',
		total_size: 1
	},
	'/v1/me/spotify': { available: true, linked: true, linked_at: at },
	'/v1/me/spotify/plays': { recent: [{ track: spotifyTrack, played_at: at }] },
	'/v1/admin/ingest': {
		lag: [{ topic: long, messages: '4' }],
		sources: [{ source: long, releases: '5' }],
		retrying_count: 2,
		escalated_count: 3,
		lag_unavailable: false
	},
	'/v1/admin/scrape-jobs': { jobs: [], next_page_token: '', total_size: 0 },
	'/v1/admin/pending': { items: [pending], next_page_token: '', total_size: 1 },
	'/v1/admin/pending/filters': { sources: [long] },
	'/v1/admin/pending/pending-1': {
		item: pending,
		attempts: [{ attempted_at: at, error: long }],
		candidates: [],
		candidates_unavailable: false
	},
	'/v1/releases/release-1': { release: { ...release, musicbrainz } },
	'/v1/admin/releases/release-1/covers': { covers: [] },
	'/v1/admin/artists/artist-1/edits': { fields: ['ARTIST_FIELD_BIO'] },
	'/v1/admin/users': { users: [account], next_page_token: '', total_size: 1 },
	'/v1/admin/users/user-1': { user: account }
};

for (const path of [
	'/feed',
	'/listened',
	'/to-listen',
	'/settings',
	'/spotify',
	'/releases/release-1',
	'/reviews/review-1',
	'/lists/list-1',
	'/users/ann/lists',
	'/admin',
	'/admin/pending',
	'/admin/pending/pending-1',
	'/admin/metadata',
	'/admin/releases/release-1',
	'/admin/artists/artist-1',
	'/admin/tags',
	'/admin/tags/tag-1',
	'/admin/users',
	'/admin/users/user-1'
]) {
	test(`${path} passes the automatic checks for a signed-in admin`, async ({ page }) => {
		await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
		await page.route('**/v1/**', (route) =>
			route.fulfill({
				json: signedInAnswers[new URL(route.request().url()).pathname] ?? everything
			})
		);
		await page.setViewportSize({ width: 320, height: 640 });
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expect(page.getByText('Loading…')).toHaveCount(0);
		await expect(page.getByText('Something went wrong')).toHaveCount(0);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
		expect(await problems(page)).toEqual([]);
	});
}

test('every component passes the automatic checks', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/components');
	await expect(page.locator('#admin-Users')).toBeAttached();
	const found = await new AxeBuilder({ page })
		.include('main')
		.disableRules(['heading-order', 'landmark-unique'])
		.analyze();
	expect(found.violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
});
