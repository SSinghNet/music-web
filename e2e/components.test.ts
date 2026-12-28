import { expect, test, type Page } from '@playwright/test';

const refusal = 'This is a sample. Nothing was sent.';
const isOurs = (url: string) => /^(data|blob):/.test(url) || /\/(_app\/|components$)/.test(url);

function recordRequests(page: Page): string[] {
	const requests: string[] = [];
	page.on('request', (request) => {
		if (!isOurs(request.url())) requests.push(`${request.method()} ${request.url()}`);
	});
	page.on('popup', (popup) => requests.push(`popup ${popup.url()}`));
	page.on('download', (download) => requests.push(`download ${download.suggestedFilename()}`));
	return requests;
}

async function open(page: Page) {
	await page.goto('/components');
	await expect(page.getByRole('heading', { level: 1, name: 'Components' })).toBeVisible({
		timeout: 20_000
	});
	await expect(page.locator('#admin-Users')).toBeAttached({ timeout: 20_000 });
}

async function signInAsAdmin(page: Page) {
	await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
	await page.route('**/v1/auth/refresh', (route) =>
		route.fulfill({
			json: {
				tokens: {
					access_token: 'access',
					access_token_expires_at: new Date(Date.now() + 3_600_000).toISOString(),
					refresh_token: ''
				}
			}
		})
	);
	await page.route('**/v1/me', (route) =>
		route.fulfill({
			json: {
				profile: { id: 'user-1', username: 'root', display_name: 'Root', bio: '', picture_url: '' },
				admin: true
			}
		})
	);
}

async function useEveryControl(page: Page): Promise<number> {
	return page.evaluate(async () => {
		const pause = (time: number) => new Promise((done) => setTimeout(done, time));
		const samples = document.querySelector('[data-samples]')!;
		const site = samples.closest('body > *')!;
		const answers: Record<string, string> = { number: '1', url: 'https://example.com' };
		const used = new Set<Element>();
		const controls =
			'button:enabled, a[href]:not([href^="#"]), [role="menuitem"]:not([data-disabled]), [role="option"]:not([data-disabled])';

		function fill() {
			for (const field of samples.querySelectorAll<HTMLInputElement>('input, textarea')) {
				if (field.value || field.disabled || field.readOnly) continue;
				if (['checkbox', 'radio', 'hidden'].includes(field.type)) continue;
				if (field.type === 'file') {
					const data = new DataTransfer();
					data.items.add(new File(['x'], 'sample.png', { type: 'image/png' }));
					field.files = data.files;
					field.dispatchEvent(new Event('change', { bubbles: true }));
				} else {
					field.value = answers[field.type] ?? 'sample';
					field.dispatchEvent(new Event('input', { bubbles: true }));
				}
			}
		}

		const atFirst = new Set(samples.querySelectorAll(controls));
		const comesBack = (control: Element) =>
			!atFirst.has(control) && control.textContent?.trim() === 'Try again';

		function next() {
			const unused = (root: ParentNode) =>
				[...root.querySelectorAll(controls)].filter(
					(control) => !used.has(control) && !comesBack(control)
				);
			const inPopup = unused(document).filter((control) => !site.contains(control));
			return inPopup.at(-1) ?? unused(samples)[0];
		}

		for (let control = next(); control; control = next()) {
			if (used.size > 4000) throw new Error('The controls never end.');
			used.add(control);
			if (control.matches('[type="submit"]')) fill();
			const pointer = { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse' };
			control.dispatchEvent(new PointerEvent('pointerdown', pointer));
			control.dispatchEvent(new PointerEvent('pointerup', pointer));
			(control as HTMLElement).click();
			await pause(20);
		}
		for (const form of samples.querySelectorAll('form')) {
			form.requestSubmit();
			await pause(20);
			const confirm = [...document.querySelectorAll('[role="alertdialog"] button')].at(-1);
			(confirm as HTMLElement | undefined)?.click();
			await pause(20);
		}
		await pause(1000);
		return used.size;
	});
}

test('shows the page without a request', async ({ page }) => {
	const requests = recordRequests(page);
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));

	await open(page);
	await page.waitForTimeout(500);

	expect(requests).toEqual([]);
	expect(errors).toEqual([]);
	await expect(page.getByText(refusal)).toHaveCount(0);
	await expect(page.getByText('Sample Track 20', { exact: true }).first()).toBeVisible();
	await expect(page).toHaveTitle('Components · SSingh.Net Music');
});

for (const width of [390, 1280]) {
	test(`the page is not wider than a screen of ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		await open(page);
		await page.waitForTimeout(500);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

		const table = page.locator('table').first();
		const nameHeight = await table
			.locator('th')
			.first()
			.evaluate((name) => name.clientHeight);
		expect(nameHeight).toBeLessThan(40);
	});
}

test('an address with a component opens at it, also when signed in', async ({ page }) => {
	await signInAsAdmin(page);
	await page.goto('/components#library-ReviewEntry');
	await expect(page.locator('#library-ReviewEntry')).toBeInViewport({ timeout: 20_000 });
});

test('every link in the contents leads to a sample', async ({ page }) => {
	await open(page);
	const missing = await page
		.getByRole('navigation', { name: 'Components on this page' })
		.getByRole('link')
		.evaluateAll((found) =>
			found
				.map((link) => decodeURIComponent((link as HTMLAnchorElement).hash.slice(1)))
				.filter((id) => !document.getElementById(id))
		);
	expect(missing).toEqual([]);
	await page.getByRole('link', { name: 'ReviewEntry', exact: true }).click();
	await expect(page).toHaveURL(/#library-ReviewEntry$/);
	await expect(page.locator('#library-ReviewEntry')).toBeInViewport();
});

test('sends nothing when every control is used', async ({ page }) => {
	test.setTimeout(240_000);
	const requests = recordRequests(page);
	await open(page);

	expect(await useEveryControl(page)).toBeGreaterThan(100);

	expect(requests).toEqual([]);
	await expect(page).toHaveURL(/\/components$/);
	await expect(page.getByText(refusal).first()).toBeAttached();
});

test('sends nothing but the start of the session when the admin uses it', async ({ page }) => {
	test.setTimeout(240_000);
	await signInAsAdmin(page);
	const requests = recordRequests(page);
	await open(page);
	await expect(page.getByText('You are signed in as the admin.')).toBeVisible();

	expect(await useEveryControl(page)).toBeGreaterThan(100);

	expect(requests.map((request) => request.replace(/http:\/\/[^/]+/, ''))).toEqual([
		'POST /v1/auth/refresh',
		'GET /v1/me'
	]);
	await expect(page.getByRole('banner').getByRole('button', { name: 'Root' })).toBeVisible();
});

test('the account menu at the top works', async ({ page }) => {
	await signInAsAdmin(page);
	await page.route('**/v1/auth/logout', (route) => route.fulfill({ json: {} }));
	await page.route('**/v1/me/listened?*', (route) =>
		route.fulfill({ json: { releases: [], next_page_token: '', total_size: 0 } })
	);
	await open(page);
	await page.getByRole('banner').getByRole('button', { name: 'Root' }).click();
	await page.getByRole('menuitem', { name: 'Listened' }).click();
	await expect(page).toHaveURL(/\/listened$/);
	await expect(page.getByText('Nothing here yet.')).toBeVisible();

	await open(page);
	await page.getByRole('banner').getByRole('button', { name: 'Root' }).click();
	await page.getByRole('menuitem', { name: 'Sign out' }).click();
	await expect(page.getByRole('link', { name: 'Sign in' }).first()).toBeVisible();
});

test('the export buttons download nothing', async ({ page }) => {
	const requests = recordRequests(page);
	await open(page);
	const samples = page.getByRole('group', { name: 'Downloads nothing here' });
	for (const button of await samples.getByRole('button').all()) await button.click();
	await expect(samples.getByText(refusal)).toHaveCount(3);
	expect(requests).toEqual([]);
});

test('a menu in a sample goes nowhere', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open the menu' }).first().click();
	await page.getByRole('menuitem', { name: 'A link', exact: true }).click();
	await expect(page.getByRole('menu')).toHaveCount(0);
	await expect(page).toHaveURL(/\/components$/);
});

test('the rest of the site still loads after leaving', async ({ page }) => {
	await page.route('**/v1/tags?*', (route) =>
		route.fulfill({
			json: {
				tags: [{ id: 'tag-1', name: 'real rock', release_count: 1 }],
				next_page_token: '',
				total_size: 1
			}
		})
	);
	await open(page);
	const link = page.getByRole('banner').getByRole('link', { name: 'Tags' });
	await link.hover();
	await link.click();
	await expect(page.getByRole('link', { name: 'real rock' })).toBeVisible();
});

test('reads, changes and copies the tokens', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await open(page);
	const shown = await page.locator('th[id^="token--"]').allInnerTexts();
	const { readFile } = await import('node:fs/promises');
	const file = await readFile('src/lib/theme/tokens.css', 'utf8');
	const names = [...file.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name);
	expect(shown).toEqual([...new Set(names)]);

	const field = page.getByRole('textbox', { name: '--color-text', exact: true });
	const before = await field.inputValue();
	await field.fill('rgb(1, 2, 3)');
	await expect(page.locator('body')).toHaveCSS('color', 'rgb(1, 2, 3)');
	await page.getByRole('button', { name: 'Copy the changed CSS' }).click();
	await expect(page.getByText('Copied.')).toBeVisible();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
		':root {\n\t--color-text: rgb(1, 2, 3);\n}\n'
	);

	await page.getByRole('button', { name: 'Undo all changes' }).click();
	await expect(field).toHaveValue(before);
	await expect(page.locator('body')).toHaveCSS('color', 'rgb(34, 36, 38)');
});
