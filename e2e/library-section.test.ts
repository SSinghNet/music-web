import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { answersWith, mock } from './mocks.ts';

const tabs = [
	['To listen', '/library/to-listen', 'To listen'],
	['Listened', '/library/listened', 'Listened'],
	['Reviews', '/library/reviews', 'Your reviews'],
	['Lists', '/library/lists', 'Your lists'],
	['Stats', '/library/stats', 'Your stats'],
	['Spotify', '/library/spotify', 'Spotify']
] as const;

const library = (page: Page) => page.getByRole('navigation', { name: 'Library' });
const main = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const heading = (page: Page) => page.getByRole('heading', { level: 1 });

test(
	'the library opens from the main menu and has six tabs',
	{ tag: '@safari' },
	async ({ page }) => {
		await mock(page, { signedIn: true, text: 'Sample' });
		await page.goto('/releases');
		await main(page).getByRole('link', { name: 'Library' }).click();
		await expect(page).toHaveURL('/library/to-listen');
		await expect(library(page).getByRole('link')).toHaveText(tabs.map(([name]) => name));
		for (const [name, path, title] of tabs) {
			await library(page).getByRole('link', { name, exact: true }).click();
			await expect(page).toHaveURL(path);
			await expect(heading(page)).toHaveText(title);
			await expect(page).toHaveTitle(new RegExp(`^${title} `));
			await expect(library(page).locator('[aria-current="page"]')).toHaveText(name);
			await expect(main(page).locator('[aria-current]')).toHaveText('Library');
		}
	}
);

test('each tab shows what belongs to the person', { tag: '@safari' }, async ({ page }) => {
	const asked: string[] = [];
	await mock(page, { signedIn: true, text: 'Sample' });
	page.on('request', (request) => asked.push(new URL(request.url()).pathname));
	for (const [path, list] of [
		['/library/to-listen', 'Releases to listen to'],
		['/library/listened', 'Listened releases'],
		['/library/reviews', 'Reviews'],
		['/library/lists', 'Lists'],
		['/library/spotify', 'Recent plays']
	]) {
		await page.goto(path);
		await expect(page.getByRole('list', { name: list }).getByRole('article')).toHaveCount(1);
	}
	await page.goto('/library/stats?year=2024');
	await expect(page.getByRole('heading', { name: 'Year in review: 2024' })).toBeVisible();
	await page.getByRole('combobox', { name: 'Period' }).click();
	await page.getByRole('option', { name: 'All time' }).click();
	await expect(page).toHaveURL(/\/library\/stats(\?year=all)?$/);
	await expect(page.getByRole('heading', { name: 'Statistics' })).toBeVisible();
	const { id } = answersWith('Sample').everything.profile;
	for (const kind of ['reviews', 'lists', 'statistics']) {
		expect(asked).toContain(`/v1/users/${id}/${kind}`);
	}
});

for (const [from, to] of [
	['/library', '/library/to-listen'],
	['/to-listen', '/library/to-listen'],
	['/to-listen?a=1&b=x%20y', '/library/to-listen?a=1&b=x%20y'],
	['/listened?page=2', '/library/listened?page=2'],
	['/spotify?from=mail', '/library/spotify?from=mail']
]) {
	test(`${from} leads to ${to}`, { tag: '@safari' }, async ({ page }) => {
		await mock(page, { signedIn: true, text: 'Sample' });
		await page.goto('/releases');
		await page.goto(from);
		await expect(page).toHaveURL(to);
		await expect(library(page).locator('[aria-current="page"]')).toHaveCount(1);
		await page.goBack();
		await expect(page).toHaveURL('/releases');
	});
}

test('a visitor is asked to sign in and comes back', { tag: '@safari' }, async ({ page }) => {
	await mock(page, { text: 'Sample' });
	await page.goto('/library');
	await expect(page).toHaveURL('/library/to-listen');
	await expect(library(page)).toHaveCount(0);
	await expect(main(page).getByRole('link', { name: 'Library' })).toHaveCount(0);
	for (const [, path, title] of tabs) {
		await page.goto(path);
		await expect(heading(page)).toHaveText(title);
		await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toHaveAttribute(
			'href',
			`/sign-in?next=${encodeURIComponent(path)}`
		);
	}
});

test('an old address keeps its query through signing in', { tag: '@safari' }, async ({ page }) => {
	await mock(page, { text: 'Sample' });
	await page.goto('/listened?page=2');
	await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toHaveAttribute(
		'href',
		`/sign-in?next=${encodeURIComponent('/library/listened?page=2')}`
	);
});

test('the account menu keeps only the account', { tag: '@safari' }, async ({ page }) => {
	await mock(page, { signedIn: true, text: 'Sample' });
	await page.goto('/releases');
	await page.getByRole('banner').getByRole('button', { name: 'Sample' }).click();
	await expect(page.getByRole('menuitem')).toHaveText(['Profile', 'Settings', 'Admin', 'Sign out']);
});

test(
	'a list is created in the library and opened from it',
	{ tag: '@safari' },
	async ({ page }) => {
		await mock(page, { signedIn: true, text: 'Sample' });
		const { list, profile } = answersWith('Sample').everything;
		const lists = [list];
		await page.route(`**/v1/users/${profile.id}/lists?*`, (route) =>
			route.fulfill({ json: { lists, next_page_token: '', total_size: lists.length } })
		);
		await page.route('**/v1/lists', (route) => {
			lists.push({ ...list, ...route.request().postDataJSON(), id: 'list-2' });
			return route.fulfill({ json: { list: lists[1] } });
		});
		await page.goto('/library/lists');
		await page.getByRole('button', { name: 'New list' }).click();
		const form = page.getByRole('form', { name: 'New list' });
		await form.getByLabel('Name').fill('Spring');
		await form.getByRole('button', { name: 'Create list' }).click();
		await expect(form).toBeHidden();
		await expect(page).toHaveURL('/library/lists');
		await expect(page.getByText('List created.')).toBeVisible();
		await expect(page.getByRole('link', { name: 'Spring' })).toHaveAttribute(
			'href',
			'/lists/list-2'
		);

		await page.goto('/lists/list-1');
		const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
		await expect(trail.getByRole('link')).toHaveText(['Library', 'Lists']);
		await trail.getByRole('link', { name: 'Lists' }).click();
		await expect(page).toHaveURL('/library/lists');
	}
);

test('a visitor goes back from a list to its owner', async ({ page }) => {
	await mock(page, { text: 'Sample' });
	await page.goto('/lists/list-1');
	const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
	await expect(trail.getByRole('link')).toHaveText(['Sample', 'Lists']);
	await expect(trail.getByRole('link', { name: 'Lists' })).toHaveAttribute(
		'href',
		'/users/ann/lists'
	);
});

test('your own profile shows the pages visitors see', async ({ page }) => {
	await mock(page, { signedIn: true, text: 'Sample' });
	await page.goto('/users/ann');
	const profile = page.getByRole('navigation', { name: 'Profile' });
	await expect(profile.getByRole('link')).toHaveText(['Reviews', 'Lists', 'Charts', 'Statistics']);
});

for (const width of [320, 390]) {
	test.describe(`${width} pixels wide`, () => {
		test.use({ viewport: { width, height: 844 }, hasTouch: true });

		for (const [name, path] of tabs) {
			test(`${path} fits and can be used`, { tag: '@safari' }, async ({ page }) => {
				await mock(page, { signedIn: true, text: 'Sample' });
				await page.goto(path);
				await expect(page.getByText('Loading…')).toHaveCount(0);
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
				for (const [label] of tabs) {
					await expect(
						library(page).getByRole('link', { name: label, exact: true })
					).toBeInViewport({ ratio: 1 });
				}
				await expect(library(page).locator('[aria-current="page"]')).toHaveText(name);
				await expect(main(page).getByRole('link', { name: 'Library' })).toBeInViewport({
					ratio: 0.95
				});
				const { violations } = await new AxeBuilder({ page })
					.options({ rules: { 'target-size': { enabled: true }, region: { enabled: false } } })
					.analyze();
				expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
			});
		}
	});
}

for (const [name, path] of tabs) {
	test(`the tabs hold their place while ${name} loads`, { tag: '@safari' }, async ({ page }) => {
		await mock(page, { signedIn: true, text: 'Sample' });
		let release = () => {};
		const held = new Promise<void>((resolve) => (release = resolve));
		await page.route('**/v1/me', async (route) => {
			await held;
			await route.fallback();
		});
		await page.goto(path);
		await expect(library(page).locator('[aria-current="page"]')).toHaveText(name);
		const before = [await library(page).boundingBox(), await heading(page).boundingBox()];
		release();
		await expect(page.getByRole('banner').getByRole('button', { name: 'Sample' })).toBeVisible();
		await expect(page.getByText('Loading…')).toHaveCount(0);
		expect([await library(page).boundingBox(), await heading(page).boundingBox()]).toEqual(before);
	});
}

for (const text of ['Sample', 'A name that is much too long for the header']) {
	for (const width of [768, 960, 1024, 1055, 1056, 1100, 1280]) {
		test(
			`the header of an admin called ${text} fits at ${width} px`,
			{ tag: '@safari' },
			async ({ page }) => {
				await page.setViewportSize({ width, height: 700 });
				await mock(page, { signedIn: true, text });
				await page.goto('/library/lists');
				await expect(page.getByRole('button', { name: 'New list' })).toBeVisible();
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
				expect((await page.getByRole('banner').boundingBox())!.height).toBeLessThan(64);
				await expect(main(page).getByRole('link', { name: 'Library' })).toBeInViewport({
					ratio: 0.95
				});
			}
		);
	}
}
