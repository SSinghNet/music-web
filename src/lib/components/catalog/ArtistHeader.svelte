<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Artist } from '#lib/api/catalog.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { formatDate } from '#lib/format.ts';
	import ArtistPicture from './ArtistPicture.svelte';
	import { countryName } from './country.ts';
	import CoverTint from './CoverTint.svelte';
	import ImageCredit from './ImageCredit.svelte';

	let { artist, children }: { artist: Artist; children?: Snippet } = $props();

	const began = $derived(formatDate(artist.begin_date));
	const ended = $derived(formatDate(artist.end_date));
</script>

<header class="artist-header">
	<CoverTint src={artist.image_url} />
	<div class="picture">
		<ArtistPicture src={artist.image_url} alt="Photo of {artist.name}" />
	</div>
	<div class="about">
		<div class="names">
			<PageTitle title={artist.name} />
			{#if artist.disambiguation}<div class="note">{artist.disambiguation}</div>{/if}
		</div>
		<div class="facts">
			{#if artist.country}<span>{countryName(artist.country)}</span>{/if}
			{#if began}<span>Born or formed {began}</span>{/if}
			{#if ended}<span>Died or disbanded {ended}</span>{/if}
			{#if children}<div class="more">{@render children()}</div>{/if}
		</div>
		{#if artist.image_credit}
			<div class="credit"><ImageCredit credit={artist.image_credit} /></div>
		{/if}
	</div>
</header>

<style>
	.artist-header {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: var(--artist-header-picture-size) minmax(0, 1fr);
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
	}

	.artist-header :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.picture :global(.artist-picture) {
		contain: size;
		aspect-ratio: auto;
		block-size: 100%;
		min-block-size: var(--artist-header-picture-size);
	}

	.about {
		display: flex;
		flex-direction: column;
		gap: var(--space-small);
		min-inline-size: 0;
		padding: var(--review-header-padding);
		overflow-wrap: anywhere;
	}

	.names {
		margin-block-start: auto;
	}

	.names :global(h1) {
		margin: 0;
		font-size: var(--release-title-size);
		line-height: 1.15;
	}

	.note {
		padding-block-start: calc(var(--space-small) / 2);
	}

	.note,
	.facts {
		color: var(--card-text-muted);
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--space-small) / 2) var(--space-medium);
	}

	.facts :global(a) {
		color: inherit;
	}

	.more {
		margin-block: calc(-1 * var(--space-small));
	}

	.more:empty {
		display: none;
	}

	.credit {
		margin-block-start: auto;
	}
</style>
