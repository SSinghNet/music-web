import { expect, test, type Page, type Route } from '@playwright/test';

const profile = {
	id: 'user-1',
	username: 'sam',
	display_name: 'Sam',
	bio: 'Hello.',
	picture_url: ''
};
const picture = 'https://storage.example.com/images/1.jpg';
const uploadUrl = 'https://storage.example.com/uploads/1?signature=x';
const tokens = {
	access_token: 'access',
	access_token_expires_at: new Date(Date.now() + 3_600_000).toISOString(),
	refresh_token: ''
};
const file = { name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('picture') };

const problem = (field: string, description: string) => ({
	status: 400,
	json: { code: 3, message: 'invalid', details: [{ field_violations: [{ field, description }] }] }
});

const json = (body: object) => (route: Route) => route.fulfill({ json: body });

async function mock(page: Page, answers: Record<string, (route: Route) => Promise<void>> = {}) {
	const all: typeof answers = {
		'POST /v1/auth/refresh': json({ tokens }),
		'POST /v1/auth/login': json({ tokens }),
		'GET /v1/me': json({ profile, admin: false, listened_count: 0 }),
		'GET /v1/me/sessions': json({ sessions: [], next_page_token: '', total_size: 0 }),
		...answers
	};
	await page.route('**/v1/**', async (route) => {
		const request = route.request();
		const found = all[`${request.method()} ${new URL(request.url()).pathname}`];
		await (found ? found(route) : route.fulfill({ status: 404, json: { code: 5, message: '' } }));
	});
}

const startSignedIn = (page: Page) =>
	page.addInitScript(() => {
		if (sessionStorage.getItem('prepared')) return;
		sessionStorage.setItem('prepared', 'yes');
		localStorage.setItem('signed-in-user', 'user-1');
	});

async function signIn(page: Page) {
	await page.getByLabel('Username').fill('sam');
	await page.getByLabel('Password').fill('a long password');
	await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click();
}

const alert = (page: Page) => page.getByRole('main').getByRole('alert');

test('signing in goes on to the page that asked for it', async ({ page }) => {
	await mock(page);
	await page.goto('/settings');
	await page.getByRole('main').getByRole('link', { name: 'Sign in' }).click();
	await expect(page.getByLabel('Username')).toHaveAttribute('autocomplete', 'username');
	await expect(page.getByLabel('Password')).toHaveAttribute('autocomplete', 'current-password');
	const request = page.waitForRequest('**/v1/auth/login');
	await signIn(page);
	expect((await request).postDataJSON()).toEqual({
		username: 'sam',
		password: 'a long password',
		refresh_token_in_cookie: true
	});
	await expect(page).toHaveURL('/settings');
	await expect(page.getByLabel('Display name')).toHaveValue('Sam');
});

test('signing in does not follow an address on another site', async ({ page }) => {
	await mock(page);
	await page.goto('/sign-in?next=%2F%5Cevil.example.com');
	await signIn(page);
	await expect(page).toHaveURL('/new-music');
});

test('someone who is signed in goes straight on', async ({ page }) => {
	await startSignedIn(page);
	await mock(page);
	await page.goto('/sign-in?next=%2Fsettings');
	await expect(page).toHaveURL('/settings');
});

for (const [status, message] of [
	[401, 'The username or password is wrong.'],
	[429, 'Too many attempts. Try again later.']
] as const) {
	test(`a sign in refused with ${status} says why`, async ({ page }) => {
		await mock(page, {
			'POST /v1/auth/login': (route) => route.fulfill({ status, json: { code: 1, message: '' } })
		});
		await page.goto('/sign-in');
		await signIn(page);
		await expect(alert(page)).toHaveText(message);
		await expect(page).toHaveURL('/sign-in');
	});
}

test('settings asks for nothing when signed out', async ({ page }) => {
	const requests: string[] = [];
	page.on('request', (request) => requests.push(new URL(request.url()).pathname));
	await mock(page);
	await page.goto('/settings');
	await expect(page.getByText('to see this.')).toBeVisible();
	expect(requests.filter((path) => path.startsWith('/v1/'))).toEqual([]);
});

test('the profile is saved and shown everywhere', async ({ page }) => {
	await startSignedIn(page);
	await mock(page, {
		'PATCH /v1/me': (route) => {
			const sent = route.request().postDataJSON();
			return route.fulfill(
				sent.display_name === 'long'
					? problem('display_name', 'must have at most 100 characters')
					: { json: { profile: { ...profile, ...sent, display_name: 'Samuel' } } }
			);
		}
	});
	await page.goto('/settings');
	await page.getByLabel('Display name').fill('long');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(alert(page)).toHaveText('Display name must have at most 100 characters.');
	await page.getByLabel('Display name').fill('  Samuel ');
	await page.getByLabel('Bio').fill('');
	const request = page.waitForRequest((sent) => sent.method() === 'PATCH');
	await page.getByRole('button', { name: 'Save' }).click();
	expect((await request).postDataJSON()).toEqual({ display_name: '  Samuel ', bio: '' });
	await expect(page.getByText('Your profile is saved.')).toBeVisible();
	await expect(page.getByLabel('Display name')).toHaveValue('Samuel');
	await expect(page.getByRole('button', { name: 'Samuel' })).toBeVisible();
});

test('changing the password signs out and says why', async ({ page }) => {
	await startSignedIn(page);
	await mock(page, {
		'POST /v1/me/password': (route) =>
			route.fulfill(
				route.request().postDataJSON().current_password === 'old password'
					? { json: {} }
					: problem('current_password', 'is wrong')
			)
	});
	await page.goto('/settings');
	await page.getByLabel('Current password').fill('not this');
	await page.getByLabel('New password').fill('a new password');
	await page.getByRole('button', { name: 'Change password' }).click();
	await expect(alert(page)).toHaveText('Current password is wrong.');
	await page.getByLabel('Current password').fill('old password');
	await page.getByRole('button', { name: 'Change password' }).click();
	await expect(page).toHaveURL('/sign-in?reason=password-changed');
	await expect(page.getByText('Your password is changed.')).toBeVisible();
	expect(await page.evaluate(() => localStorage.getItem('signed-in-user'))).toBeNull();
	await signIn(page);
	await expect(page).toHaveURL('/new-music');
});

test('a picture is uploaded without credentials, then removed', async ({ page }) => {
	await startSignedIn(page);
	await mock(page, {
		'POST /v1/uploads': json({
			upload_id: 'upload-1',
			upload_url: uploadUrl,
			headers: { 'Content-Type': 'image/png' }
		}),
		'PUT /v1/me/picture': json({ profile: { ...profile, picture_url: picture } }),
		'DELETE /v1/me/picture': json({})
	});
	await page.route('https://storage.example.com/**', (route) =>
		route.fulfill({
			headers: { 'Access-Control-Allow-Origin': '*' },
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'
		})
	);
	await page.goto('/settings');
	await expect(page.getByRole('main').getByText('S', { exact: true })).toBeVisible();
	await page.getByLabel('Picture file').setInputFiles(file);
	const created = page.waitForRequest('**/v1/uploads');
	const stored = page.waitForRequest((request) => request.url() === uploadUrl);
	const used = page.waitForRequest('**/v1/me/picture');
	await page.getByRole('button', { name: 'Upload' }).click();
	expect((await created).postDataJSON()).toEqual({ content_type: 'image/png', size_bytes: 7 });
	const put = await stored;
	const headers = await put.allHeaders();
	expect(put.method()).toBe('PUT');
	expect(headers['content-type']).toBe('image/png');
	expect(headers).not.toHaveProperty('authorization');
	expect(headers).not.toHaveProperty('cookie');
	expect((await used).postDataJSON()).toEqual({ upload_id: 'upload-1' });
	await expect(page.getByRole('img', { name: 'Your profile picture' })).toHaveAttribute(
		'src',
		picture
	);
	await expect(page.getByText('Your picture is saved.')).toBeVisible();

	await page.getByRole('button', { name: 'Remove picture' }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Remove picture' }).click();
	await expect(page.getByRole('main').getByText('S', { exact: true })).toBeVisible();
	await expect(page.getByRole('img', { name: 'Your profile picture' })).toBeHidden();
	await expect(page.getByText('Your picture is saved.')).toBeHidden();
	await expect(page.getByRole('button', { name: 'Remove picture' })).toBeHidden();
});

function sessionAnswers(others: number) {
	let sessions = Array.from({ length: others + 1 }, (_, index) => ({
		id: `session-${index}`,
		created_at: `2026-12-0${index + 1}T10:00:00Z`,
		last_used_at: `2026-12-1${index + 1}T10:00:00Z`,
		current: index === 1
	}));
	const calls: string[] = [];
	const end = (route: Route) => {
		const id = route.request().url().split('/').at(-1);
		calls.push(`end ${id}`);
		sessions = sessions.filter((session) => session.id !== id);
		return route.fulfill({ json: {} });
	};
	return {
		calls,
		answers: {
			'GET /v1/me/sessions': (route: Route) =>
				route.fulfill({
					json: { sessions, next_page_token: '', total_size: sessions.length }
				}),
			'DELETE /v1/me/sessions/session-0': end,
			'DELETE /v1/me/sessions/session-1': end,
			'DELETE /v1/me/sessions/session-2': end,
			'POST /v1/me/sessions/end-others': (route: Route) => {
				const ended = sessions.length - 1;
				calls.push('end others');
				sessions = sessions.filter((session) => session.current);
				return route.fulfill({ json: { ended_count: ended } });
			},
			'POST /v1/auth/logout': (route: Route) => {
				calls.push('logout');
				return route.fulfill({ json: {} });
			}
		}
	};
}

test('sessions are listed and ended with the keyboard', async ({ page }) => {
	const { answers, calls } = sessionAnswers(3);
	await startSignedIn(page);
	await mock(page, answers);
	await page.goto('/settings');
	const rows = page.getByRole('list', { name: 'Sessions' }).getByRole('article');
	const others = page.getByRole('button', { name: /^End the session started/ });
	await expect(rows).toHaveCount(4);
	await expect(rows.nth(1).getByText('This session')).toBeVisible();
	await expect(page.getByText('This session', { exact: true })).toHaveCount(1);
	await expect(rows.nth(0)).toContainText('Started Dec 1, 2026');
	await expect(rows.nth(0)).toContainText('Last used Dec 11, 2026');

	const dialog = page.getByRole('alertdialog');
	await others.nth(1).press('Enter');
	await expect(dialog).toContainText('End the session started Dec 3, 2026');
	await page.keyboard.press('Escape');
	await expect(others.nth(1)).toBeFocused();
	expect(calls).toEqual([]);

	await page.keyboard.press('Enter');
	await dialog.getByRole('button', { name: 'End session' }).press('Enter');
	await expect(rows).toHaveCount(3);
	await expect(page.getByText('The session is ended.')).toBeVisible();
	await expect(others.nth(1)).toBeFocused();
	expect(calls).toEqual(['end session-2']);

	await page.getByRole('button', { name: 'End all other sessions' }).press('Enter');
	await dialog.getByRole('button', { name: 'End all other sessions' }).press('Enter');
	await expect(page.getByText('2 other sessions are ended.')).toBeVisible();
	await expect(rows).toHaveCount(1);
	await expect(page.getByRole('button', { name: 'End all other sessions' })).toBeHidden();
	await expect(page.getByRole('region', { name: 'Your sessions' })).toBeFocused();
});

test('ending this session signs out', async ({ page }) => {
	const { answers, calls } = sessionAnswers(1);
	await startSignedIn(page);
	await mock(page, answers);
	await page.goto('/settings');
	await page.getByRole('button', { name: 'End this session' }).click();
	const dialog = page.getByRole('alertdialog');
	await expect(dialog).toContainText('You will be signed out here.');
	await dialog.getByRole('button', { name: 'End session' }).click();
	await expect(page.getByRole('navigation', { name: 'Account' })).toHaveText('Sign in');
	await expect(page.getByText('to see this.')).toBeVisible();
	await expect(dialog).toBeHidden();
	expect(calls).toEqual(['logout']);
	expect(await page.evaluate(() => localStorage.getItem('signed-in-user'))).toBeNull();
});

test('a file that is not a picture is refused before uploading', async ({ page }) => {
	await startSignedIn(page);
	await mock(page);
	await page.goto('/settings');
	await page
		.getByLabel('Picture file')
		.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
	await page.getByRole('button', { name: 'Upload' }).click();
	await expect(alert(page)).toHaveText('The file must be a JPEG, PNG, WebP or GIF image.');
});

test('the account menu works with a keyboard on a small screen', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 480 });
	await startSignedIn(page);
	await mock(page, { 'POST /v1/auth/logout': json({}) });
	await page.goto('/settings');
	const trigger = page.getByRole('navigation', { name: 'Account' }).getByRole('button');
	const menu = page.getByRole('menu');
	await trigger.press('Enter');
	await expect(page.getByRole('menuitem')).toHaveText(['Profile', 'Settings', 'Sign out']);
	await expect(page.getByRole('menuitem', { name: 'Settings' })).toHaveAttribute(
		'aria-current',
		'page'
	);
	const box = await menu.boundingBox();
	expect(box?.x).toBeGreaterThanOrEqual(0);
	expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
	await expect(trigger).toBeFocused();

	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('menuitem', { name: 'Profile' })).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/users/sam');
	await expect(menu).toBeHidden();

	await trigger.click();
	await page.getByRole('menuitem', { name: 'Sign out' }).click();
	await expect(page.getByRole('navigation', { name: 'Account' })).toHaveText('Sign in');
});
