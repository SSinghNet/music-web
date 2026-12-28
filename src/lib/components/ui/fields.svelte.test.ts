import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { flushSync } from 'svelte';
import { expect, test, vi } from 'vitest';
import { CheckboxGroup, Select, TextField } from './index.ts';

const options = [
	{ value: 'album', label: 'Album' },
	{ value: 'ep', label: 'EP' }
];

test('TextField binds text in both directions', async () => {
	const props = $state({ label: 'Search', name: 'q', type: 'search' as const, value: 'a' });
	render(TextField, { props });
	const input = screen.getByLabelText<HTMLInputElement>('Search');
	expect(input.name).toBe('q');
	expect(input.type).toBe('search');

	await userEvent.type(input, 'b');
	expect(props.value).toBe('ab');

	flushSync(() => (props.value = ''));
	expect(input.value).toBe('');
});

test('TextField binds numbers and uses null when empty', async () => {
	const props = $state({
		label: 'Year',
		name: 'year',
		type: 'number' as const,
		value: null as number | null,
		min: 1900
	});
	render(TextField, { props });
	const input = screen.getByLabelText<HTMLInputElement>('Year');
	expect(input.min).toBe('1900');

	await userEvent.type(input, '1999');
	expect(props.value).toBe(1999);

	await userEvent.clear(input);
	expect(props.value).toBeNull();
});

test('fields with the same name keep separate labels', () => {
	render(TextField, { label: 'First', name: 'q', value: '1' });
	render(TextField, { label: 'Second', name: 'q', value: '2' });
	expect(screen.getByLabelText<HTMLInputElement>('First').value).toBe('1');
	expect(screen.getByLabelText<HTMLInputElement>('Second').value).toBe('2');
});

test('Select binds in both directions', async () => {
	const onchange = vi.fn();
	const props = $state({ label: 'Type', name: 'type', value: 'ep', options, onchange });
	render(Select, { props });
	const select = screen.getByRole('combobox', { name: 'Type' });
	const form = document.body.querySelector<HTMLInputElement>('input[name=type]');
	expect(select).toHaveTextContent('EP');
	expect(form).toHaveValue('ep');

	select.focus();
	await userEvent.keyboard('a');
	expect(props.value).toBe('album');
	expect(onchange).toHaveBeenCalledOnce();

	flushSync(() => (props.value = 'ep'));
	expect(select).toHaveTextContent('EP');
	expect(form).toHaveValue('ep');
});

test('CheckboxGroup binds a new array and reports the change after updating', async () => {
	const initial = Object.freeze(['ep']) as string[];
	const seen: string[][] = [];
	const props = $state.raw({ current: initial });
	const bound = {
		legend: 'Types',
		name: 'type',
		options,
		get values() {
			return props.current;
		},
		set values(next: string[]) {
			props.current = next;
		},
		onchange: () => seen.push([...props.current])
	};
	render(CheckboxGroup, { props: bound });
	expect(screen.getByRole('group', { name: 'Types' })).toBeTruthy();
	const album = screen.getByRole('checkbox', { name: 'Album' });
	const ep = screen.getByRole('checkbox', { name: 'EP' });
	expect(album).not.toBeChecked();
	expect(ep).toBeChecked();

	await userEvent.click(album);
	await userEvent.click(ep);
	expect(seen).toEqual([['ep', 'album'], ['album']]);
	expect(initial).toEqual(['ep']);
});

test('CheckboxGroup follows outside changes after a click', async () => {
	const props = $state({ legend: 'Types', name: 'type', options, values: [] as string[] });
	render(CheckboxGroup, { props });
	const album = screen.getByRole('checkbox', { name: 'Album' });
	await userEvent.click(album);
	expect(props.values).toEqual(['album']);

	flushSync(() => (props.values = []));
	expect(album).not.toBeChecked();
});

test('checked boxes are submitted under the same name', async () => {
	const form = document.body.appendChild(document.createElement('form'));
	render(
		CheckboxGroup,
		{ legend: 'Types', name: 'type', options, values: ['ep'] },
		{ baseElement: form }
	);
	await userEvent.click(screen.getByText('Album'));
	expect(new FormData(form).getAll('type')).toEqual(['album', 'ep']);
	form.remove();
});
