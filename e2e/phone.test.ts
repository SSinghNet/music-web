import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { answersWith, mock } from './mocks.ts';

const touch = 44;

test.use({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });

async function open(page: Page, path: string, { signedIn = false, text = 'Pop' } = {}) {
	await mock(page, { signedIn, text });
	const { release } = answersWith(text).everything;
	const releases = Array.from({ length: 12 }, (_, index) => ({
		...release,
		id: `release-${index + 1}`,
		title: `${text} ${index + 1}`,
		release_date: { year: 2026, month: 12, day: 21 }
	}));
	await page.route('**/v1/releases?*', (route) =>
		route.fulfill({ json: { releases, next_page_token: 'more', total_size: 40 } })
	);
	await page.goto(path);
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(page.getByText('Loading…')).toHaveCount(0);
}

async function box(locator: Locator) {
	const found = await locator.boundingBox();
	expect(found).not.toBeNull();
	return found!;
}

const largerText = (page: Page, percent: number) =>
	page.addInitScript((size) => {
		addEventListener('DOMContentLoaded', () => {
			const sheet = new CSSStyleSheet();
			sheet.replaceSync(`html { font-size: ${size}% }`);
			document.adoptedStyleSheets = [sheet];
		});
	}, percent);

for (const width of [320, 360, 390]) {
	test(
		`cards stay two in a row and keep date and type whole at ${width} px`,
		{ tag: '@safari' },
		async ({ page }) => {
			await page.setViewportSize({ width, height: 640 });
			await open(page, '/releases');
			const cards = page.locator('.release-card');
			const [first, second] = [await box(cards.nth(0)), await box(cards.nth(1))];
			expect(second.y).toBe(first.y);
			expect(second.x).toBeGreaterThan(first.x + first.width);
			for (const part of await cards.first().locator('.facts > span').all()) {
				const lines = await part.evaluate((element) => element.getClientRects().length);
				const { height } = await box(part);
				expect(lines).toBe(1);
				expect(height).toBeLessThan(24);
			}
		}
	);
}

test('cards stay two in a row with larger text', { tag: '@safari' }, async ({ page }) => {
	await largerText(page, 130);
	await open(page, '/releases');
	const cards = page.locator('.release-card');
	expect((await box(cards.nth(1))).y).toBe((await box(cards.nth(0))).y);
});

for (const [width, height, most] of [
	[320, 568, 96],
	[360, 640, 96],
	[720, 340, 60],
	[844, 390, 60],
	[930, 430, 60]
]) {
	test(
		`the header stays small when signed in at ${width} px`,
		{ tag: '@safari' },
		async ({ page }) => {
			await page.setViewportSize({ width, height });
			await open(page, '/releases', { signedIn: true });
			const header = page.getByRole('banner');
			expect((await box(header)).height).toBeLessThanOrEqual(most);
			const account = await box(header.getByRole('button', { name: 'Pop' }));
			expect(account.x + account.width).toBeGreaterThan(width - 40);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		}
	);
}

test(
	'the page number is large enough that the phone does not zoom in',
	{ tag: '@safari' },
	async ({ page }) => {
		await open(page, '/releases');
		const number = page.getByRole('textbox', { name: /^Page,/ });
		const size = await number.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
		expect(size).toBeGreaterThanOrEqual(16);
	}
);

test('a tapped page number is replaced by what is typed', { tag: '@safari' }, async ({ page }) => {
	await open(page, '/releases');
	const number = page.getByRole('textbox', { name: /^Page,/ });
	await number.tap();
	await page.keyboard.type('2');
	await expect(number).toHaveValue('2');
});

test(
	'a closed section of the admin takes only the height of its button',
	{ tag: '@safari' },
	async ({ page }) => {
		await open(page, '/admin/releases/release-1', { signedIn: true });
		const section = page.locator('.disclosure').first();
		await expect(section).toBeVisible();
		const button = await box(section.getByRole('button').first());
		expect((await box(section)).height).toBeLessThan(button.height + 4);
	}
);

test('hover styles apply only where something can hover', { tag: '@safari' }, async ({ page }) => {
	await open(page, '/releases');
	const loose = await page.evaluate(() => {
		const inRules = (rules: CSSRuleList): string[] =>
			[...rules].flatMap((rule) => {
				if (rule instanceof CSSMediaRule && rule.conditionText.includes('hover')) return [];
				if (rule instanceof CSSStyleRule) {
					return rule.selectorText
						.split(',')
						.filter((part) => part.includes(':hover') && !/checked|pressed/.test(part));
				}
				return rule instanceof CSSGroupingRule ? inRules(rule.cssRules) : [];
			});
		return [...document.styleSheets].flatMap((sheet) => inRules(sheet.cssRules));
	});
	expect(loose).toEqual([]);
});

test(
	'filters open in a panel that says how many releases it will show',
	{ tag: '@safari' },
	async ({ page }) => {
		await open(page, '/releases');
		const toggle = page.getByRole('button', { name: /^Filters/ });
		await toggle.tap();
		const panel = page.getByRole('dialog', { name: 'Filters' });
		await expect(panel).toBeVisible();
		await panel.getByRole('checkbox', { name: 'Album' }).tap();
		await expect(page).toHaveURL(/type=album/);
		await expect(panel).toBeVisible();
		await panel.getByRole('button', { name: 'Show 40 releases' }).tap();
		await expect(panel).toHaveCount(0);
		await expect(toggle).toHaveText('Filters (1)');
		await expect(toggle).toBeFocused();
	}
);

test(
	'the handles of the years stay away from the edges of the screen',
	{ tag: '@safari' },
	async ({ page }) => {
		await open(page, '/releases');
		await page.route('**/v1/releases/years*', (route) => route.fallback());
		await page.getByRole('button', { name: /^Filters/ }).tap();
		for (const handle of await page.getByRole('slider').all()) {
			const { x, width } = await box(handle);
			expect(x).toBeGreaterThanOrEqual(16);
			expect(x + width).toBeLessThanOrEqual(390 - 16);
		}
	}
);

test('search opens from its icon and closes with Escape', { tag: '@safari' }, async ({ page }) => {
	await open(page, '/releases');
	const field = page.getByRole('searchbox', { name: 'Search' });
	const opener = page.getByRole('button', { name: 'Open search' });
	await expect(field).toBeHidden();
	await opener.tap();
	await expect(field).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(field).toBeHidden();
	await expect(opener).toBeFocused();
	await opener.tap();
	await field.fill('pop');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/search?q=pop');
	await expect(field).toBeHidden();
});

test('the sections stay at the top and never cover what has focus', async ({ page }) => {
	await open(page, '/releases', { signedIn: true });
	const sections = page.getByRole('navigation', { name: 'Main' });
	await page.evaluate(() => window.scrollTo(0, 900));
	await expect.poll(async () => (await box(sections)).y).toBeLessThan(4);
	expect((await box(sections)).y).toBeGreaterThanOrEqual(-2);
	await page.locator('.release-card a.title').nth(9).focus();
	for (let step = 0; step < 8; step += 1) {
		await page.keyboard.press('Shift+Tab');
		const covered = await page.evaluate(() => {
			const focused = document.activeElement!.getBoundingClientRect();
			return document.querySelector('.site-header')!.getBoundingClientRect().bottom - focused.top;
		});
		expect(covered).toBeLessThanOrEqual(0);
	}
	const account = page.getByRole('banner').getByRole('button', { name: 'Pop' });
	await account.focus();
	await expect.poll(async () => (await box(account)).y).toBeGreaterThanOrEqual(0);
});

test('tapping a cover opens its release', { tag: '@safari' }, async ({ page }) => {
	await open(page, '/releases');
	const { x, y, width } = await box(page.locator('.release-card').first());
	await page.touchscreen.tap(x + width / 2, y + width / 2);
	await expect(page).toHaveURL('/releases/release-1');
});

test('a place in a chart is shown on the cover', { tag: '@safari' }, async ({ page }) => {
	await open(page, '/users/ann/charts');
	const card = await box(page.locator('.release-card').first());
	const place = await box(page.locator('.release-card .place').first());
	expect(place.y - card.y).toBeLessThan(card.width / 2);
});

test(
	'a release has its title beside the cover and names its main actions',
	{ tag: '@safari' },
	async ({ page }) => {
		await open(page, '/releases/release-1', { signedIn: true });
		const cover = await box(page.locator('.release-header .cover').first());
		const title = await box(page.getByRole('heading', { level: 1 }));
		expect(title.x).toBeGreaterThanOrEqual(cover.x + cover.width);
		expect(title.y).toBeLessThan(cover.y + cover.height);
		const actions = page.getByRole('group', { name: 'Your activity' }).getByRole('button');
		await expect(actions).toHaveText(['Listened', 'Review']);
		for (const action of await actions.all()) {
			expect((await box(action)).height).toBeGreaterThanOrEqual(touch);
		}
	}
);

for (const [width, height] of [
	[390, 664],
	[390, 330],
	[844, 340]
]) {
	test(
		`saving a review stays in view on ${width} by ${height} px`,
		{ tag: '@safari' },
		async ({ page }) => {
			await page.setViewportSize({ width, height });
			await open(page, '/releases/release-1', { signedIn: true });
			await page.getByRole('button', { name: 'Edit your review' }).tap();
			const dialog = await box(page.getByRole('dialog', { name: 'Your review' }));
			expect(dialog).toEqual({ x: 0, y: 0, width, height });
			const save = page.getByRole('button', { name: 'Save review' });
			await expect(save).toBeInViewport({ ratio: 1 });
			await page.getByRole('textbox', { name: 'Review (optional)' }).focus();
			await expect(save).toBeInViewport({ ratio: 1 });
		}
	);
}

for (const colorScheme of ['light', 'dark'] as const) {
	test.describe(colorScheme, () => {
		test.use({ colorScheme, bypassCSP: true, contextOptions: { reducedMotion: 'reduce' } });

		for (const [name, path, button] of [
			['new music', '/new-music', undefined],
			['releases', '/releases', undefined],
			['the filters', '/releases', /^Filters/],
			['the search', '/releases', 'Open search'],
			['a release', '/releases/release-1', undefined],
			['the review editor', '/releases/release-1', 'Edit your review'],
			['a list', '/lists/list-1', undefined]
		] as const) {
			test(
				`${name} passes the automatic checks on a phone`,
				{ tag: '@safari' },
				async ({ page }) => {
					await open(page, path, { signedIn: true });
					if (button) await page.getByRole('button', { name: button }).tap();
					const { violations } = await new AxeBuilder({ page })
						.options({ rules: { 'target-size': { enabled: true }, region: { enabled: false } } })
						.analyze();
					expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
				}
			);
		}
	});
}

test(
	'the filter panel does not slide in with reduced motion',
	{ tag: '@safari' },
	async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page, '/releases');
		await page.getByRole('button', { name: /^Filters/ }).tap();
		const duration = await page
			.getByRole('dialog', { name: 'Filters' })
			.evaluate((element) => parseFloat(getComputedStyle(element).animationDuration));
		expect(duration).toBeLessThan(0.001);
	}
);

for (const width of [360, 402, 844]) {
	test(
		`the menu fades out where it has more at ${width} px`,
		{ tag: '@safari' },
		async ({ page }) => {
			await page.setViewportSize({ width, height: 700 });
			await open(page, '/releases', { signedIn: true, text: 'A long display name' });
			await expect(
				page.getByRole('banner').getByRole('button', { name: 'A long display name' })
			).toBeVisible();
			const sections = page.locator('.site-header .sections');
			const scrollTo = (left: number) =>
				sections.evaluate((element, x) => (element.scrollLeft = x), left);
			await expect(sections).toHaveClass(/more-/);
			await scrollTo(0);
			await expect(sections).toHaveClass(/more-after/);
			await expect(sections).not.toHaveClass(/more-before/);
			await scrollTo(1000);
			await expect(sections).toHaveClass(/more-before/);
			await expect(sections).not.toHaveClass(/more-after/);
			await page.setViewportSize({ width: 1280, height: 700 });
			await expect(sections).not.toHaveClass(/more-/);
		}
	);
}

test('an admin sees the whole menu in a small window', async ({ page }) => {
	await page.setViewportSize({ width: 960, height: 700 });
	await open(page, '/releases', { signedIn: true, text: 'Sample Person' });
	await expect(page.getByRole('button', { name: 'Admin options' })).toBeVisible();
	const menu = page.getByRole('navigation', { name: 'Main' });
	for (const link of await menu.getByRole('link').all()) {
		await expect(link).toBeInViewport({ ratio: 1 });
	}
	await expect(page.locator('.site-header .sections')).not.toHaveClass(/more-/);
});
