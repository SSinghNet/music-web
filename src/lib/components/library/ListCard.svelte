<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { List } from '#lib/api/library.ts';
	import CoverTint from '#lib/components/catalog/CoverTint.svelte';
	import { smallCovers } from '#lib/covers.ts';
	import { formatNumber } from '#lib/format.ts';
	import ListCovers from './ListCovers.svelte';
	import UserLink from './UserLink.svelte';

	type Props = { list: List; owned?: boolean; children?: Snippet };

	let { list, owned = false, children }: Props = $props();

	const covers = $derived(smallCovers(list));
</script>

<article class="release-card list-card">
	<div class="panel"><CoverTint src={covers[0] ?? ''} lazy /></div>
	<div class="covers"><ListCovers {covers} /></div>
	<div class="about">
		<a class="title" href={resolve('/lists/[id]', { id: list.id })}>{list.name}</a>
		{#if list.user && !owned}<div class="by">By <UserLink user={list.user} /></div>{/if}
		<div class="count">
			{formatNumber(list.item_count)}
			{list.item_count === 1 ? 'release' : 'releases'}
		</div>
		{#if list.description}<p class="description">{list.description}</p>{/if}
	</div>
	{#if children}<div class="more">{@render children()}</div>{/if}
</article>

<style>
	.list-card {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-row: 1 / -1;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		align-content: start;
		row-gap: 0;
		transition: translate var(--card-transition);
	}

	.panel {
		position: relative;
		z-index: -1;
		grid-area: 2 / 1 / 8 / 2;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
		transition: box-shadow var(--card-transition);
	}

	@media (hover: hover) {
		.list-card:hover {
			translate: 0 var(--card-lift);
		}
	}

	@media (hover: hover) {
		.list-card:hover .panel {
			box-shadow: var(--card-shadow-raised);
		}
	}

	@media (pointer: coarse) {
		.title::after {
			position: absolute;
			inset: 0;
			content: '';
		}

		.by :global(a),
		.more {
			position: relative;
			z-index: 1;
		}
	}

	.covers {
		grid-area: 2 / 1;
		margin: 1px 1px 0;
		border-radius: var(--card-radius) var(--card-radius) 0 0;
		overflow: hidden;
	}

	.list-card :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.list-card :global(a) {
		color: inherit;
		text-decoration: none;
	}

	@media (hover: hover) {
		.list-card :global(a:hover) {
			text-decoration: underline;
		}
	}

	.about {
		grid-area: 3 / 1 / 6 / 2;
		padding: var(--card-padding);
		overflow-wrap: anywhere;
	}

	.title {
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
	}

	.by {
		padding-block-start: var(--card-names-gap);
	}

	.count,
	.description {
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}

	.count {
		padding-block-start: calc(var(--space-small) / 2);
	}

	.description {
		display: -webkit-box;
		margin-block: var(--space-small) 0;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: var(--list-description-lines);
		line-clamp: var(--list-description-lines);
	}

	.more {
		grid-area: 6 / 1;
		border-block-start: var(--card-border);
		padding: var(--card-padding);
		font-size: var(--font-size-small);
	}
</style>
