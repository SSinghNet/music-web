import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { mock } from './mocks.ts';

const schemes = ['light', 'dark'] as const;
const cover = 'https://covers.test/cover.svg';

async function open(page: Page, path: string, { signedIn = true, image = '', text = 'Pop' } = {}) {
	await mock(page, { signedIn, text, image });
	await page.goto(path);
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(page.getByText('Loading…')).toHaveCount(0);
}

const luminance = (color: string) => {
	const channels = color.match(/[\d.]+/g)!.map((value) => {
		const part = Number(value) / 255;
		return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

function contrast(one: string, other: string) {
	const [dark, light] = [luminance(one), luminance(other)].sort((a, b) => a - b);
	return (light + 0.05) / (dark + 0.05);
}

const style = (locator: Locator, name: string) =>
	locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), name);

async function pixel(page: Page, x: number, y: number) {
	const image = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
	return page.evaluate(async (source) => {
		const picture = new Image();
		picture.src = `data:image/png;base64,${source}`;
		await picture.decode();
		const context = document.createElement('canvas').getContext('2d')!;
		context.drawImage(picture, 0, 0);
		return `rgb(${context.getImageData(0, 0, 1, 1).data.slice(0, 3).join(', ')})`;
	}, image.toString('base64'));
}

const states: Record<string, { path: string; act: (page: Page) => Promise<void> }> = {
	'the account menu': {
		path: '/releases',
		act: async (page) => {
			await page.getByRole('navigation', { name: 'Account' }).getByRole('button').press('Enter');
			await expect(page.getByRole('menu')).toBeVisible();
		}
	},
	'a select': {
		path: '/releases',
		act: async (page) => {
			await page.getByLabel('Sort by').press('Enter');
			await expect(page.getByRole('listbox')).toBeVisible();
		}
	},
	'a combobox in a dialog': {
		path: '/releases/release-1',
		act: async (page) => {
			await page.getByRole('button', { name: 'Add to a list' }).click();
			await page.getByRole('combobox', { name: 'List' }).press('ArrowDown');
			await expect(page.getByRole('listbox')).toBeVisible();
		}
	},
	'the review editor': {
		path: '/releases/release-1',
		act: async (page) => {
			await page
				.getByRole('button', { name: /your review|a review/ })
				.first()
				.click();
			await expect(page.getByRole('dialog')).toBeVisible();
		}
	},
	'a question before deleting': {
		path: '/lists/list-1',
		act: async (page) => {
			await page.getByRole('button', { name: 'Edit list' }).click();
			await page.getByRole('button', { name: 'Delete list' }).click();
			await expect(page.getByRole('alertdialog')).toBeVisible();
		}
	},
	'a tooltip': {
		path: '/releases/release-1',
		act: async (page) => {
			await page.getByRole('button', { name: 'Listened', exact: true }).focus();
			await page.keyboard.press('Shift+Tab');
			await page.keyboard.press('Tab');
			await expect(page.locator('.tooltip:not([data-state="closed"])')).toBeVisible();
			await expect(page.locator('.tooltip')).toHaveCount(1);
		}
	}
};

for (const colorScheme of schemes) {
	test.describe(colorScheme, () => {
		test.use({ colorScheme, bypassCSP: true, contextOptions: { reducedMotion: 'reduce' } });

		for (const [name, { path, act }] of Object.entries(states)) {
			test(`${name} passes the automatic checks when open`, async ({ page }) => {
				await open(page, path);
				await act(page);
				const { violations } = await new AxeBuilder({ page })
					.options({ rules: { 'target-size': { enabled: true }, region: { enabled: false } } })
					.analyze();
				expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
			});
		}

		test('the highlighted option has a clear outline', async ({ page }) => {
			await open(page, '/releases');
			await page.getByLabel('Sort by').press('Enter');
			await page.getByRole('listbox').press('ArrowDown');
			const option = page.locator('.option[data-highlighted]');
			expect(await style(option, 'outline-style')).toBe('solid');
			const outline = await style(option, 'outline-color');
			expect(contrast(outline, await style(option, 'background-color'))).toBeGreaterThan(3);
			const popup = await style(page.locator('.popup'), 'background-color');
			expect(contrast(outline, popup)).toBeGreaterThan(3);
		});

		test('a pressed button and the current tab are clear', async ({ page }) => {
			await open(page, '/releases/release-1');
			const pressed = page.locator('.icon-button[aria-pressed="true"]').first();
			const border = await style(pressed, 'border-top-color');
			expect(contrast(border, await style(pressed, 'background-color'))).toBeGreaterThan(3);
			const tab = page.locator('.nav-link[aria-current]').first();
			const background = await style(page.locator('body'), 'background-color');
			expect(contrast(await style(tab, 'border-bottom-color'), background)).toBeGreaterThan(3);
		});

		test('text stays readable over the most extreme cover', async ({ page }) => {
			const fill = colorScheme === 'light' ? 'black' : 'white';
			await page.route(cover, (route) =>
				route.fulfill({
					contentType: 'image/svg+xml',
					body: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${fill}"/></svg>`
				})
			);
			await open(page, '/releases/release-1', { image: cover });
			const about = page.locator('.release-header .about');
			await expect(page.locator('.release-header img.tint')).toBeVisible();
			await page.waitForLoadState('networkidle');
			const box = (await about.boundingBox())!;
			const background = await pixel(page, box.x + box.width / 2, box.y + 5);
			const plain = await style(page.locator('.release-header'), 'background-color');
			expect(contrast(background, plain)).toBeGreaterThan(1.2);
			for (const text of ['.release-header h1', '.release-header .facts']) {
				const color = await style(page.locator(text), 'color');
				expect(contrast(color, background)).toBeGreaterThan(4.5);
			}
		});
	});
}

for (const { path, links, text } of [
	{ path: '/releases', links: '.release-card .names a', text: 'Pop' },
	{ path: '/search?q=a', links: '.list-card .about a', text: 'Popular music' },
	{ path: '/library/spotify', links: '.spotify-track .about a', text: 'Pop' }
]) {
	test(`short links on ${path} are far enough apart to press`, async ({ page }) => {
		await open(page, path, { signedIn: path === '/library/spotify', text });
		await expect(page.locator(links).first()).toBeVisible();
		const boxes = await page.locator(links).evaluateAll((all) =>
			all.map((link) => {
				const { left, right, top, bottom } = link.getBoundingClientRect();
				return { left, right, top, bottom, x: (left + right) / 2, y: (top + bottom) / 2 };
			})
		);
		expect(boxes.length).toBeGreaterThan(1);
		for (const { x, y } of boxes) {
			for (const other of boxes) {
				if (other.x === x && other.y === y) continue;
				const across = Math.max(other.left - x, x - other.right, 0);
				const down = Math.max(other.top - y, y - other.bottom, 0);
				expect(Math.hypot(across, down)).toBeGreaterThanOrEqual(12);
				expect(Math.hypot(x - other.x, y - other.y)).toBeGreaterThanOrEqual(24);
			}
		}
	});
}

test('a skip link leads past the header', async ({ page }) => {
	await open(page, '/releases?type=album', { signedIn: false });
	const skip = page.getByRole('link', { name: 'Skip to content' });
	await page.keyboard.press('Tab');
	await expect(skip).toBeFocused();
	await expect(skip).toHaveCSS('clip-path', 'none');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('main')).toBeFocused();
	expect(new URL(page.url()).search).toBe('?type=album');
	await page.keyboard.press('Tab');
	expect(
		await page.evaluate(() => document.querySelector('main')!.contains(document.activeElement))
	).toBe(true);
});

test('a tooltip stays while pointed at and closes with Escape', async ({ page }) => {
	await open(page, '/releases/release-1');
	await page.getByRole('button', { name: 'Listened', exact: true }).hover();
	const tooltip = page.locator('.tooltip');
	await expect(tooltip).toBeVisible();
	await tooltip.hover();
	await page.waitForTimeout(500);
	await expect(tooltip).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(tooltip).toHaveCount(0);
});

for (const [name, css] of Object.entries({
	'wider text spacing':
		'* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important } p { margin-bottom: 2em !important }',
	'text at twice the size': 'html { font-size: 200% !important }'
})) {
	for (const path of ['/releases', '/releases/release-1', '/settings', '/users/ann/lists']) {
		test(`${path} cuts nothing off with ${name}`, async ({ page }) => {
			await open(page, path);
			await page.addStyleTag({ content: css });
			const cut = await page.evaluate(() =>
				[...document.querySelectorAll<HTMLElement>('body *')]
					.filter((element) => {
						const { overflowX, overflowY } = getComputedStyle(element);
						const hides = [overflowX, overflowY].some((value) =>
							['hidden', 'clip'].includes(value)
						);
						return (
							hides &&
							element.offsetWidth > 2 &&
							element.innerText?.trim() &&
							(element.scrollWidth > element.clientWidth + 2 ||
								element.scrollHeight > element.clientHeight + 2)
						);
					})
					.map((element) => element.className)
			);
			expect(cut).toEqual([]);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
		});
	}
}
