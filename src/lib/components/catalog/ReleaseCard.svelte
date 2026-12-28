<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import type { Review } from '#lib/api/library.ts';
	import ReleaseActivity from '#lib/components/library/ReleaseActivity.svelte';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';
	import ReleaseCover from './ReleaseCover.svelte';

	type Props = {
		release: ReleaseSummary;
		ribbon?: string;
		review?: Review;
		chartScore?: number;
		myScore?: number;
		listened?: boolean;
		checkId?: string;
		onchange?: () => void;
		top?: Snippet;
		children?: Snippet;
	};

	let {
		release,
		ribbon,
		review,
		chartScore,
		myScore,
		listened = false,
		checkId,
		onchange,
		top,
		children
	}: Props = $props();

	const type = $derived(typeLabel(release.type));
	const reviewed = $derived(
		review !== undefined ||
			chartScore !== undefined ||
			myScore !== undefined ||
			release.average_score !== undefined
	);
	const edition = $derived(release.edition_note || release.disambiguation);
</script>

<article class="release-card">
	<div class="panel">
		{#if release.cover_url}<img class="tint" src={release.cover_url} alt="" loading="lazy" />{/if}
	</div>
	{#if top}<div class="top">{@render top()}</div>{/if}
	<div class="cover"><ReleaseCover src={release.cover_url} type={release.type} {ribbon} /></div>
	<div class="about">
		<div class="names">
			<a class="title" href={resolve('/releases/[id]', { id: release.id })}>{release.title}</a>
			<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
			{#if edition}<div class="edition">{edition}</div>{/if}
		</div>
		{#if reviewed || listened}
			<ReleaseActivity id={checkId} {release} {review} {chartScore} {reviewed} {onchange} />
		{/if}
	</div>
	<div class="facts">
		<span>{formatDate(release.release_date, 'short')}</span>
		{#if type}<span class="type">{type}</span>{/if}
	</div>
	{#if children}<div class="more">{@render children()}</div>{/if}
	{#if myScore !== undefined}
		<div class="footnote">
			<span>Your score {myScore}</span>
			{#if release.average_score !== undefined}
				<span>Average {formatNumber(release.average_score)}</span>
			{/if}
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
		transition: translate var(--card-transition);
	}

	.panel {
		position: relative;
		z-index: -1;
		grid-area: 2 / 1 / 7 / 2;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
		transition: box-shadow var(--card-transition);
	}

	.top ~ .cover,
	.release-card:has(> .top) .panel {
		border-start-start-radius: 0;
	}

	.release-card:hover {
		translate: 0 var(--card-lift);
	}

	.release-card:hover .panel {
		box-shadow: var(--card-shadow-raised);
	}

	.release-card :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.tint {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		filter: var(--card-tint-filter);
		opacity: var(--card-tint-strength);
		scale: 1.5;
	}

	.top {
		align-self: end;
		grid-row: 1;
		grid-column: 1;
	}

	.cover {
		margin: 1px 1px 0;
		border-radius: var(--card-radius) var(--card-radius) 0 0;
		overflow: hidden;
		grid-row: 2;
		grid-column: 1;
	}

	.about {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-small);
		grid-row: 3;
		grid-column: 1;
		padding: var(--card-padding) var(--card-padding) 0;
	}

	.names {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.title {
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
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

	.facts {
		grid-row: 4;
		grid-column: 1;
		padding: calc(var(--space-small) / 2) var(--card-padding) var(--card-padding);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-small);
	}

	.type {
		border: var(--type-border);
		border-radius: var(--card-radius);
		padding: 0 0.5em;
		font-size: var(--type-font-size);
	}

	.edition {
		padding-block-start: calc(var(--space-small) / 2);
	}

	.edition,
	.facts {
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}

	.more {
		grid-row: 5;
		grid-column: 1;
		border-block-start: var(--card-border);
		padding: var(--card-padding);
		font-size: var(--font-size-small);
	}

	.footnote {
		grid-row: 6;
		grid-column: 1;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 var(--space-small);
		padding: 0 var(--card-padding) calc(var(--space-small) / 2);
		color: var(--card-text-muted);
		font-size: var(--footnote-font-size);
	}
</style>
