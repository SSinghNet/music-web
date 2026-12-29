<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, Sheet } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';

	type Props = {
		open: boolean;
		found?: number;
		one?: string;
		many?: string;
		filters: Snippet;
		children: Snippet;
	};

	let {
		open = $bindable(),
		found,
		one = 'release',
		many = 'releases',
		filters,
		children
	}: Props = $props();

	const show = $derived(
		found === undefined ? `Show ${many}` : `Show ${formatNumber(found)} ${found === 1 ? one : many}`
	);
</script>

<div class="columns">
	{#if !open}
		<div class="side">{@render filters()}</div>
	{/if}
	<div class="results">{@render children()}</div>
</div>

<Sheet title="Filters" bind:open>
	{@render filters()}
	{#snippet actions()}
		<Button kind="primary" onclick={() => (open = false)}>{show}</Button>
	{/snippet}
</Sheet>

<style>
	.columns {
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		align-items: start;
		gap: var(--sidebar-gap);
	}

	.side {
		position: sticky;
		inset-block-start: calc(var(--site-stuck-size) + var(--space-medium));
		max-block-size: calc(100vh - var(--site-stuck-size) - 2 * var(--space-medium));
		overflow-y: auto;
		margin: calc(-1 * var(--space-small));
		padding: var(--space-small);
	}

	.side :global(.filters > :not(.button)) {
		inline-size: 100%;
	}

	.results {
		grid-column: 2;
		min-inline-size: 0;
	}

	.results > :global(:first-child > section:first-child > .heading) {
		margin-block-start: 0;
	}

	.side :global(.filters) {
		flex-flow: column;
		align-items: start;
		gap: var(--filter-group-gap);
	}

	@media (max-width: 50rem), (max-height: 30rem) and (pointer: coarse) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
		}

		.side {
			display: none;
		}

		.results {
			grid-column: 1;
		}
	}
</style>
