import { expect, test, type Page } from '@playwright/test';

const refusal = 'This is a sample. Nothing was sent.';
const isOurs = (url: string) => /^(data|blob):/.test(url) || /\/(_app\/|components$)/.test(url);

const folders = [
	{ id: 'text-and-links', atLeast: 4, refuses: false },
	{ id: 'ui', atLeast: 140, refuses: false },
	{ id: 'site', atLeast: 12, refuses: false },
	{ id: 'shared', atLeast: 210, refuses: false },
	{ id: 'catalog', atLeast: 340, refuses: false },
	{ id: 'library', atLeast: 640, refuses: true },
	{ id: 'social', atLeast: 85, refuses: false },
	{ id: 'account', atLeast: 10, refuses: true },
	{ id: 'spotify', atLeast: 640, refuses: true },
	{ id: 'admin', atLeast: 480, refuses: true }
];

test.describe.configure({ mode: 'parallel' });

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

async function useEveryControl(page: Page, folder: string): Promise<number> {
	return page.evaluate(async (folder) => {
		const longerThanTypingPause = 600;
		const pause = (time: number) => new Promise((done) => setTimeout(done, time));
		const samples = document.getElementById(folder)!.closest('section')!;
		const site = samples.closest('body > *')!;
		const sections = [...document.querySelectorAll<HTMLElement>('section')];
		for (const other of sections.filter((section) => !samples.contains(section))) {
			other.style.display = 'none';
		}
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
			const popups = [...document.body.children].filter((element) => element !== site);
			const inPopup = popups.flatMap(unused);
			return inPopup.at(-1) ?? unused(samples)[0];
		}

		async function nextOrLate() {
			const control = next();
			if (control) return control;
			await pause(longerThanTypingPause);
			return next();
		}

		fill();
		await pause(longerThanTypingPause);
		for (let control = await nextOrLate(); control; control = await nextOrLate()) {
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
	}, folder);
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

test('every folder of samples is in the tests below', async ({ page }) => {
	await open(page);
	const found = await page
		.locator('[data-samples] > * > section')
		.evaluateAll((sections) => sections.map((section) => section.querySelector('[id]')!.id));
	expect(found).toEqual(folders.map(({ id }) => id));
});

for (const { id, atLeast, refuses } of folders) {
	test(`sends nothing when every control in ${id} is used`, async ({ page }) => {
		test.setTimeout(120_000);
		const requests = recordRequests(page);
		await open(page);

		expect(await useEveryControl(page, id)).toBeGreaterThanOrEqual(atLeast);

		expect(requests).toEqual([]);
		await expect(page).toHaveURL(/\/components$/);
		if (refuses) await expect(page.getByText(refusal).first()).toBeAttached();
	});

	test(`sends nothing but the start of the session when the admin uses ${id}`, async ({ page }) => {
		test.setTimeout(120_000);
		await signInAsAdmin(page);
		const requests = recordRequests(page);
		await open(page);
		await expect(page.getByText('You are signed in as the admin.')).toBeVisible();

		expect(await useEveryControl(page, id)).toBeGreaterThanOrEqual(atLeast);

		expect(requests.map((request) => request.replace(/http:\/\/[^/]+/, ''))).toEqual([
			'POST /v1/auth/refresh',
			'GET /v1/me'
		]);
		await expect(page.getByRole('banner').getByRole('button', { name: 'Root' })).toBeVisible();
	});
}

test('the account menu at the top works', async ({ page }) => {
	await signInAsAdmin(page);
	await page.route('**/v1/auth/logout', (route) => route.fulfill({ json: {} }));
	await open(page);
	await page.getByRole('banner').getByRole('button', { name: 'Root' }).click();
	await page.getByRole('menuitem', { name: 'Settings' }).click();
	await expect(page).toHaveURL(/\/settings$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');

	await open(page);
	await page.getByRole('banner').getByRole('button', { name: 'Root' }).click();
	await page.getByRole('menuitem', { name: 'Sign out' }).click();
	await expect(page.getByRole('link', { name: 'Sign in' }).first()).toBeVisible();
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
