import { expect, test, type Page } from '@playwright/test';
import { answersWith, mock } from './mocks.ts';

type Who = { admin?: boolean; name?: string; ownReview?: boolean };

async function signIn(page: Page, { admin = true, name = 'Pop', ownReview = true }: Who = {}) {
	await mock(page, { signedIn: true, text: 'Pop' });
	const { everything } = answersWith('Pop');
	const profile = { ...everything.profile, display_name: name };
	await page.route('**/v1/me', (route) => route.fulfill({ json: { profile, admin } }));
	if (ownReview) return;
	const review = { ...everything.review, user: { ...everything.review.user, id: 'user-2' } };
	await page.route('**/v1/reviews/review-1', (route) => route.fulfill({ json: { review } }));
}

const toggle = (page: Page) =>
	page.getByRole('banner').getByRole('button', { name: 'Admin options' });
const account = (page: Page) =>
	page.getByRole('banner').getByRole('navigation', { name: 'Account' }).getByRole('button');
const adminItem = (page: Page) => page.getByRole('menuitem', { name: 'Admin', exact: true });
const removeReview = (page: Page) => page.getByRole('button', { name: /^Remove review/ });

const publicOptions = [
	['/releases/release-1', 'link', 'Edit this release'],
	['/releases/release-1', 'button', 'Remove review'],
	['/reviews/review-1', 'button', 'Remove review'],
	['/artists/artist-1', 'link', 'Edit this artist'],
	['/labels/label-1', 'link', 'Edit this label']
] as const;

for (const [path, role, name] of publicOptions) {
	test(`"${name}" on ${path} follows the switch`, { tag: '@safari' }, async ({ page }) => {
		await signIn(page, { ownReview: false });
		await page.goto(path);
		const option = page.getByRole(role, { name });
		await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
		await expect(option).toBeVisible();
		await toggle(page).click();
		await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
		await expect(option).toHaveCount(0);
		await toggle(page).click();
		await expect(option).toBeVisible();
	});
}

test(
	'the choice stays after a reload and hides the admin pages in the menu',
	{ tag: '@safari' },
	async ({ page }) => {
		await signIn(page);
		await page.goto('/releases/release-1');
		await account(page).click();
		await expect(adminItem(page)).toBeVisible();
		await page.keyboard.press('Escape');
		await toggle(page).click();
		await page.reload();
		await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
		await expect(page.getByRole('link', { name: 'Edit this release' })).toHaveCount(0);
		await account(page).click();
		await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeVisible();
		await expect(adminItem(page)).toHaveCount(0);
		await page.keyboard.press('Escape');
		await toggle(page).click();
		await page.reload();
		await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
		await expect(page.getByRole('link', { name: 'Edit this release' })).toBeVisible();
	}
);

test('your own review can still be edited', { tag: '@safari' }, async ({ page }) => {
	await signIn(page);
	await page.goto('/releases/release-1');
	const edit = page.getByRole('button', { name: 'Edit your review' });
	await expect(edit).toBeVisible();
	await toggle(page).click();
	await expect(removeReview(page)).toHaveCount(0);
	await expect(edit).toBeVisible();
	await page.goto('/reviews/review-1');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
	await expect(edit).toBeVisible();
});

test('the admin pages keep working when hidden', { tag: '@safari' }, async ({ page }) => {
	await signIn(page);
	await page.goto('/admin/reviews');
	await expect(removeReview(page)).toBeVisible();
	await toggle(page).click();
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
	await expect(page).toHaveURL('/admin/reviews');
	await expect(removeReview(page)).toBeVisible();
	await page.reload();
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
	await expect(removeReview(page)).toBeVisible();
	await expect(page.getByRole('navigation', { name: 'Admin' })).toBeVisible();
	await page.goto('/admin/releases/release-1');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(page.getByText('This page is only for the admin.')).toHaveCount(0);
});

test('nobody but an admin gets the switch or the options', { tag: '@safari' }, async ({ page }) => {
	await signIn(page, { admin: false });
	await page.goto('/releases/release-1');
	await expect(account(page)).toBeVisible();
	await expect(page.getByRole('button', { name: 'Edit your review' })).toBeVisible();
	await expect(toggle(page)).toHaveCount(0);
	await expect(removeReview(page)).toHaveCount(0);
	await page.goto('/admin');
	await expect(page.getByText('This page is only for the admin.')).toBeVisible();
});

test('a visitor does not get the switch', { tag: '@safari' }, async ({ page }) => {
	await mock(page, { text: 'Pop' });
	await page.goto('/releases/release-1');
	await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toBeVisible();
	await expect(toggle(page)).toHaveCount(0);
});

test('open tabs follow the switch', { tag: '@safari' }, async ({ page, context }) => {
	const other = await context.newPage();
	for (const tab of [page, other]) {
		await signIn(tab);
		await tab.goto('/releases/release-1');
		await expect(tab.getByRole('link', { name: 'Edit this release' })).toBeVisible();
	}
	await toggle(page).click();
	await expect(toggle(other)).toHaveAttribute('aria-pressed', 'false');
	await expect(other.getByRole('link', { name: 'Edit this release' })).toHaveCount(0);
	await toggle(other).click();
	await expect(page.getByRole('link', { name: 'Edit this release' })).toBeVisible();
});

test('signing out keeps the choice for the next sign-in', async ({ page }) => {
	await signIn(page);
	await page.goto('/releases/release-1');
	await toggle(page).click();
	await account(page).click();
	await page.getByRole('menuitem', { name: 'Sign out' }).click();
	await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toBeVisible();
	await expect(toggle(page)).toHaveCount(0);
	await page.reload();
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
});

test('the switch works when its choice cannot be stored', async ({ page }) => {
	await page.addInitScript(() => {
		const { getItem, setItem } = Storage.prototype;
		Storage.prototype.getItem = function (key) {
			if (key === 'admin-options') throw new DOMException('Blocked', 'SecurityError');
			return getItem.call(this, key);
		};
		Storage.prototype.setItem = function (key, value) {
			if (key === 'admin-options') throw new DOMException('Blocked', 'SecurityError');
			setItem.call(this, key, value);
		};
	});
	await signIn(page);
	await page.goto('/releases/release-1');
	const edit = page.getByRole('link', { name: 'Edit this release' });
	await expect(edit).toBeVisible();
	await toggle(page).click();
	await expect(edit).toHaveCount(0);
	await toggle(page).click();
	await expect(edit).toBeVisible();
});

test('the switch works with the keyboard and says what it does', async ({ page }) => {
	await signIn(page);
	await page.goto('/releases');
	await account(page).focus();
	await page.keyboard.press('Shift+Tab');
	await expect(toggle(page)).toBeFocused();
	await expect(toggle(page)).toHaveCSS('outline-style', 'solid');
	await expect(page.locator('.tooltip')).toHaveText('Admin options are shown');
	await page.keyboard.press('Space');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
	await page.keyboard.press('Enter');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
	await expect(toggle(page)).toBeFocused();
});

test('the switch in the samples saves nothing', async ({ page }) => {
	await signIn(page);
	await page.goto('/components');
	const samples = page.getByRole('main').getByRole('button', { name: 'Admin options' });
	await expect(samples).toHaveCount(2, { timeout: 20_000 });
	for (const sample of await samples.all()) await sample.click();
	await expect(samples.first()).toHaveAttribute('aria-pressed', 'false');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
	expect(await page.evaluate(() => localStorage.getItem('admin-options'))).toBeNull();
});

for (const width of [320, 390, 720, 960, 1280]) {
	test(`the switch fits beside a long name at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 664 });
		await signIn(page, { name: 'Somebody With A Rather Long Name' });
		await page.goto('/releases');
		await expect(toggle(page)).toBeInViewport({ ratio: 1 });
		await expect(account(page)).toBeInViewport({ ratio: 1 });
		const button = (await toggle(page).boundingBox())!;
		const menu = (await account(page).boundingBox())!;
		expect(button.x + button.width).toBeLessThanOrEqual(menu.x);
		const name = page.getByRole('banner').getByRole('link', { name: 'SSingh.Net Music' });
		const right = await name.evaluate((element) => {
			const text = document.createRange();
			text.selectNodeContents(element);
			return text.getBoundingClientRect().right;
		});
		expect(right).toBeLessThanOrEqual(button.x);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	});
}

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });

	test('the switch is large enough to tap', { tag: '@safari' }, async ({ page }) => {
		await signIn(page);
		await page.goto('/releases/release-1');
		const { width, height } = (await toggle(page).boundingBox())!;
		expect(width).toBeGreaterThanOrEqual(44);
		expect(height).toBeGreaterThanOrEqual(44);
		await toggle(page).tap();
		await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
		await expect(page.getByRole('link', { name: 'Edit this release' })).toHaveCount(0);
	});
});
