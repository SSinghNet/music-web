import { expect, test, type Page, type Route } from '@playwright/test';

const credit = { artist_id: 'artist-1', name: 'Björk', join_phrase: '' };
const release = (n: number) => ({
	id: `release-${n}`,
	title: `Release ${n}`,
	artist_credits: [credit],
	type: 'RELEASE_TYPE_ALBUM',
	release_date: { year: 1997, month: 9, day: 22 },
	disambiguation: '',
	edition_note: '',
	cover_url: ''
});
const releases = [1, 2, 3].map(release);
const tag = { id: 'tag-1', name: 'trip hop', release_count: 3 };
const label = { id: 'label-1', name: 'One Little Independent', release_count: 2 };
const artist = { id: 'artist-1', name: 'Björk', disambiguation: '', image_url: '' };

const list = {
	id: 'list-1',
	user: { id: 'user-1', username: 'ann', display_name: 'Ann', picture_url: '' },
	name: 'Winter',
	description: '',
	item_count: 3,
	cover_urls: []
};

const yearEnd = (query: URLSearchParams) => ({
	releases: [
		{
			...releases[0],
			release_date: {
				year: query.get('sort') === 'RELEASE_SORT_OLDEST' ? 1964 : 2026,
				month: 1,
				day: 1
			}
		}
	],
	next_page_token: '',
	total_size: 3
});

const answers: Record<string, (query: URLSearchParams) => object> = {
	'/v1/new-music': (query) => ({
		items: [
			{
				id: 'item-1',
				release: releases[0],
				source: 'NPR',
				link: 'https://example.com/review',
				publish_date: '2026-12-11T00:00:00Z',
				special_label: 'Best New Album'
			}
		].filter(({ release }) => query.getAll('types').includes(release.type)),
		next_page_token: '',
		total_size: 1
	}),
	'/v1/new-music/filters': () => ({
		sources: ['NPR', 'Pitchfork'],
		special_labels: ['Best New Album']
	}),
	'/v1/releases': (query) =>
		query.get('page_size') === '1'
			? yearEnd(query)
			: query.get('page') === '2'
				? { releases: releases.slice(2), next_page_token: '', total_size: 3 }
				: { releases: releases.slice(0, 2), next_page_token: 'more', total_size: 3 },
	'/v1/releases/release-1': () => ({
		release: {
			...releases[0],
			secondary_types: ['Live'],
			record_labels: [
				{ id: 'label-1', name: 'One Little Independent' },
				{ id: 'label-2', name: 'Elektra' }
			],
			first_release_date: { year: 1997, month: 0, day: 0 },
			tags: [{ id: 'tag-1', name: 'trip hop', source: 'TAG_SOURCE_MUSICBRAINZ' }],
			links: [{ type: 'other', url: 'javascript:alert(1)' }],
			description: {
				text: 'About it.',
				source_url: 'https://example.com/wiki',
				license: 'CC BY-SA'
			},
			stats: {
				review_count: 0,
				listen_count: '1200',
				listener_count: '30',
				musicbrainz_votes: 0
			},
			media: [
				{
					position: 1,
					format: 'CD',
					title: '',
					tracks: [
						{
							position: 1,
							number: '1',
							title: 'Hunter',
							duration: '255.2s',
							artist_credits: [credit],
							recording_id: ''
						}
					]
				}
			],
			other_editions: [],
			new_music: [
				{
					id: 'mention-1',
					source: 'Pitchfork',
					link: 'https://example.com/review',
					publish_date: '2026-12-01T00:00:00Z',
					special_label: 'Best New Album'
				}
			],
			musicbrainz: { release_group_id: '', edition_id: '', recording_id: '' }
		}
	}),
	'/v1/releases/release-1/reviews': () => ({ reviews: [], next_page_token: '', total_size: 0 }),
	'/v1/artists': () => ({ artists: [artist], next_page_token: '', total_size: 1 }),
	'/v1/artists/artist-1': () => ({
		artist: {
			...artist,
			type: 'ARTIST_TYPE_PERSON',
			sort_name: 'Björk',
			country: 'IS',
			begin_date: { year: 1965, month: 11, day: 21 },
			ended: false,
			image_url: '/missing.jpg',
			links: [],
			musicbrainz_id: '',
			image_credit: {
				author: 'A Photographer',
				license: 'CC BY 2.0',
				license_url: 'https://example.com/license',
				source_url: 'https://example.com/photo'
			}
		}
	}),
	'/v1/artists/artist-1/releases': () => ({ releases, next_page_token: '', total_size: 3 }),
	'/v1/tags': (query) => {
		const tags = [tag, { id: 'tag-2', name: 'zouk', release_count: 9 }];
		if (query.get('sort') === 'TAG_SORT_MOST_RELEASES') tags.reverse();
		return { tags, next_page_token: '', total_size: 2 };
	},
	'/v1/tags/tag-1': () => ({ tag }),
	'/v1/tags/tag-1/releases': () => ({ releases, next_page_token: '', total_size: 3 }),
	'/v1/record-labels': (query) => {
		const record_labels = [label, { id: 'label-2', name: 'Zomba', release_count: 9 }];
		if (query.get('sort') === 'RECORD_LABEL_SORT_MOST_RELEASES') record_labels.reverse();
		return { record_labels, next_page_token: '', total_size: 2 };
	},
	'/v1/record-labels/label-1': () => ({
		record_label: label,
		details: {
			musicbrainz_id: 'mb-1',
			country: 'GB',
			begin_date: { year: 1985, month: 0, day: 0 },
			ended: false,
			links: [
				{ type: 'logo', url: 'https://example.com/logo.png' },
				{ type: 'discogs', url: 'https://www.discogs.com/label/1' },
				{ type: 'official site', url: 'https://www.olirecords.com' }
			],
			parents: [
				{ id: 'label-2', name: 'Zomba' },
				{ id: '', name: 'Southern' }
			]
		}
	}),
	'/v1/record-labels/label-1/releases': () => ({
		releases,
		next_page_token: '',
		total_size: 3
	}),
	'/v1/search': (query) => {
		const type = query.get('types');
		return {
			releases: type === 'SEARCH_TYPE_RELEASE' ? releases : [],
			artists: type === 'SEARCH_TYPE_ARTIST' ? [artist] : [],
			tags: [],
			lists: type === 'SEARCH_TYPE_LIST' ? [list] : [],
			record_labels: type === 'SEARCH_TYPE_RECORD_LABEL' ? [label] : [],
			next_page_token: '',
			total_releases: type === 'SEARCH_TYPE_RELEASE' ? 3 : 0,
			total_artists: type === 'SEARCH_TYPE_ARTIST' ? 1 : 0,
			total_tags: 0,
			total_lists: type === 'SEARCH_TYPE_LIST' ? 1 : 0,
			total_record_labels: type === 'SEARCH_TYPE_RECORD_LABEL' ? 1 : 0
		};
	}
};

async function answer(route: Route) {
	const url = new URL(route.request().url());
	const found = answers[url.pathname];
	await route.fulfill(
		found
			? { json: found(url.searchParams) }
			: { status: 404, json: { code: 5, message: 'not found', details: [] } }
	);
}

const asked = (page: Page, path: string) =>
	page.waitForRequest((request) => new URL(request.url()).pathname === path);

test.beforeEach(async ({ page }) => {
	await page.route('**/v1/**', answer);
});

test('the start page shows new music and filters it', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveURL('/new-music');
	await expect(
		page.getByRole('list', { name: 'Albums' }).getByRole('link', { name: 'Release 1' })
	).toBeVisible();
	await expect(page.getByRole('heading', { level: 2, name: 'Tracks' })).toHaveCount(0);
	await expect(page.getByRole('article').getByText('Best New Album')).toBeVisible();
	await page.getByLabel('Pitchfork').check();
	await expect(page).toHaveURL('/new-music?source=Pitchfork');
	const request = asked(page, '/v1/new-music');
	await page.getByLabel('Track', { exact: true }).press('Space');
	const query = new URL((await request).url()).searchParams;
	expect(query.getAll('sources')).toEqual(['Pitchfork']);
	expect(query.getAll('types')).toEqual(['RELEASE_TYPE_TRACK']);
	await expect(page).toHaveURL('/new-music?source=Pitchfork&type=track');
	await expect(page.getByLabel('Pitchfork')).toBeChecked();
	await page.goBack();
	await expect(page.getByLabel('Track', { exact: true })).not.toBeChecked();
	await expect(page.getByLabel('Pitchfork')).toBeChecked();
});

test('releases have pages and sort', async ({ page }) => {
	await page.goto('/releases?sort=title&from=1990');
	await expect(page.getByLabel('Sort by')).toHaveText('Title');
	await expect(page.getByText('Showing 1 to 2 of 3')).toBeVisible();
	await page.getByRole('button', { name: 'Next page' }).click();
	await expect(page.getByText('Showing 3 to 3 of 3')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled();
	const request = asked(page, '/v1/releases');
	const sort = page.getByRole('combobox', { name: 'Sort by' });
	await sort.press('Enter');
	await expect(page.getByRole('option')).toHaveText([
		'Newest',
		'Oldest',
		'Title',
		'Highest score',
		'Recently added'
	]);
	await expect(page.getByRole('option', { name: 'Title' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(sort).toHaveText('Highest score');
	await expect(sort).toBeFocused();
	const query = new URL((await request).url()).searchParams;
	expect(query.get('sort')).toBe('RELEASE_SORT_HIGHEST_SCORE');
	expect(query.get('released_from.year')).toBe('1990');
});

test('a release opens from a direct link and leads to its artist and tag', async ({ page }) => {
	await page.goto('/releases/release-1');
	await expect(page).toHaveTitle('Release 1 · SSingh.Net Music');
	await expect(page.getByText('Album, Live')).toBeVisible();
	await expect(page.getByText('4:15')).toBeVisible();
	const newMusic = page.getByRole('list', { name: 'New music' });
	await expect(newMusic.getByRole('link', { name: 'Pitchfork' })).toHaveAttribute(
		'href',
		'https://example.com/review'
	);
	await expect(newMusic.getByText('Best New Album')).toBeVisible();
	await expect(newMusic.getByText('Dec 1')).toBeVisible();
	await expect(page.locator('a[href^="javascript"]')).toHaveCount(0);
	await page.getByRole('link', { name: 'trip hop' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('trip hop');
	await page.getByRole('link', { name: 'Björk' }).first().click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Björk');
	await expect(page.getByRole('link', { name: 'A Photographer' })).toBeVisible();
	await expect(page.locator('.artist-header .artist-picture svg')).toBeVisible();
	await expect(page.getByText('Iceland')).toBeVisible();
	await expect(page.getByText(/^Born .*1965$/)).toBeVisible();
});

test('a photo in the list of artists names its author and license', async ({ page }) => {
	const image_credit = { author: 'Ann', license: 'CC BY 2.0', license_url: '', source_url: '' };
	await page.route('**/v1/artists?*', (route) =>
		route.fulfill({
			json: {
				artists: [{ ...artist, image_url: '/icon.svg', image_credit }],
				next_page_token: '',
				total_size: 1
			}
		})
	);
	await page.goto('/artists');
	const photo = page.getByRole('link', { name: 'Photo of Björk: Ann, CC BY 2.0' });
	await expect(photo).toHaveAttribute('href', '/artists/artist-1');
	await photo.hover();
	await expect(page.getByText('Photo: Ann, CC BY 2.0')).toBeVisible();
});

test('tags are sorted by name or by most releases', async ({ page }) => {
	await page.goto('/tags');
	const tags = page.getByRole('list', { name: 'Tags' }).getByRole('link');
	await expect(tags).toHaveText(['trip hop', 'zouk']);
	const sort = page.getByLabel('Sort by', { exact: true });
	await expect(sort).toHaveText('Name');
	await sort.press('Enter');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/tags?sort=releases');
	await expect(tags).toHaveText(['zouk', 'trip hop']);
	await expect(sort).toHaveText('Most releases');
	await page.goBack();
	await expect(tags).toHaveText(['trip hop', 'zouk']);
	await expect(sort).toHaveText('Name');
});

test('labels lead from a release to a label, its releases and the section', async ({ page }) => {
	await page.goto('/releases/release-1');
	await expect(page.getByText('Labels: One Little Independent, Elektra')).toBeVisible();
	await page.getByRole('link', { name: 'One Little Independent' }).click();
	await expect(page).toHaveURL('/labels/label-1');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('One Little Independent');
	await expect(page.getByText('United Kingdom')).toBeVisible();
	await expect(page.getByText('Founded 1985')).toBeVisible();
	await expect(page.getByText('Part of Zomba, Southern')).toBeVisible();
	await expect(page.getByRole('main').getByRole('link', { name: 'Zomba' })).toHaveAttribute(
		'href',
		'/labels/label-2'
	);
	await expect(page.locator('.link-list').getByRole('link')).toHaveText([
		/Official site/,
		/Discogs/
	]);
	await expect(page.getByRole('list', { name: 'Releases' }).getByRole('article')).toHaveCount(3);
	await page
		.getByRole('navigation', { name: 'Main' })
		.getByRole('link', { name: 'Labels' })
		.click();
	const labels = page.getByRole('list', { name: 'Labels' }).getByRole('link');
	await expect(labels).toHaveText(['One Little Independent', 'Zomba']);
	const sort = page.getByLabel('Sort by', { exact: true });
	await sort.press('Enter');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/labels?sort=releases');
	await expect(labels).toHaveText(['Zomba', 'One Little Independent']);
});

test('search shows each kind of result', async ({ page }) => {
	await page.goto('/artists');
	await page.getByRole('searchbox', { name: 'Search' }).fill('bjork');
	await page.getByRole('button', { name: 'Search' }).click();
	await expect(page).toHaveURL('/search?q=bjork');
	await expect(page.getByRole('list', { name: 'Releases' }).getByRole('article')).toHaveCount(3);
	await expect(page.getByRole('list', { name: 'Artists' }).getByRole('article')).toHaveCount(1);
	await expect(page.getByRole('list', { name: 'Lists' }).getByRole('article')).toHaveCount(1);
	await expect(page.getByRole('list', { name: 'Labels' }).getByRole('link')).toHaveText([
		'One Little Independent'
	]);
	await expect(page.getByRole('link', { name: 'Winter' })).toHaveAttribute('href', '/lists/list-1');
	await expect(page.getByRole('heading', { level: 2, name: 'Tags' })).toHaveCount(0);
	await expect(page.getByText('Nothing found.')).toBeHidden();
	await page.route('**/v1/search?*', (route) =>
		route.fulfill({
			json: {
				releases: [],
				artists: [],
				tags: [],
				lists: [],
				next_page_token: '',
				total_releases: 0,
				total_artists: 0,
				total_tags: 0,
				total_lists: 0,
				record_labels: [],
				total_record_labels: 0
			}
		})
	);
	await page.goto('/search?q=nobody');
	await expect(page.getByText('Nothing found.')).toHaveCount(1);
	await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(0);
});

test('a long list of links opens and closes', async ({ page }) => {
	await page.route('**/v1/artists/artist-1', (route) =>
		route.fulfill({
			json: {
				artist: {
					...artist,
					country: '',
					ended: false,
					image_url: '',
					links: Array.from({ length: 12 }, (_, index) => ({
						type: 'other',
						url: `https://site-${index}.example.com`
					}))
				}
			}
		})
	);
	await page.goto('/artists/artist-1');
	const links = page.getByRole('region', { name: 'Links' }).getByRole('link');
	await expect(links).toHaveCount(8);
	const toggle = page.getByRole('button', { name: /^Show (all|fewer)/ });
	await expect(toggle).toHaveText('Show all 12 links');
	await toggle.press('Enter');
	await expect(links).toHaveCount(12);
	await expect(toggle).toHaveAttribute('aria-expanded', 'true');
	await expect(toggle).toBeFocused();
});

test('a failed request can be tried again', async ({ page }) => {
	let failing = true;
	await page.route('**/v1/releases/release-1', (route) =>
		failing ? route.fulfill({ status: 503, body: 'busy' }) : answer(route)
	);
	await page.goto('/releases/release-1');
	await expect(page.getByRole('alert')).toContainText('could not answer');
	failing = false;
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Release 1');
});

test('missing things and pages say so', async ({ page }) => {
	await page.goto('/releases/nothing');
	await expect(page.getByRole('alert')).toHaveText('Not found.');
	for (const path of ['/nowhere', '/users/ann/followers', '/users/ann/following']) {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
	}
});

test('a closed select changes by typing', async ({ page }) => {
	await page.goto('/releases');
	const sort = page.getByRole('combobox', { name: 'Sort by' });
	await expect(sort).toHaveText('Newest');
	await sort.press('r');
	await expect(sort).toHaveText('Recently added');
	await expect(page).toHaveURL(/[?&]sort=added/);
});

test('popups use the theme and stay inside the window', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 480 });
	await page.goto('/releases');
	await page.evaluate(() => {
		document.documentElement.style.setProperty('--popup-background', 'rgb(1, 2, 3)');
		document.documentElement.style.setProperty('--font-family-body', 'monospace');
	});
	await page.getByRole('combobox', { name: 'Sort by' }).click();
	const popup = page.getByRole('listbox', { name: 'Sort by' });
	await expect(popup).toHaveCSS('background-color', 'rgb(1, 2, 3)');
	await expect(popup).toHaveCSS('font-family', 'monospace');
	const box = await popup.boundingBox();
	expect(box?.x).toBeGreaterThanOrEqual(0);
	expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
});

const many = Array.from({ length: 60 }, (_, index) => release(index + 1));

async function serveMany(page: Page) {
	const calls: string[] = [];
	await page.route('**/v1/**', async (route) => {
		const url = new URL(route.request().url());
		if (url.searchParams.get('page_size') === '1') return route.fallback();
		calls.push(url.pathname);
		if (!/^\/v1\/(artists\/artist-1\/)?releases$/.test(url.pathname)) return route.fallback();
		const from = (Number(url.searchParams.get('page') ?? 1) - 1) * 25;
		await route.fulfill({
			json: {
				releases: many.slice(from, from + 25),
				next_page_token: from + 25 < many.length ? String(from + 25) : '',
				total_size: many.length
			}
		});
	});
	return calls;
}

test('going back returns to the same place in a long list', async ({ page }) => {
	const calls = await serveMany(page);
	await page.goto('/releases');
	await page.getByRole('button', { name: 'Next page' }).click();
	await expect(page.getByText('Showing 26 to 50 of 60')).toBeVisible();
	const link = page.getByRole('link', { name: 'Release 26', exact: true });
	await page.evaluate(() => scrollTo(0, 400));
	const place = await page.evaluate(() => scrollY);
	expect(place).toBeGreaterThan(0);
	await link.evaluate((element: HTMLElement) => element.click());
	await expect(page).toHaveURL('/releases/release-26');
	await page.goBack();
	await expect(page.getByText('Showing 26 to 50 of 60')).toBeVisible();
	expect(await page.evaluate(() => scrollY)).toBe(place);
	expect(calls.filter((path) => path === '/v1/releases')).toHaveLength(2);

	await page.getByRole('link', { name: 'Releases', exact: true }).click();
	await page.getByRole('link', { name: 'Artists', exact: true }).click();
	await page.getByRole('link', { name: 'Releases', exact: true }).click();
	await expect(page.getByText('Showing 1 to 25 of 60')).toBeVisible();
});

test('turning pages with the keyboard goes to the start of the list', async ({ page }) => {
	await serveMany(page);
	await page.goto('/releases');
	const next = page.getByRole('button', { name: 'Next page' });
	await next.press('Enter');
	await expect(page.getByText('Showing 26 to 50 of 60')).toBeVisible();
	const list = page.getByRole('list', { name: 'Releases', exact: true });
	await expect(list).toBeFocused();
	await expect(list).toBeInViewport();
	await next.press('Enter');
	await expect(page.getByText('Showing 51 to 60 of 60')).toBeVisible();
	await expect(next).toBeDisabled();
	await page.getByRole('button', { name: 'Previous page' }).press('Enter');
	await expect(page.getByLabel('Page, 1 to 3')).toHaveValue('2');
	await page.getByRole('button', { name: 'First page' }).press('Enter');
	await expect(page.getByLabel('Page, 1 to 3')).toHaveValue('1');
});

test('a list goes straight to a page number and to the last page', async ({ page }) => {
	const calls = await serveMany(page);
	await page.goto('/releases');
	const number = page.getByLabel('Page, 1 to 3');
	await number.fill('3');
	await number.press('Enter');
	await expect(page.getByText('Showing 51 to 60 of 60')).toBeVisible();
	await expect(page.getByRole('list', { name: 'Releases', exact: true })).toBeFocused();
	await page.getByRole('button', { name: 'First page' }).click();
	await expect(page.getByText('Showing 1 to 25 of 60')).toBeVisible();
	await page.getByRole('button', { name: 'Last page' }).click();
	await expect(page.getByText('Showing 51 to 60 of 60')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Last page' })).toBeDisabled();
	expect(calls.filter((path) => path === '/v1/releases')).toHaveLength(4);

	await number.fill('two');
	await number.press('Enter');
	await expect(number).toHaveValue('3');
	await number.fill('99');
	await number.press('Enter');
	await expect(number).toHaveValue('3');
	await number.fill('2');
	await number.blur();
	await expect(number).toHaveValue('3');
	expect(calls.filter((path) => path === '/v1/releases')).toHaveLength(4);
});

test('filtering the releases of an artist does not load the artist again', async ({ page }) => {
	const calls = await serveMany(page);
	await page.goto('/artists/artist-1');
	await page.getByLabel('Album').check();
	await expect(page).toHaveURL(/type=album/);
	await expect(page.getByText('Showing 1 to 25 of 60')).toBeVisible();
	expect(calls.filter((path) => path === '/v1/artists/artist-1')).toHaveLength(1);
	expect(calls.filter((path) => path === '/v1/artists/artist-1/releases')).toHaveLength(2);
});

test('pointing at a link that is not the title of a release asks for nothing', async ({ page }) => {
	const calls = await serveMany(page);
	await page.goto('/releases');
	await expect(page.getByRole('link', { name: 'Release 1', exact: true })).toBeVisible();
	await page.getByRole('main').getByRole('link', { name: 'Björk' }).first().hover();
	await page.waitForTimeout(500);
	await page.getByRole('banner').getByRole('link', { name: 'New music' }).hover();
	await page.waitForTimeout(500);
	expect(calls).toEqual(['/v1/releases']);
});

test('a page has a title while it loads and when it fails', async ({ page }) => {
	await page.goto('/artists');
	let fail = () => {};
	const failed = new Promise<void>((resolve) => (fail = resolve));
	await page.route('**/v1/artists/artist-1', async (route) => {
		await failed;
		await route.fulfill({ status: 404, json: {} });
	});
	await page.getByRole('link', { name: 'Björk', exact: true }).click();
	await expect(page).toHaveTitle('Artist · SSingh.Net Music');
	await expect(page.locator('#svelte-announcer')).toHaveText('Artist · SSingh.Net Music');
	fail();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Artist');
	await expect(page.getByRole('alert')).toHaveText('Not found.');
});

test('a script that was put into the page does not run', async ({ page }) => {
	await page.goto('/releases');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	const ran = await page.evaluate(() => {
		const script = document.createElement('script');
		script.textContent = 'document.title = "ran"';
		document.body.append(script);
		const image = document.createElement('div');
		image.setAttribute('onclick', 'document.title = "ran"');
		document.body.append(image);
		image.click();
		return document.title === 'ran';
	});
	expect(ran).toBe(false);
});

test('a narrow screen shows the first tracks until all are asked for', async ({ page }) => {
	const tracks = Array.from({ length: 8 }, (_, index) => ({
		position: index + 1,
		number: '',
		title: `Track ${index + 1}`,
		artist_credits: [credit],
		recording_id: ''
	}));
	await page.route('**/v1/releases/release-1', (route) =>
		route.fulfill({
			json: {
				release: {
					...releases[0],
					secondary_types: [],
					record_labels: [],
					tags: [],
					links: [],
					new_music: [],
					other_editions: [],
					media: [{ position: 1, format: 'CD', title: '', tracks }]
				}
			}
		})
	);
	await page.goto('/releases/release-1');
	const shown = page.getByRole('region', { name: 'Tracks' }).getByRole('listitem');
	const toggle = page.getByRole('button', { name: /^Show (all|fewer)/ });
	await expect(shown).toHaveCount(8);
	await expect(toggle).toBeHidden();
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(shown).toHaveCount(6);
	await toggle.press('Enter');
	await expect(shown).toHaveCount(8);
	await expect(toggle).toHaveText('Show fewer tracks');
	await expect(toggle).toBeFocused();
});

test('filters apply by themselves and can be cleared', async ({ page }) => {
	await page.goto('/releases');
	const album = page.getByRole('checkbox', { name: 'Album' });
	await album.press('Space');
	await expect(page).toHaveURL('/releases?type=album');
	await expect(album).toBeFocused();
	const from = page.getByRole('slider', { name: 'From year' });
	const first = Number(await from.getAttribute('aria-valuemin'));
	await from.press('ArrowRight');
	await from.press('ArrowRight');
	await expect(page).toHaveURL(`/releases?type=album&from=${first + 2}`);
	await expect(from).toBeFocused();
	await page.getByRole('combobox', { name: 'Sort by' }).press('t');
	await expect(page).toHaveURL(`/releases?type=album&from=${first + 2}&sort=title`);
	await page.getByRole('link', { name: 'Clear filters' }).click();
	await expect(page).toHaveURL('/releases?sort=title');
	await expect(album).not.toBeChecked();
	await expect(from).toHaveAttribute('aria-valuenow', String(first));
	await page.goBack();
	await expect(album).toBeChecked();
	await expect(from).toHaveAttribute('aria-valuenow', String(first + 2));
});

test('on a phone the filters open from a button and stay open', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/releases');
	const album = page.getByRole('checkbox', { name: 'Album' });
	const toggle = page.getByRole('button', { name: /^Filters/ });
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await expect(album).toBeHidden();
	await toggle.press('Enter');
	await album.press('Space');
	await expect(page).toHaveURL(/type=album/);
	await expect(album).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(album).toBeHidden();
	await expect(toggle).toHaveText('Filters (1)');
	await expect(toggle).toBeFocused();
});
