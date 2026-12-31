import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mock } from './mocks.ts';

const targetSize = { rules: { 'target-size': { enabled: true } } };

const problems = async (page: Page) =>
	(await new AxeBuilder({ page }).options(targetSize).analyze()).violations.map(
		({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' ')}`
	);

const looks = [
	{ colorScheme: 'light', width: 320 },
	{ colorScheme: 'dark', width: 1280 }
] as const;

const publicPaths = [
	'/new-music',
	'/releases',
	'/releases/release-1',
	'/reviews',
	'/reviews/review-1',
	'/charts',
	'/artists/artist-1',
	'/labels',
	'/labels/label-1',
	'/tags',
	'/tags/tag-1',
	'/lists/list-1',
	'/users/ann',
	'/users/ann/charts',
	'/users/ann/lists',
	'/users/ann/followers',
	'/users/ann/following',
	'/users/ann/statistics',
	'/search?q=a',
	'/sign-in',
	'/nowhere'
];

const signedInPaths = [
	'/library/to-listen',
	'/library/listened',
	'/library/reviews',
	'/library/lists',
	'/library/stats',
	'/library/spotify',
	'/settings',
	'/releases/release-1',
	'/reviews/review-1',
	'/lists/list-1',
	'/users/ann/lists',
	'/admin',
	'/admin/pending',
	'/admin/pending/pending-1',
	'/admin/queues/covers',
	'/admin/metadata',
	'/admin/metadata?q=a&type=track',
	'/admin/metadata?q=a&type=artist',
	'/admin/reviews',
	'/admin/releases/release-1',
	'/admin/artists/artist-1',
	'/admin/labels/label-1',
	'/admin/tags',
	'/admin/tags/tag-1',
	'/admin/users',
	'/admin/users/user-1'
];

for (const { colorScheme, width } of looks) {
	test.describe(`${colorScheme} at ${width} pixels`, () => {
		test.use({ colorScheme, viewport: { width, height: 640 } });

		for (const [signedIn, paths] of [
			[false, publicPaths],
			[true, signedInPaths]
		] as const) {
			for (const path of paths) {
				const who = signedIn ? 'a signed-in admin' : 'a visitor';
				test(`${path} passes the automatic checks for ${who}`, async ({ page }) => {
					await mock(page, { signedIn });
					await page.goto(path);
					await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
					await expect(page.getByText('Loading…')).toHaveCount(0);
					await expect(page.getByText('Something went wrong')).toHaveCount(0);
					expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
					expect(await problems(page)).toEqual([]);
				});
			}
		}
	});
}

test('every component passes the automatic checks', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/components');
	await expect(page.locator('#admin-Users')).toBeAttached();
	const found = await new AxeBuilder({ page })
		.include('main')
		.options({
			rules: {
				...targetSize.rules,
				'heading-order': { enabled: false },
				'landmark-unique': { enabled: false }
			}
		})
		.analyze();
	expect(found.violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
});
