import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { expect, test, vi } from 'vitest';
import { ActionButton, ActionForm } from './index.ts';

const children = createRawSnippet(() => ({ render: () => '<span>Delete</span>' }));
const question = 'Delete this list?';

const ask = async (name: string) => {
	await userEvent.click(screen.getByRole('button', { name }));
	return screen.findByRole('alertdialog', { name: question });
};

test('ActionButton runs at once without a question', async () => {
	const action = vi.fn(async () => {});
	render(ActionButton, { action, children });
	await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
	expect(action).toHaveBeenCalledOnce();
	expect(screen.queryByRole('alertdialog')).toBeNull();
});

test('ActionButton runs only after the question is confirmed, with focus back on it', async () => {
	let focused: Element | null = null;
	const action = vi.fn(async () => {
		focused = document.activeElement;
	});
	render(ActionButton, { action, question, label: 'Delete Winter', children });
	await ask('Delete Winter');
	await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(action).not.toHaveBeenCalled();

	await ask('Delete Winter');
	await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
	await waitFor(() => expect(action).toHaveBeenCalledOnce());
	expect(focused).toBe(screen.getByRole('button', { name: 'Delete Winter' }));
});

test('ActionForm asks, waits and reports', async () => {
	let finish = () => {};
	const action = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
	render(ActionForm, {
		label: 'Form',
		submitLabel: 'Go',
		action,
		question,
		waiting: 'Please wait.',
		doneMessage: 'Done.',
		children
	});
	const dialog = await ask('Go');
	expect(action).not.toHaveBeenCalled();
	dialog.querySelectorAll('button')[1].click();
	await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Please wait.'));
	expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('aria-disabled', 'true');
	await userEvent.click(screen.getByRole('button', { name: 'Go' }));
	expect(screen.queryByRole('alertdialog')).toBeNull();
	finish();
	await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Done.'));
	expect(action).toHaveBeenCalledOnce();
});
