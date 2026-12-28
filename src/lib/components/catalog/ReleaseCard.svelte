<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';
	import ReleaseCover from './ReleaseCover.svelte';

	type Props = {
		release: ReleaseSummary;
		ribbon?: string;
		average?: boolean;
		top?: Snippet;
		children?: Snippet;
	};

	let { release, ribbon, average = true, top, children }: Props = $props();
</script>

<article class="release-card">
	{#if release.cover_url}<img class="tint" src={release.cover_url} alt="" loading="lazy" />{/if}
	{#if top}<div class="top">{@render top()}</div>{/if}
	<div class="cover"><ReleaseCover src={release.cover_url} type={release.type} {ribbon} /></div>
	<a class="title" href={resolve('/releases/[id]', { id: release.id })}>{release.title}</a>
	<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
	<div class="details">
		{#if release.release_date}<div>{formatDate(release.release_date)}</div>{/if}
		{#if release.edition_note || release.disambiguation}
			<div>{release.edition_note || release.disambiguation}</div>
		{/if}
	</div>
	{#if children}<div class="more">{@render children()}</div>{/if}
	{#if average && release.average_score !== undefined}
		<div class="score">
			<span>Average score:</span> <strong>{formatNumber(release.average_score)}</strong>
		</div>
	{/if}
</article>

<style>
	.release-card {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-row: 1 / -1;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		align-content: start;
		row-gap: 0;
		box-sizing: border-box;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
		transition:
			translate var(--card-transition),
			box-shadow var(--card-transition);
	}

	.release-card:hover {
		box-shadow: var(--card-shadow-raised);
		translate: 0 var(--card-lift);
	}

	.release-card :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.tint {
		position: absolute;
		inset: 0;
		z-index: -1;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		filter: var(--card-tint-filter);
		opacity: var(--card-tint-strength);
		scale: 1.5;
	}

	.top {
		grid-row: 1;
	}

	.cover {
		grid-row: 2;
	}

	.title {
		grid-row: 3;
		padding: var(--card-padding) var(--card-padding) 0;
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
	}

	.artists {
		grid-row: 4;
		padding-inline: var(--card-padding);
	}

	.artists :global(a),
	.more :global(a) {
		color: inherit;
	}

	.title,
	.artists :global(a) {
		text-decoration: none;
	}

	.title:hover,
	.artists :global(a:hover) {
		text-decoration: underline;
	}

	.details {
		grid-row: 5;
		padding: calc(var(--space-small) / 2) var(--card-padding) var(--card-padding);
	}

	.details,
	.score {
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}

	.more,
	.score {
		border-block-start: var(--card-border);
		padding: var(--card-padding);
	}

	.more {
		grid-row: 6;
		font-size: var(--font-size-small);
	}

	.score {
		display: flex;
		align-items: center;
		justify-content: space-between;
		grid-row: 7;
	}

	.score strong {
		border-radius: var(--card-radius);
		padding: 0.125em 0.5em;
		background: var(--badge-background);
		color: var(--badge-text);
		font-weight: var(--font-weight-strong);
	}
</style>
