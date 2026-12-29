<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { List } from '#lib/api/library.ts';
	import CoverTint from '#lib/components/catalog/CoverTint.svelte';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { smallCovers } from '#lib/covers.ts';
	import { formatNumber } from '#lib/format.ts';
	import ListCovers from './ListCovers.svelte';
	import PlainText from './PlainText.svelte';
	import UserLink from './UserLink.svelte';

	let { list, children }: { list: List; children?: Snippet } = $props();

	const covers = $derived(smallCovers(list));
</script>

<header class="list-header">
	<CoverTint src={covers[0] ?? ''} />
	<ListCovers {covers} />
	<div class="about">
		<div class="top">
			<div class="names">
				<PageTitle title={list.name} />
				{#if list.user}<div class="by">By <UserLink user={list.user} /></div>{/if}
			</div>
			{@render children?.()}
		</div>
		<div class="count">
			{formatNumber(list.item_count)}
			{list.item_count === 1 ? 'release' : 'releases'}
		</div>
		{#if list.description}
			<div class="description"><PlainText text={list.description} /></div>
		{/if}
	</div>
</header>

<style>
	.list-header {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: var(--list-cover-size) minmax(0, 1fr);
		align-items: start;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
	}

	.list-header :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.list-header :global(a) {
		color: inherit;
		text-decoration: none;
	}

	@media (hover: hover) {
		.list-header :global(a:hover) {
			text-decoration: underline;
		}
	}

	.about {
		align-self: center;
		min-inline-size: 0;
		padding: var(--review-header-padding);
		overflow-wrap: anywhere;
	}

	.top {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-small);
	}

	.names {
		min-inline-size: 0;
	}

	.names :global(h1) {
		margin: 0;
		font-size: var(--review-title-size);
		line-height: 1.15;
	}

	.by {
		padding-block-start: calc(var(--space-small) / 2);
	}

	.count {
		padding-block-start: var(--space-small);
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}

	.description {
		max-inline-size: var(--reading-width);
		padding-block-start: var(--space-small);
		line-height: var(--reading-line-height);
	}

	.description :global(p) {
		margin: 0;
	}
</style>
