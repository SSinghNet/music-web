import { readFile } from 'node:fs/promises';
import { expect, test, type Page, type Route } from '@playwright/test';

const at = '2026-12-01T10:00:00Z';
const person = (name: string) => ({
	id: `user-${name.toLowerCase()}`,
	username: name.toLowerCase(),
	display_name: name,
	picture_url: ''
});
const ann = person('Ann');
const bob = person('Bob');
const cat = person('Cat');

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
const list = {
	id: 'list-1',
	user: bob,
	name: 'Winter',
	description: '',
	item_count: 2,
	cover_urls: []
};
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
	artists: [],
	highest_reviews: [],
	lowest_reviews: [],
	years: [2026, 2024]
};

class Api {
	calls: string[] = [];
	following = false;
	activities: object[] = [];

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
			case 'POST /v1/auth/refresh':
				return {
					tokens: {
						access_token: 'token',
						access_token_expires_at: '2099-01-01T00:00:00Z',
						refresh_token: ''
					}
				};
			case 'GET /v1/me':
				return { profile: this.#profile(ann), admin: false };
			case 'GET /v1/usernames/ann':
				return { profile: this.#profile(ann) };
			case 'GET /v1/usernames/bob':
				return { profile: this.#profile(bob) };
			case 'GET /v1/users/user-ann/reviews':
			case 'GET /v1/users/user-bob/reviews':
				return { reviews: [], next_page_token: '', total_size: 0 };
			case 'GET /v1/me/following/user-bob':
				return { following: this.following, followed_by: true };
			case 'PUT /v1/me/following/user-bob':
				this.following = true;
				return {};
			case 'DELETE /v1/me/following/user-bob':
				this.following = false;
				return {};
			case 'GET /v1/users/user-bob/followers': {
				const users = this.following ? [ann, cat] : [cat];
				return { users, next_page_token: '', total_size: users.length };
			}
			case 'GET /v1/users/user-bob/following':
				return query.get('page') === '2'
					? { users: [cat], next_page_token: '', total_size: 2 }
					: { users: [ann], next_page_token: 'more', total_size: 2 };
			case 'GET /v1/me/sessions':
				return { sessions: [], next_page_token: '', total_size: 0 };
			case 'GET /v1/me/feed':
				return query.get('page_token') === 'cursor/+='
					? { activities: this.activities.slice(1), next_page_token: '' }
					: {
							activities: this.activities.slice(0, 1),
							next_page_token: this.activities.length > 1 ? 'cursor/+=' : ''
						};
			case 'GET /v1/users/user-bob/statistics': {
				const year = Number(query.get('year') ?? 0);
				return year === 2019 ? nothing : statistics(year);
			}
		}
	}

	#profile(user: typeof ann) {
		return {
			...user,
			bio: '',
			review_count: 0,
			list_count: 0,
			follower_count: this.following ? 2 : 1,
			following_count: 2
		};
	}
}

async function open(page: Page, path: string, { signedIn = false } = {}) {
	const api = new Api();
	await page.route('**/v1/**', api.answer);
	if (signedIn) {
		await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-ann'));
	}
	await page.goto(path);
	return api;
}

const main = (page: Page) => page.getByRole('main');

test('someone signed in follows and unfollows from a profile', async ({ page }) => {
	const api = await open(page, '/users/bob/followers', { signedIn: true });
	const followers = page.getByRole('list', { name: 'Followers' });
	await expect(page.getByText('Follows you')).toBeVisible();
	await expect(page.getByRole('link', { name: '1 follower', exact: true })).toBeVisible();
	await expect(followers.getByRole('article')).toHaveCount(1);

	await page.getByRole('button', { name: 'Follow', exact: true }).click();
	await expect(page.getByRole('link', { name: '2 followers' })).toBeVisible();
	await expect(followers.getByRole('link', { name: 'Ann' })).toBeVisible();

	await page.getByRole('button', { name: 'Unfollow' }).click();
	await expect(page.getByRole('link', { name: '1 follower', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeVisible();
	expect(api.calls.filter((call) => /^(PUT|DELETE)/.test(call))).toEqual([
		'PUT /v1/me/following/user-bob',
		'DELETE /v1/me/following/user-bob'
	]);
});

test('a failed follow says so and changes nothing', async ({ page }) => {
	await open(page, '/users/bob', { signedIn: true });
	await page.route('**/v1/me/following/user-bob', (route) =>
		route.request().method() === 'PUT'
			? route.fulfill({ status: 503, body: 'busy' })
			: route.fallback()
	);
	await page.getByRole('button', { name: 'Follow', exact: true }).click();
	await expect(main(page).getByRole('alert')).toContainText('could not answer');
	await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeVisible();
});

test('nobody follows themselves', async ({ page }) => {
	const api = await open(page, '/users/ann', { signedIn: true });
	await expect(page.getByRole('link', { name: '2 following' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Ann' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Follow', exact: true })).toHaveCount(0);
	expect(api.calls.filter((call) => call.includes('/v1/me/following'))).toEqual([]);
});

test('follows are public and paged', async ({ page }) => {
	const api = await open(page, '/users/bob');
	await page.getByRole('link', { name: '2 following' }).click();
	await expect(page).toHaveURL('/users/bob/following');
	await expect(page.getByText('Showing 1 to 1 of 2')).toBeVisible();
	await page.getByRole('button', { name: 'Next page' }).click();
	await page.getByRole('list', { name: 'Following' }).getByRole('link', { name: 'Cat' }).waitFor();
	await expect(page.getByRole('button', { name: 'Follow', exact: true })).toHaveCount(0);
	expect(api.calls.filter((call) => call.includes('/v1/me'))).toEqual([]);
});

test('the feed shows reviews and lists, one page at a time', async ({ page }) => {
	const api = await open(page, '/', { signedIn: true });
	api.activities = [
		{ id: 'review-1', happened_at: at, review: review(1, 60) },
		{ id: 'list-1', happened_at: at, list }
	];
	await page.getByRole('button', { name: 'Ann' }).click();
	await page.getByRole('menuitem', { name: 'Feed' }).click();
	const feed = page.getByRole('list', { name: 'Feed' });
	await expect(feed.getByRole('link', { name: 'Release 1' })).toBeVisible();
	await feed.getByRole('button', { name: 'Reviewed: details of Release 1' }).click();
	await expect(page.getByRole('dialog').getByRole('article')).toContainText('Score 60');
	await expect(page.getByRole('dialog').getByRole('link', { name: 'Open review' })).toBeVisible();
	await expect(page.getByRole('dialog').getByText('Words about 1')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(feed.getByText('reviewed this').first()).toBeVisible();
	await expect(feed.getByText('Words about 1')).toHaveCount(0);
	await expect(page.getByText(/^Showing/)).toHaveCount(0);
	await page.getByRole('button', { name: 'Next page' }).click();
	await expect(feed.getByRole('link', { name: 'Winter' })).toBeVisible();
	await expect(feed.getByText('made this list')).toBeVisible();
	await expect(feed.getByText('December 1, 2026')).toHaveCount(1);
	await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled();
});

test('an empty feed says how to find people', async ({ page }) => {
	await open(page, '/feed', { signedIn: true });
	await expect(page.getByText('There is nothing here yet.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'a release', exact: true })).toHaveAttribute(
		'href',
		'/releases'
	);
});

test('the feed needs sign-in', async ({ page }) => {
	const api = await open(page, '/feed');
	await expect(page.getByText('to see this.')).toBeVisible();
	expect(api.calls).toEqual([]);
});

test('statistics cover all time or one year', async ({ page }) => {
	const api = await open(page, '/users/bob');
	await page.getByRole('link', { name: 'Statistics' }).click();
	await expect(page.getByRole('heading', { name: 'Statistics' })).toBeVisible();
	await expect(page.getByText('Listened marks are private')).toBeVisible();
	await expect(page.getByRole('table', { name: 'Scores' }).getByRole('row')).toHaveCount(11);
	await expect(page.getByRole('row', { name: '90 to 100 1' })).toBeVisible();
	await expect(page.getByRole('row', { name: '1990s 2 72.5' })).toBeVisible();
	await expect(page.getByRole('row', { name: 'trip hop 2 72.5' })).toBeVisible();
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

test('settings downloads a CSV file, or says why not', async ({ page }) => {
	await open(page, '/settings', { signedIn: true });
	const content = 'title,score\n"Hüsker, Dü",90\n';
	await page.route('**/v1/me/export?*', (route) =>
		new URL(route.request().url()).searchParams.get('kind') === 'EXPORT_KIND_REVIEWS'
			? route.fulfill({
					json: {
						file_name: 'reviews-2026-12-27.csv',
						content_type: 'text/csv; charset=utf-8',
						content
					}
				})
			: route.fulfill({
					status: 400,
					json: { code: 9, message: 'this is too much to export at once', details: [] }
				})
	);
	const downloading = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Download reviews' }).click();
	const file = await downloading;
	expect(file.suggestedFilename()).toBe('reviews-2026-12-27.csv');
	expect(await readFile(await file.path(), 'utf8')).toBe(content);

	await page.getByRole('button', { name: 'Download lists' }).click();
	await expect(main(page).getByRole('alert')).toHaveText('This is too much to export at once.');
});
