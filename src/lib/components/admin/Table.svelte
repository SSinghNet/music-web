<script lang="ts">
	import type { Snippet } from 'svelte';

	let { wide = false, children }: { wide?: boolean; children: Snippet } = $props();
</script>

<div class={['table', { wide }]}>
	<table>{@render children()}</table>
</div>

<style>
	.table {
		overflow-x: auto;
	}

	table {
		inline-size: 100%;
		border-collapse: collapse;
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
	}

	.wide table {
		min-inline-size: var(--admin-table-min-width);
	}

	.table :global(caption) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.table :global(:is(th, td)) {
		padding: var(--row-padding) var(--space-medium) var(--row-padding) 0;
		text-align: start;
		vertical-align: top;
	}

	.table :global(th) {
		overflow-wrap: normal;
	}

	.wide :global(:is(th, td)) {
		vertical-align: middle;
	}

	.table :global(:is(th, td):last-child) {
		padding-inline-end: 0;
	}

	.table :global(thead th) {
		color: var(--color-text-muted);
		font-weight: normal;
	}

	.table :global(tbody tr) {
		border-block-start: var(--row-border);
	}

	.table :global(p) {
		margin: 0;
	}
</style>
