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

test('every component passes the automatic checks', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/components');
	await expect(page.locator('#admin-Users')).toBeAttached();
	const found = await new AxeBuilder({ page })
		.include('main')
		.disableRules([
			'heading-order',
			'landmark-unique',
			'empty-table-header',
			'label-content-name-mismatch'
		])
		.analyze();
	expect(found.violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
});
