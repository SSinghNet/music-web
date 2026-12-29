<script lang="ts">
	import type { Snippet } from 'svelte';
	import { creditText, type MetadataCandidate } from '#lib/api/admin.ts';
	import { ExternalLink, Image } from '#lib/components/ui/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate } from '#lib/format.ts';

	type Props = { candidate: MetadataCandidate; matched?: boolean; children: Snippet };

	let { candidate, matched = false, children }: Props = $props();

	const ids = $derived(candidate.musicbrainz);
	const address = $derived(
		ids?.recording_id
			? `recording/${ids.recording_id}`
			: ids?.edition_id
				? `release/${ids.edition_id}`
				: `release-group/${ids?.release_group_id}`
	);
</script>

<article class="candidate-card">
	<div class="cover"><Image src={candidate.cover_url} alt="" size="cover" /></div>
	<div class="about">
		<div class="title">
			<ExternalLink href="https://musicbrainz.org/{address}">{candidate.title}</ExternalLink>
		</div>
		<div>{creditText(candidate.artist_credits)}</div>
		<div class="facts">
			{#if typeLabel(candidate.type)}<span>{typeLabel(candidate.type)}</span>{/if}
			{#if candidate.release_date}<span>{formatDate(candidate.release_date)}</span>{/if}
			{#if candidate.edition_note}
				<span>
					Edition: {candidate.edition_note}{ids?.edition_id ? '' : ' (not found in MusicBrainz)'}
				</span>
			{:else if ids?.edition_id}
				<span>One edition</span>
			{/if}
			{#if matched}<span>Confidence: {Math.round(candidate.confidence * 100)}%</span>{/if}
		</div>
	</div>
	<div class="action">{@render children()}</div>
</article>

<style>
	.candidate-card {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-small) var(--space-medium);
	}

	.cover {
		--cover-size: var(--admin-thumbnail-size);

		flex: none;
		border-radius: var(--card-radius);
		background: var(--sleeve-backdrop);
		font-size: var(--card-tags-font-size);
		overflow: hidden;
	}

	.about {
		flex: 1 1 var(--admin-field-width);
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.title {
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
	}

	.title :global(a) {
		color: var(--color-text);
		text-decoration: none;
	}

	@media (hover: hover) {
		.title :global(a:hover) {
			text-decoration: underline;
		}
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-medium);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.action:empty {
		display: none;
	}
</style>
