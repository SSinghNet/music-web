import { expect, test, type Locator, type Page } from '@playwright/test';
import { mock } from './mocks.ts';

const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 900 };

async function openHeld(page: Page, path: string, signedIn = false) {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await mock(page, { signedIn, text: 'Sample' });
	await page.route('**/v1/**', async (route) => {
		if (!route.request().url().includes('/auth/')) await held;
		await route.fallback();
	});
	await page.goto(path);
	return release;
}

const top = async (of: Locator) => (await of.boundingBox())!.y;
const footer = (page: Page) => page.getByRole('contentinfo');

for (const [name, viewport] of Object.entries({ phone, desktop })) {
	test.describe(name, () => {
		test.use({ viewport });

		for (const [path, blank, real] of [
			['/releases', '.card', '.release-card .panel'],
			['/new-music', '.card', '.release-card .panel'],
			['/search?q=a', '.card', '.release-card .panel'],
			['/reviews', '.card', '.release-card .panel'],
			['/charts', '.card', '.release-card .panel'],
			['/artists', '.card', '.artist-card'],
			['/labels', '.line', '.counted-item'],
			['/tags', '.line', '.counted-item'],
			['/tags/tag-1', '.card', '.release-card .panel'],
			['/artists/artist-1', '.blank-header', '.artist-header'],
			['/labels/label-1', '.blank-header', '.record-label-header'],
			['/releases/release-1', '.blank-release', '.release-header'],
			['/reviews/review-1', '.blank-header', '.review-header'],
			['/lists/list-1', '.blank-header', '.list-header'],
			['/users/ann', '.blank-header', '.profile-header']
		] as const) {
			test(`${path} comes in where its placeholder was`, async ({ page }) => {
				const release = await openHeld(page, path);
				const before = await top(page.locator(`.pending ${blank}`).first());
				expect(await top(footer(page))).toBeGreaterThanOrEqual(viewport.height);
				await expect(page.getByText('Loading…').first()).toBeAttached();
				release();
				await expect(page.locator(real).first()).toBeVisible();
				await expect(page.locator('.pending')).toHaveCount(0);
				expect(Math.abs((await top(page.locator(real).first())) - before)).toBeLessThanOrEqual(3);
			});
		}
	});
}

test('your own pages share one row of tabs', async ({ page }) => {
	await mock(page, { signedIn: true, text: 'Sample' });
	await page.goto('/to-listen');
	const tabs = page.getByRole('navigation', { name: 'Your pages' });
	for (const [name, path] of [
		['Listened', '/listened'],
		['Statistics', '/users/ann/statistics'],
		['Reviews', '/users/ann'],
		['To listen', '/to-listen']
	]) {
		await tabs.getByRole('link', { name, exact: true }).click();
		await expect(page).toHaveURL(path);
		await expect(tabs.locator('[aria-current="page"]')).toHaveText(name);
		await expect(tabs.getByRole('link')).toHaveCount(6);
	}
});

test('visitors see only the public pages of a profile', async ({ page }) => {
	await mock(page, { text: 'Sample' });
	await page.goto('/users/ann');
	const tabs = page.getByRole('navigation', { name: 'Profile' });
	await expect(tabs.getByRole('link')).toHaveText([
		'Reviews (1)',
		'Lists (1)',
		'Charts',
		'Statistics'
	]);
});

test('search links jump to each kind of result', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 500 });
	await mock(page, { text: 'Sample' });
	await page.goto('/search?q=a');
	const kinds = page.getByRole('navigation', { name: 'Search results' });
	await kinds.getByRole('link', { name: /^Lists/ }).click();
	await expect(page).toHaveURL('/search?q=a#lists');
	await expect(page.getByRole('heading', { name: 'Lists' })).toBeInViewport();
	await expect(page.getByRole('heading', { name: 'Releases' })).not.toBeInViewport();
});

test('a review belongs to the reviews', async ({ page }) => {
	await mock(page, { text: 'Sample' });
	await page.goto('/reviews/review-1');
	const sections = page.getByRole('navigation', { name: 'Main' });
	await expect(sections.locator('[aria-current]')).toHaveText('Reviews');
	const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
	await trail.getByRole('link', { name: 'Reviews', exact: true }).click();
	await expect(page).toHaveURL('/reviews');
	await expect(sections.locator('[aria-current=page]')).toHaveText('Reviews');
});

test('a label is described like an artist', async ({ page }) => {
	await mock(page, { text: 'Sample' });
	await page.goto('/labels/label-1');
	const about = page.getByRole('region', { name: 'About' });
	await expect(about).toContainText('A label from London.');
	await expect(about.getByRole('link', { name: 'Source' })).toHaveAttribute(
		'href',
		'https://example.com/label'
	);
});
