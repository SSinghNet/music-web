import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { expect, test } from 'vitest';
import { Message } from './index.ts';

const children = createRawSnippet(() => ({ render: () => '<span>Text</span>' }));

test.each([
	[undefined, 'status'],
	['status', 'status'],
	['error', 'alert']
] as const)('kind %s has role %s', (kind, role) => {
	render(Message, { kind, children });
	expect(screen.getByRole(role).textContent).toContain('Text');
});
