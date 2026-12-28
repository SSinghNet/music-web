<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import { Image } from '#lib/components/ui/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';

	let { release, children }: { release: ReleaseSummary; children?: Snippet } = $props();
</script>

<article class="release-card">
	<Image src={release.cover_url} alt="" size="cover" />
	<div class="heading">
		<a class="title" href={resolve('/releases/[id]', { id: release.id })}>{release.title}</a>
		{#if release.average_score !== undefined}
			<div class="score">
				<span class="score-label">Average score:</span>
				{formatNumber(release.average_score)}
			</div>
		{/if}
	</div>
	<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
	<div class="details">
		{#if release.edition_note || release.disambiguation}
			<div>{release.edition_note || release.disambiguation}</div>
		{/if}
		<div>
			{[typeLabel(release.type), formatDate(release.release_date)].filter(Boolean).join(', ')}
		</div>
		{@render children?.()}
	</div>
</article>

<style>
	.release-card {
		--cover-size: 100%;
	}

	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-small);
		margin-block-start: var(--space-small);
	}

	.title {
		min-inline-size: 0;
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
	}

	.score {
		position: relative;
		color: var(--color-link);
		font-size: var(--font-size-score);
		font-weight: var(--font-weight-strong);
		line-height: calc(1.25 * var(--font-size-title));
	}

	.score-label {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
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

	.details {
		margin-block-start: calc(var(--space-small) / 2);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
