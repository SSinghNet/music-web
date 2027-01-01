import { expect, test, type Page } from '@playwright/test';
import { answersWith } from './mocks.ts';

const slowTexts = {
	'a wide table': `${'a|'.repeat(1_000)}\n${'-|'.repeat(1_000)}\n${'b\n'.repeat(1_000)}`,
	'open emphasis': '*a_'.repeat(16_000),
	'a very long list': '- a\n'.repeat(12_500),
	'one long word': 'a'.repeat(50_000)
};

test.setTimeout(30_000);

async function open(page: Page, path: string, text: string) {
	const { everything } = answersWith('Pop');
	const review = { ...everything.review, text_markdown: text };
	await page.route('**/v1/**', (route) =>
		route.fulfill({ json: { ...everything, review, reviews: [review] } })
	);
	await page.goto(path);
}

for (const [name, text] of Object.entries(slowTexts)) {
	test(`${name} does not freeze the reviews`, { tag: '@safari' }, async ({ page }) => {
		const start = text.slice(0, 20).split('\n')[0];
		await open(page, '/reviews', text);
		const excerpt = page.locator('.excerpt');
		await expect(excerpt).toContainText(start);
		expect((await excerpt.textContent())?.length).toBeLessThanOrEqual(1_000);

		await page.getByRole('button', { name: /^Reviewed: details of/ }).press('Enter');
		await expect(page.getByRole('dialog').locator('.review-text')).toContainText(start);
		await page.keyboard.press('Escape');

		await page.getByRole('link', { name: /^See review of/ }).click();
		await expect(page).toHaveURL('/reviews/review-1');
		await expect(page.locator('.review-text')).toContainText(start);
	});
}

test('only a very long word is shown without kerning', { tag: '@safari' }, async ({ page }) => {
	const shown = page.locator('.review-text');
	await open(page, '/reviews/review-1', 'Ordinary words. '.repeat(1_000));
	await expect(shown).toHaveCSS('font-kerning', 'auto');
	await open(page, '/reviews/review-1', slowTexts['one long word']);
	await expect(shown).toHaveCSS('font-kerning', 'none');
});
