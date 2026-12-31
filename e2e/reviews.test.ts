import { expect, test, type Page } from '@playwright/test';

const at = '2026-12-01T10:00:00Z';
const person = (name: string) => ({
	id: `user-${name.toLowerCase()}`,
	username: name.toLowerCase(),
	display_name: name,
	picture_url: ''
});
const review = (n: number, name: string, text: string) => ({
	id: `review-${n}`,
	user: person(name),
	release: {
		id: `release-${n}`,
		title: `Release ${n}`,
		artist_credits: [{ artist_id: 'artist-1', name: 'Björk', join_phrase: '' }],
		type: 'RELEASE_TYPE_ALBUM',
		disambiguation: '',
		edition_note: '',
		cover_url: ''
	},
	score: 60 + n,
	text_markdown: text,
	created_at: at,
	updated_at: at
});
const written = [
	review(1, 'Ann', 'A **cold** <img src=x onerror=alert(1)> album.'),
	review(2, 'Bob', ''),
	review(3, 'Ann', 'Warm.')
];

async function open(page: Page, path: string, reviews = written) {
	const calls: string[] = [];
	await page.route('**/v1/**', (route) => {
		const url = new URL(route.request().url());
		calls.push(url.pathname);
		const start = 2 * (Number(url.searchParams.get('page') ?? 1) - 1);
		const found = reviews.slice(start, start + 2);
		return route.fulfill({
			json: {
				reviews: found,
				releases: [],
				tags: [],
				review: reviews[0],
				next_page_token: start + 2 < reviews.length ? 'more' : '',
				total_size: reviews.length
			}
		});
	});
	await page.goto(path);
	return calls;
}

const menu = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const cards = (page: Page) => page.getByRole('list', { name: 'Reviews' }).getByRole('article');

test(
	'visitors open the reviews of everyone from the menu',
	{ tag: '@safari' },
	async ({ page }) => {
		const calls = await open(page, '/tags');
		await menu(page).getByRole('link', { name: 'Reviews' }).click();
		await expect(page).toHaveURL('/reviews');
		await expect(page).toHaveTitle(/^Reviews · /);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Reviews');
		await expect(menu(page).locator('[aria-current=page]')).toHaveText('Reviews');
		await expect(page.getByText('Showing 1 to 2 of 3')).toBeVisible();

		const first = cards(page).first();
		await expect(first).toContainText(/Theirs\s*61/);
		await expect(first.getByText('A cold album.')).toBeVisible();
		await expect(page.locator('[onerror]')).toHaveCount(0);
		for (const [name, address] of [
			['Release 1', '/releases/release-1'],
			['Björk', '/artists/artist-1'],
			['Ann', '/users/ann'],
			['See review of Release 1 by Ann', '/reviews/review-1']
		]) {
			await expect(first.getByRole('link', { name, exact: true })).toHaveAttribute('href', address);
		}
		const scored = cards(page).nth(1);
		await expect(scored).toContainText(/Theirs\s*62/);
		await expect(scored.locator('.excerpt')).toHaveCount(0);
		await expect(
			scored.getByRole('link', { name: 'See review of Release 2 by Bob' })
		).toHaveAttribute('href', '/reviews/review-2');

		await page.getByRole('button', { name: 'Next page' }).click();
		await expect(page.getByText('Showing 3 to 3 of 3')).toBeVisible();
		await expect(cards(page).getByRole('link', { name: 'Release 3', exact: true })).toBeVisible();
		await cards(page).getByRole('link', { name: 'See review of Release 3 by Ann' }).click();
		await expect(page).toHaveURL('/reviews/review-3');
		await expect(menu(page).locator('[aria-current=true]')).toHaveText('Reviews');
		expect(calls.filter((path) => path.startsWith('/v1/me') || path.includes('/admin/'))).toEqual(
			[]
		);
	}
);

test('without reviews the page says so', async ({ page }) => {
	await open(page, '/reviews', []);
	await expect(page.getByText('There are no reviews yet.')).toBeVisible();
	await expect(cards(page)).toHaveCount(0);
});

test.describe('on touch screens', () => {
	test.use({ hasTouch: true, isMobile: true });

	for (const width of [320, 360, 390, 430, 704, 768, 960, 1280]) {
		test(`the menu shows its current item at ${width} px`, { tag: '@safari' }, async ({ page }) => {
			await page.setViewportSize({ width, height: 700 });
			for (const [path, name] of [
				['/reviews', 'Reviews'],
				['/charts', 'Charts'],
				['/tags', 'Tags']
			]) {
				await open(page, path);
				await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
				await expect(menu(page).getByRole('link', { name })).toBeInViewport({ ratio: 0.95 });
			}
			await expect(menu(page).getByRole('link')).toHaveText([
				'New music',
				'Releases',
				'Reviews',
				'Charts',
				'Artists',
				'Labels',
				'Tags'
			]);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			const hidden = await page
				.locator('.site-header .sections')
				.evaluate((element) => element.scrollWidth - element.clientWidth);
			if (width >= 960) expect(hidden).toBe(0);
		});
	}
});
