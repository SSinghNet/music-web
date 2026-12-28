import { render } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import Page from './WithTooltips.svelte';
import { cssOf, kindOf } from './tokens.ts';

const indexes = import.meta.glob<Record<string, unknown>>('/src/lib/components/*/index.ts', {
	eager: true
});
const files = import.meta.glob('/src/lib/components/*/*.svelte');
const sources = Object.values(
	import.meta.glob<string>('./*Samples.svelte', { eager: true, query: '?raw', import: 'default' })
).join('\n');

const folderOf = (path: string) => path.split('/').at(-2);
const isComponent = (name: string) => /^[A-Z]/.test(name) && !/^[A-Z][a-z]+Pager$/.test(name);

const exported = Object.entries(indexes).flatMap(([path, module]) =>
	Object.keys(module)
		.filter(isComponent)
		.map((name) => `${folderOf(path)}-${name}`)
);
const all = [
	...new Set([
		...exported,
		...Object.keys(files).map(
			(path) => `${folderOf(path)}-${path.split('/').at(-1)?.replace('.svelte', '')}`
		)
	])
];

it('has a sample of every component', () => {
	const { container } = render(Page);
	const missing = all.filter((id) => !container.querySelector(`[id="${id}"]`));
	const unused = all.filter((id) => {
		const section = container.querySelector(`[id="${id}"]`)?.closest('section');
		const partsOnly = section?.hasAttribute('data-parts-only');
		return !partsOnly && !new RegExp(`<${id.split('-')[1]}[\\s/>]`).test(sources);
	});

	expect(exported.length).toBeGreaterThan(50);
	expect(missing).toEqual([]);
	expect(unused).toEqual([]);
}, 30_000);

it('writes the changed tokens as CSS', () => {
	expect(cssOf({ '--space-small': '1rem', '--color-text': 'red' })).toBe(
		':root {\n\t--space-small: 1rem;\n\t--color-text: red;\n}\n'
	);
});

it.each([
	['--color-link', 'color'],
	['--control-background', 'color'],
	['--control-font-family', 'font'],
	['--border-width', 'length'],
	['--border-style', 'border-style'],
	['--control-border', 'border'],
	['--control-radius', 'radius'],
	['--content-max-width', 'length'],
	['--separator', 'border'],
	['--dialog-shadow', 'shadow'],
	['--select-mark', 'mark'],
	['--disclosure-mark-open', 'mark'],
	['--dialog-padding', 'length'],
	['--something-new', 'other']
])('shows %s as a %s', (name, kind) => {
	expect(kindOf(name)).toBe(kind);
});
