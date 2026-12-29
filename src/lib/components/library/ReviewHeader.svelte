<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import ArtistCredits from '#lib/components/catalog/ArtistCredits.svelte';
	import CoverTint from '#lib/components/catalog/CoverTint.svelte';
	import ReleaseCover from '#lib/components/catalog/ReleaseCover.svelte';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { smallCover } from '#lib/covers.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate } from '#lib/format.ts';

	let { release }: { release: ReleaseSummary } = $props();

	const href = $derived(resolve('/releases/[id]', { id: release.id }));
	const type = $derived(typeLabel(release.type));
	const released = $derived(formatDate(release.release_date));
	const edition = $derived(release.edition_note || release.disambiguation);
</script>

<header class="review-header">
	<CoverTint src={smallCover(release)} />
	<a class="cover" {href} tabindex="-1" aria-hidden="true">
		<ReleaseCover src={smallCover(release)} type={release.type} />
	</a>
	<div class="about">
		<PageTitle title="Review of {release.title}">
			<span class="kind">Review of</span>
			<a {href}>{release.title}</a>
		</PageTitle>
		<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
		{#if edition}<div class="muted">{edition}</div>{/if}
		<div class="facts">
			{#if type}<span class="type">{type}</span>{/if}
			{#if released}<span>{released}</span>{/if}
		</div>
	</div>
</header>

<style>
	.review-header {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: var(--review-cover-size) minmax(0, 1fr);
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
	}

	.review-header :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.review-header :global(a) {
		color: inherit;
		text-decoration: none;
	}

	@media (hover: hover) {
		.review-header :global(a:hover) {
			text-decoration: underline;
		}
	}

	.about {
		align-self: center;
		min-inline-size: 0;
		padding: var(--review-header-padding);
		overflow-wrap: anywhere;
	}

	.about :global(h1) {
		margin: 0;
		font-size: var(--review-title-size);
		line-height: 1.15;
	}

	.kind {
		display: block;
		padding-block-end: calc(var(--space-small) / 2);
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
		font-weight: normal;
	}

	.artists {
		padding-block-start: calc(var(--space-small) / 2);
	}

	.muted,
	.facts {
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--space-small) / 2) var(--space-small);
		padding-block-start: var(--space-small);
	}

	.type {
		border: var(--type-border);
		border-radius: var(--card-radius);
		padding: 0 0.5em;
	}
</style>
