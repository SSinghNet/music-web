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

type Options = { signedIn?: boolean; empty?: boolean; today?: string };

async function open(
	page: Page,
	path: string,
	{ signedIn = false, empty = false, today = '2020-06-15T12:00:00Z' }: Options = {}
) {
	const calls: string[] = [];
	await page.clock.setFixedTime(today);
	await mock(page, { signedIn });
	await page.route(/\/v1\/(users\/[^/]+\/)?chart/, (route) => {
		const { pathname, searchParams, search } = new URL(route.request().url());
		calls.push(pathname + search);
		const kind = searchParams.get('kind');
		if (pathname.endsWith('/chart-years')) {
			const years = Object.keys(charts).filter((name) => name.startsWith(`${kind} `));
			return route.fulfill({
				json: { years: empty ? [] : years.map((name) => Number(name.split(' ')[1])) }
			});
		}
		const found = (!empty && charts[`${kind} ${searchParams.get('year')}`]) || [];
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
	await expect(year(page)).toHaveText('2020');
	await expect(page.getByText('Nothing found.')).toBeVisible();
	await year(page).click();
	await expect(page.getByRole('option')).toHaveText(['2020', '2001']);
	await page.getByRole('option', { name: '2001' }).click();
	await expect(page).toHaveURL('/charts?kind=track&year=2001');
	await expect(cards(page).getByRole('link', { name: 'Song' })).toBeVisible();
	await page.goBack();
	await expect(year(page)).toHaveText('2020');
	await page.goBack();
	await expect(year(page)).toHaveText('1997');
	await expect(cards(page).getByRole('link', { name: 'Older' })).toBeVisible();
});

for (const [kind, api, years] of [
	['album', 'CHART_KIND_ALBUM', ['2027', '2020', '1997']],
	['track', 'CHART_KIND_TRACK', ['2027', '2001']]
] as const) {
	test(`a new year opens on itself for ${kind}s`, { tag: '@safari' }, async ({ page }) => {
		const calls = await open(page, `/charts?kind=${kind}`, { today: '2027-01-01T00:00:00Z' });
		await expect(page.getByText('Nothing found.')).toBeVisible();
		await expect(cards(page)).toHaveCount(0);
		await expect(year(page)).toHaveText('2027');
		expect(calls.toSorted()).toEqual([
			`/v1/chart-years?kind=${api}`,
			`/v1/charts?kind=${api}&year=2027&page=1`
		]);
		await year(page).click();
		await expect(page.getByRole('option')).toHaveText(years);
		await page.getByRole('option', { name: years[1] }).click();
		await expect(page).toHaveURL(`/charts?kind=${kind}&year=${years[1]}`);
		await expect(cards(page).first()).toBeVisible();
		await year(page).click();
		await expect(page.getByRole('option')).toHaveText(years);
	});
}

test.describe('west of UTC', () => {
	test.use({ timezoneId: 'America/New_York' });

	test('the year is that of the viewer', async ({ page }) => {
		await open(page, '/charts', { today: '2027-01-01T03:00:00Z' });
		await expect(year(page)).toHaveText('2026');
	});
});

test('the chosen year loads before the years do', async ({ page }) => {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route('**/v1/tags*', (route) => route.fulfill({ json: { tags: [] } }));
	await open(page, '/tags');
	await page.route('**/v1/chart-years*', async (route) => {
		await held;
		await route.fallback();
	});
	await menu(page).getByRole('link', { name: 'Charts' }).click();
	await expect(cards(page)).toHaveCount(3);
	await expect(year(page)).toHaveCount(0);
	const before = (await cards(page).first().boundingBox())!;
	release();
	await expect(year(page)).toHaveText('2020');
	expect((await cards(page).first().boundingBox())!.y).toBe(before.y);
});

test('a year in the address wins', { tag: '@safari' }, async ({ page }) => {
	await open(page, '/charts?year=1997', { today: '2027-01-01T00:00:00Z' });
	await expect(year(page)).toHaveText('1997');
	await expect(cards(page).getByRole('link', { name: 'Older' })).toBeVisible();
});

test('without scores the charts say so', async ({ page }) => {
	await open(page, '/charts', { empty: true });
	await expect(page.getByText('Nothing found.')).toBeVisible();
	await expect(year(page)).toHaveText('2020');
	await page.goto('/charts?year=1950');
	await expect(page.getByText('Nothing found.')).toBeVisible();
	await expect(year(page)).toHaveText('1950');
	await expect(cards(page)).toHaveCount(0);
});

test('profile charts open on their newest year', { tag: '@safari' }, async ({ page }) => {
	const today = '2027-01-01T00:00:00Z';
	await open(page, '/users/ann/charts', { today });
	await expect(year(page)).toHaveText('2020');
	await expect(cards(page).getByRole('link', { name: 'First' })).toBeVisible();
	await year(page).click();
	await expect(page.getByRole('option')).toHaveText(['2020', '1997']);
	await page.goto('/users/ann/charts?kind=track');
	await expect(year(page)).toHaveText('2001');
});

test('profile charts without scores have no year', async ({ page }) => {
	const calls = await open(page, '/users/ann/charts', { empty: true });
	await expect(page.getByText('Nothing found.')).toBeVisible();
	await expect(year(page)).toHaveCount(0);
	expect(calls).toEqual([expect.stringMatching(/chart-years\?kind=CHART_KIND_ALBUM$/)]);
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
