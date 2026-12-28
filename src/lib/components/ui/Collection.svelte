<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';

	type Props = {
		items: T[];
		key: (item: T) => string;
		item: Snippet<[T]>;
		label?: string;
		rows?: boolean;
		element?: HTMLElement;
	};

	let { items, key, item, label, rows = false, element = $bindable() }: Props = $props();
</script>

<ul bind:this={element} class={['collection', { rows }]} role="list" aria-label={label}>
	{#each items as entry (key(entry))}
		<li>{@render item(entry)}</li>
	{/each}
</ul>

<style>
	.collection {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(var(--collection-item-size), 100%), 1fr));
		gap: var(--space-medium);
		padding: 0;
		list-style: none;
	}

	.collection.rows {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		margin: 0;
	}

	.rows > li {
		padding-block: var(--panel-padding);
	}

	.rows > li:first-child {
		padding-block-start: 0;
	}

	.rows > li:last-child {
		padding-block-end: 0;
	}

	.rows > li + li {
		border-block-start: var(--row-border);
	}

	.collection > li {
		min-inline-size: 0;
	}

	.collection:has(> li > :global(.release-card)):not(:has(> li > :global(:not(.release-card)))) {
		row-gap: 0;
	}

	.collection:has(> li > :global(.release-card)):not(:has(> li > :global(:not(.release-card))))
		> li {
		display: grid;
		grid-row: span 7;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		margin-block-end: var(--space-medium);
	}
</style>
