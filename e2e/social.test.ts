import { expect, test, type Page, type Route } from '@playwright/test';

const at = '2026-12-01T10:00:00Z';
const person = (name: string) => ({
	id: `user-${name.toLowerCase()}`,
	username: name.toLowerCase(),
	display_name: name,
	picture_url: ''
});
const bob = person('Bob');

const summary = (n: number) => ({
	id: `release-${n}`,
	title: `Release ${n}`,
	artist_credits: [],
	type: 'RELEASE_TYPE_ALBUM',
	disambiguation: '',
	edition_note: '',
	cover_url: ''
});
const review = (n: number, score: number) => ({
	id: `review-${n}`,
	user: bob,
	release: summary(n),
	score,
	text_markdown: `Words about ${n}`,
	created_at: at,
	updated_at: at
});
const statistics = (year: number) => ({
	review_count: 2,
	average_score: 72.5,
	artist_count: 1,
	scores: Array.from({ length: 10 }, (_, index) => ({
		lowest_score: index * 10,
		highest_score: index === 9 ? 100 : index * 10 + 9,
		review_count: index === 5 || index === 9 ? 1 : 0
	})),
	review_months: year
		? Array.from({ length: 12 }, (_, index) => ({
				period: index + 1,
				review_count: index === 11 ? 2 : 0,
				average_score: index === 11 ? 72.5 : 0
			}))
		: [],
	release_decades: [{ period: 1990, review_count: 2, average_score: 72.5 }],
	tags: [
		{
			tag: { id: 'tag-1', name: 'trip hop', release_count: 9 },
			review_count: 2,
			average_score: 72.5
		}
	],
	record_labels: [
		{
			record_label: { id: 'label-1', name: 'One Little Independent', release_count: 4 },
			review_count: 2,
			average_score: 72.5
		}
	],
	artists: [
		{
			artist: { id: 'artist-1', name: 'Björk', disambiguation: '', image_url: '' },
			review_count: 1,
			average_score: 95
		}
	],
	highest_reviews: [review(1, 95)],
	lowest_reviews: [review(2, 50)],
	years: [2026, 2024]
});
const nothing = {
	review_count: 0,
	artist_count: 0,
	scores: [],
	review_months: [],
	release_decades: [],
	tags: [],
	record_labels: [],
	artists: [],
	highest_reviews: [],
	lowest_reviews: [],
	years: [2026, 2024]
};

class Api {
	calls: string[] = [];

	answer = async (route: Route) => {
		const request = route.request();
		const url = new URL(request.url());
		this.calls.push(`${request.method()} ${url.pathname}${url.search}`);
		const found = this.#find(`${request.method()} ${url.pathname}`, url.searchParams);
		if (found) return route.fulfill({ json: found });
		await route.fulfill({ status: 404, json: { code: 5, message: 'not found', details: [] } });
	};

	#find(call: string, query: URLSearchParams): object | undefined {
		switch (call) {
			case 'GET /v1/usernames/bob':
				return {
					profile: {
						...bob,
						bio: '',
						review_count: 0,
						list_count: 0,
						follower_count: 0,
						following_count: 0
					}
				};
			case 'GET /v1/users/user-bob/reviews':
				return { reviews: [], next_page_token: '', total_size: 0 };
			case 'GET /v1/users/user-bob/statistics': {
				const year = Number(query.get('year') ?? 0);
				return year === 2019 ? nothing : statistics(year);
			}
		}
	}
}

async function open(page: Page, path: string) {
	const api = new Api();
	await page.route('**/v1/**', api.answer);
	await page.goto(path);
	return api;
}

test('statistics cover all time or one year', async ({ page }) => {
	const api = await open(page, '/users/bob');
	await page.getByRole('link', { name: 'Statistics' }).click();
	await expect(page.getByRole('heading', { name: 'Statistics' })).toBeVisible();
	await expect(page.getByText('Listened marks are private')).toBeVisible();
	await expect(page.getByRole('table', { name: 'Scores' }).getByRole('row')).toHaveCount(11);
	await expect(page.getByRole('row', { name: '90 to 100 1' })).toBeVisible();
	await expect(page.getByRole('row', { name: '1990s 2 72.5' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'trip hop 2 72.5' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'One Little Independent 2 72.5' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'Björk 1 95' })).toBeVisible();
	await expect(page.getByRole('table', { name: 'Months' })).toHaveCount(0);
	await expect(page.getByRole('list', { name: 'Highest scores' })).toContainText('Release 1');
	await expect(page.getByRole('list', { name: 'Lowest scores' })).toContainText('Release 2');

	const period = page.getByLabel('Period', { exact: true });
	await expect(period).toHaveText('All time');
	await period.press('Enter');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('option', { name: '2024' })).toHaveAttribute('data-highlighted', '');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/users/bob/statistics?year=2024');
	await expect(page.getByRole('heading', { name: 'Year in review: 2024' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'December 2024 2 72.5' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'January 2024 0 None' })).toBeVisible();
	await expect(period).toHaveText('2024');
	await expect(period).toBeFocused();
	await page.goBack();
	await expect(page.getByRole('heading', { name: 'Statistics' })).toBeVisible();
	expect(api.calls.filter((call) => call.includes('statistics'))).toEqual([
		'GET /v1/users/user-bob/statistics',
		'GET /v1/users/user-bob/statistics?year=2024'
	]);
});

test('a year without reviews says so, and a wrong year means all time', async ({ page }) => {
	await open(page, '/users/bob/statistics?year=2019');
	await expect(page.getByText('No reviews in 2019.')).toBeVisible();
	await expect(page.getByRole('table')).toHaveCount(0);
	await page.goto('/users/bob/statistics?year=soon');
	await expect(page.getByRole('heading', { name: 'Statistics' })).toBeVisible();
	await expect(page.getByRole('table', { name: 'Scores' })).toBeVisible();
});
