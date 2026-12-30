import { render, screen } from '@testing-library/svelte';
import { Tooltip } from 'bits-ui';
import { createRawSnippet, mount, unmount } from 'svelte';
import { expect, test, vi } from 'vitest';
import Pagination from './Pagination.svelte';

test('a tap selects the page number again after the browser has moved the caret', async () => {
	const children = createRawSnippet(() => ({
		render: () => '<div></div>',
		setup: (target) => {
			const shown = mount(Pagination, {
				target,
				props: { label: 'Releases', page: 12, pages: 40, onshow: () => {} }
			});
			return () => void unmount(shown);
		}
	}));
	render(Tooltip.Provider, { children });
	const number = screen.getByRole<HTMLInputElement>('textbox', { name: 'Page, 1 to 40' });
	number.focus();
	number.setSelectionRange(0, 0);
	number.click();
	number.setSelectionRange(0, 0);
	await vi.waitFor(() => expect([number.selectionStart, number.selectionEnd]).toEqual([0, 2]));
});
