import { expect, test, type Page } from '@playwright/test';

const picture = (side: number) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}"><rect width="100%" height="100%" fill="teal"/></svg>`;

const summary = (small: object) => ({
	id: 'release-1',
	title: 'Homogenic',
	artist_credits: [{ artist_id: 'artist-1', name: 'Björk', join_phrase: '' }],
	type: 'RELEASE_TYPE_ALBUM',
	release_date: { year: 1997, month: 9, day: 22 },
	disambiguation: '',
	edition_note: '',
	cover_url: '/pictures/full.svg',
	tags: [],
	...small
});

async function open(page: Page, small: object, fullCover: Promise<void> = Promise.resolve()) {
	const requested: string[] = [];
	await page.route('**/v1/**', (route) => {
		const { pathname } = new URL(route.request().url());
		const release = summary(small);
		if (pathname === '/v1/releases')
			return route.fulfill({ json: { releases: [release], next_page_token: '', total_size: 1 } });
		if (pathname === '/v1/releases/release-1')
			return route.fulfill({
				json: {
					release: {
						...release,
						secondary_types: [],
						record_labels: [],
						links: [],
						stats: {
							review_count: 0,
							listen_count: '0',
							listener_count: '0',
							musicbrainz_votes: 0
						},
						media: [],
						other_editions: [],
						new_music: []
					}
				}
			});
		return route.fulfill({ status: 404, json: { code: 5, message: 'not found' } });
	});
	await page.route('**/pictures/*', async (route) => {
		const name = new URL(route.request().url()).pathname.split('/').at(-1) ?? '';
		requested.push(name);
		if (name === 'full.svg') await fullCover;
		await route.fulfill({
			contentType: 'image/svg+xml',
			body: picture(name === 'full.svg' ? 1200 : 640)
		});
	});
	return requested;
}

const small = { small_cover_url: '/pictures/small.svg' };

test('a release card loads only the small cover', async ({ page }) => {
	const requested = await open(page, small);
	await page.goto('/releases');
	const cover = page.locator('.release-card .sleeve img');
	await expect(cover).toHaveJSProperty('complete', true);
	await expect(cover).toHaveAttribute('src', '/pictures/small.svg');
	expect(new Set(requested)).toEqual(new Set(['small.svg']));
});

test('a server without small covers still shows the full ones', async ({ page }) => {
	const requested = await open(page, {});
	await page.goto('/releases');
	await expect(page.locator('.release-card .sleeve img')).toHaveJSProperty('naturalWidth', 1200);
	await page.goto('/releases/release-1');
	const cover = page.getByRole('img', { name: 'Cover of Homogenic' });
	await expect(cover).toHaveJSProperty('naturalWidth', 1200);
	await expect(cover).not.toHaveAttribute('srcset');
	expect(new Set(requested)).toEqual(new Set(['full.svg']));
});

test.describe('on a sharp screen', () => {
	test.use({ deviceScaleFactor: 2 });

	test('the release page shows the small cover until the full one is there', async ({ page }) => {
		let finish = () => {};
		const requested = await open(page, small, new Promise((resolve) => (finish = resolve)));
		await page.goto('/releases/release-1', { waitUntil: 'commit' });
		const cover = page.getByRole('img', { name: 'Cover of Homogenic' });
		await expect(cover).toHaveCSS('background-image', /small\.svg/);
		await expect.poll(() => requested).toContain('full.svg');
		const before = await cover.boundingBox();
		expect(before?.width).toBeGreaterThan(200);
		expect(before?.height).toBe(before?.width);
		finish();
		await expect(cover).toHaveJSProperty('complete', true);
		expect(await cover.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(
			'full.svg'
		);
		expect(await cover.boundingBox()).toEqual(before);
	});
});
