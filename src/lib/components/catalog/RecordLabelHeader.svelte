<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { DescribedRecordLabel } from '#lib/api/catalog.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { countryName } from './country.ts';
	import { recordLabelDates } from './record-label-facts.ts';
	import RecordLabelLink from './RecordLabelLink.svelte';

	let { label, children }: { label: DescribedRecordLabel; children?: Snippet } = $props();

	const details = $derived(label.details);
</script>

<header class="record-label-header">
	<PageTitle title={label.name} />
	<div class="facts">
		{#if details}
			{#if details.country}<span>{countryName(details.country)}</span>{/if}
			{#each recordLabelDates(details) as date (date)}<span>{date}</span>{/each}
			{#if details.parents.length > 0}
				<span>
					Part of
					{#each details.parents as parent, index (index)}{index > 0
							? ', '
							: ''}{#if parent.id}<RecordLabelLink label={parent} />{:else}{parent.name}{/if}{/each}
				</span>
			{/if}
		{/if}
		{@render children?.()}
	</div>
</header>

<style>
	.record-label-header {
		--color-link: var(--color-text);
		--color-link-visited: var(--color-text);

		overflow-wrap: anywhere;
	}

	.record-label-header :global(h1) {
		margin: 0;
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--space-small) / 2) var(--space-medium);
		padding-block-start: calc(var(--space-small) / 2);
		color: var(--color-text-muted);
	}

	.facts:empty {
		display: none;
	}
</style>
