import { expect, test, type Page } from '@playwright/test';
import { mock } from './mocks.ts';

const entry = (rank: number, title: string, average: number, count: number) => ({
	rank,
	average_score: average,
	review_count: count,
	release: {
		id: `release-${title}`,
		title,
		artist_credits: [{ artist_id: 'artist-1', name: 'Björk', join_phrase: '' }],
		type: 'RELEASE_TYPE_ALBUM',
		release_date: { year: 2020, month: 12, day: 21 },
		disambiguation: '',
		edition_note: '',
		cover_url: '',
		tags: [],
		average_score: average
	}
});

const charts: Record<string, ReturnType<typeof entry>[]> = {
	'CHART_KIND_ALBUM 2020': [
		entry(1, 'First', 92.5, 1234),
		entry(2, 'Second', 80, 2),
		entry(2, 'Also second', 80, 2),
		entry(4, 'Fourth', 80, 1)
	],
	'CHART_KIND_ALBUM 1997': [entry(1, 'Older', 71, 3)],
	'CHART_KIND_TRACK 2001': [entry(1, 'Song', 66, 1)]
};

async function open(page: Page, path: string, { signedIn = false, empty = false } = {}) {
	const calls: string[] = [];
	await mock(page, { signedIn });
	await page.route(/\/v1\/chart/, (route) => {
		const { pathname, searchParams, search } = new URL(route.request().url());
		calls.push(pathname + search);
		const kind = searchParams.get('kind');
		if (pathname === '/v1/chart-years') {
			const years = Object.keys(charts).filter((name) => name.startsWith(`${kind} `));
			return route.fulfill({
				json: { years: empty ? [] : years.map((name) => Number(name.split(' ')[1])) }
			});
		}
		const found = charts[`${kind} ${searchParams.get('year')}`] ?? [];
		const start = 3 * (Number(searchParams.get('page') ?? 1) - 1);
		return route.fulfill({
			json: {
				entries: found.slice(start, start + 3),
				next_page_token: start + 3 < found.length ? 'more' : '',
				total_size: found.length
			}
		});
	});
	await page.goto(path);
	return calls;
}

const menu = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const cards = (page: Page) => page.getByRole('list', { name: 'Chart' }).getByRole('article');
const year = (page: Page) => page.getByLabel('Year', { exact: true });

test('visitors open the charts of everyone from the menu', { tag: '@safari' }, async ({ page }) => {
	const mine: string[] = [];
	page.on('request', (request) => {
		if (/\/v1\/(me|admin|users)/.test(request.url())) mine.push(request.url());
	});
	await open(page, '/tags');
	await menu(page).getByRole('link', { name: 'Charts' }).click();
	await expect(page).toHaveURL('/charts');
	await expect(page).toHaveTitle(/^Charts · /);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Charts');
	await expect(menu(page).locator('[aria-current=page]')).toHaveText('Charts');

	await expect(year(page)).toHaveText('2020');
	await expect(cards(page).locator('.place')).toHaveText(['Rank 1', 'Rank 2', 'Rank 2']);
	await expect(cards(page).first().getByRole('term')).toHaveText(['Average', 'Scores']);
	await expect(cards(page).first().getByRole('definition')).toHaveText(['92.5', '1,234']);
	await expect(cards(page).first().getByRole('link', { name: 'First' })).toHaveAttribute(
		'href',
		'/releases/release-First'
	);
	await expect(page.getByText('Showing 1 to 3 of 4')).toBeVisible();
	await page.getByRole('button', { name: 'Next page' }).click();
	await expect(page.getByText('Showing 4 to 4 of 4')).toBeVisible();
	await expect(cards(page).locator('.place')).toHaveText(['Rank 4']);
	expect(mine).toEqual([]);
});

test('the kind and year of the charts are in the address', { tag: '@safari' }, async ({ page }) => {
	await open(page, '/charts');
	await year(page).click();
	await page.getByRole('option', { name: '1997' }).click();
	await expect(page).toHaveURL('/charts?kind=album&year=1997');
	await expect(cards(page).getByRole('link', { name: 'Older' })).toBeVisible();
	await page.getByRole('link', { name: 'Tracks', exact: true }).click();
	await expect(page).toHaveURL('/charts?kind=track');
	await expect(year(page)).toHaveText('2001');
	await expect(cards(page).getByRole('link', { name: 'Song' })).toBeVisible();
	await page.goBack();
	await expect(year(page)).toHaveText('1997');
	await expect(cards(page).getByRole('link', { name: 'Older' })).toBeVisible();
});

test('without scores the charts say so', async ({ page }) => {
	const calls = await open(page, '/charts', { empty: true });
	await expect(page.getByText('Nothing found.')).toBeVisible();
	await expect(year(page)).toHaveCount(0);
	expect(calls).toEqual(['/v1/chart-years?kind=CHART_KIND_ALBUM']);
	await page.goto('/charts?year=1950');
	await expect(page.getByText('Nothing found.')).toBeVisible();
	await expect(cards(page)).toHaveCount(0);
});

test.describe('on phones', () => {
	test.use({ hasTouch: true, isMobile: true });

	for (const width of [320, 390]) {
		test(`a chart fits at ${width} px`, { tag: '@safari' }, async ({ page }) => {
			await page.setViewportSize({ width, height: 700 });
			await open(page, '/charts', { signedIn: true });
			await expect(cards(page)).toHaveCount(3);
			await expect(menu(page).getByRole('link', { name: 'Charts' })).toBeInViewport({
				ratio: 0.95
			});
			const [first, second] = [
				(await cards(page).nth(0).boundingBox())!,
				(await cards(page).nth(1).boundingBox())!
			];
			expect(second.y).toBe(first.y);
			for (const term of await cards(page).first().getByRole('term').all()) {
				await expect(term).toBeVisible();
			}
			const place = (await cards(page).locator('.place').first().boundingBox())!;
			expect(place.y - first.y).toBeLessThan(first.width / 2);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		});
	}
});
