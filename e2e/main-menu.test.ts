import { expect, test, type Page } from '@playwright/test';
import { mock } from './mocks.ts';

const visitorMenu = ['New music', 'Charts', 'Reviews', 'Releases', 'Artists', 'Labels', 'Tags'];
const personMenu = visitorMenu.toSpliced(3, 0, 'Library');

const menu = (page: Page) => page.getByRole('navigation', { name: 'Main' });

const divided = (page: Page) =>
	page
		.getByRole('navigation')
		.getByRole('link')
		.evaluateAll((links) =>
			links
				.filter((link) => getComputedStyle(link, '::before').borderInlineStartStyle === 'solid')
				.map((link) => link.textContent?.trim())
		);

for (const [who, signedIn, names] of [
	['a visitor', false, visitorMenu],
	['a signed-in person', true, personMenu]
] as const) {
	test(`the menu of ${who} has a line before the catalog`, { tag: '@safari' }, async ({ page }) => {
		await mock(page, { signedIn, text: 'Sample' });
		await page.goto(signedIn ? '/library/lists' : '/users/ann');
		await expect(menu(page).getByRole('link')).toHaveText(names);
		expect(await divided(page)).toEqual(['Releases']);
		await expect(menu(page)).toMatchAriaSnapshot(
			['- navigation "Main":', '  - /children: equal']
				.concat(names.map((name) => `  - link "${name}"`))
				.join('\n')
		);
	});
}

for (const [name, setting] of Object.entries({
	'a visitor': { signedIn: false, admin: false, options: false },
	'a signed-in person': { signedIn: true, admin: false, options: false },
	'an admin with the options': { signedIn: true, admin: true, options: true },
	'an admin without the options': { signedIn: true, admin: true, options: false }
})) {
	for (const width of [320, 360, 390, 402, 768, 960, 1280]) {
		test(`the menu of ${name} fits at ${width} px`, { tag: '@safari' }, async ({ page }) => {
			await page.setViewportSize({ width, height: 700 });
			await mock(page, { signedIn: setting.signedIn, text: 'Sample' });
			await page.route('**/v1/me', async (route) => {
				if (!setting.signedIn || setting.admin) return route.fallback();
				return route.fulfill({
					json: {
						profile: { id: 'user-1', username: 'ann', display_name: 'Sample', picture_url: '' },
						admin: false
					}
				});
			});
			for (const [path, current] of [
				['/new-music', 'New music'],
				['/reviews', 'Reviews'],
				['/releases', 'Releases'],
				['/tags', 'Tags']
			]) {
				await page.goto(path);
				if (setting.signedIn) {
					await expect(
						page.getByRole('banner').getByRole('button', { name: 'Sample' })
					).toBeVisible();
				}
				const toggle = page.getByRole('button', { name: 'Admin options' });
				await expect(toggle).toHaveCount(setting.admin ? 1 : 0);
				if (setting.admin && path === '/new-music' && !setting.options) await toggle.click();
				if (setting.admin) {
					await expect(toggle).toHaveAttribute('aria-pressed', String(setting.options));
				}
				await expect(menu(page).getByRole('link', { name: current })).toBeInViewport({
					ratio: 0.95
				});
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			}
			const sections = page.locator('.site-header .sections');
			if (width >= 960) await expect(sections).not.toHaveClass(/more-/);
			else if (width <= 402) await expect(sections).toHaveClass(/more-before/);
		});
	}
}

test('the menu holds its place while the session loads', { tag: '@safari' }, async ({ page }) => {
	await mock(page, { signedIn: true, text: 'Sample' });
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route('**/v1/me', async (route) => {
		await held;
		await route.fallback();
	});
	await page.setViewportSize({ width: 1280, height: 700 });
	await page.goto('/releases');
	const places = () =>
		menu(page)
			.getByRole('link')
			.evaluateAll((links) => links.map((link) => link.getBoundingClientRect().x));
	await expect(menu(page).getByRole('link')).toHaveText(personMenu);
	await page.evaluate(() => document.fonts.ready);
	const before = await places();
	release();
	await expect(page.getByRole('banner').getByRole('button', { name: 'Sample' })).toBeVisible();
	expect(await places()).toEqual(before);
});
