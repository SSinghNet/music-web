<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';
	import ReleaseCover from './ReleaseCover.svelte';

	type Props = { release: ReleaseSummary; ribbon?: string; top?: Snippet; children?: Snippet };

	let { release, ribbon, top, children }: Props = $props();
</script>

<article class="release-card">
	{@render top?.()}
	<ReleaseCover src={release.cover_url} type={release.type} {ribbon} />
	<div class="about">
		<a class="title" href={resolve('/releases/[id]', { id: release.id })}>{release.title}</a>
		<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
		<div class="details">
			{#if release.edition_note || release.disambiguation}
				<div>{release.edition_note || release.disambiguation}</div>
			{/if}
			{#if release.release_date}<div>{formatDate(release.release_date)}</div>{/if}
		</div>
	</div>
	{#if children}<div class="more">{@render children()}</div>{/if}
	{#if release.average_score !== undefined}
		<div class="score">
			Average score: <strong>{formatNumber(release.average_score)}</strong>
		</div>
	{/if}
</article>

<style>
	.release-card {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		block-size: 100%;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
	}

	.about,
	.more,
	.score {
		padding: var(--card-padding);
	}

	.title {
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
	}

	.artists :global(a) {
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

	.details,
	.score {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.details {
		margin-block-start: calc(var(--space-small) / 2);
	}

	.more {
		border-block-start: var(--card-border);
		font-size: var(--font-size-small);
	}

	.score {
		margin-block-start: auto;
		border-block-start: var(--card-border);
	}

	.score strong {
		color: var(--color-link);
		font-weight: var(--font-weight-strong);
	}
</style>
