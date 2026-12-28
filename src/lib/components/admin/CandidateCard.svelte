<script lang="ts">
	import type { Snippet } from 'svelte';
	import { creditText, type MetadataCandidate } from '#lib/api/admin.ts';
	import { ExternalLink, Image, Stack } from '#lib/components/ui/index.ts';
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

<Stack as="article">
	<Image src={candidate.cover_url} alt="" size="cover" />
	<div>
		<div>
			<ExternalLink href="https://musicbrainz.org/{address}">{candidate.title}</ExternalLink>
		</div>
		<div>{creditText(candidate.artist_credits)}</div>
		<div>{typeLabel(candidate.type)}</div>
		{#if candidate.release_date}<div>{formatDate(candidate.release_date)}</div>{/if}
		{#if candidate.edition_note}
			<div>
				Edition: {candidate.edition_note}{ids?.edition_id ? '' : ' (not found in MusicBrainz)'}
			</div>
		{:else if ids?.edition_id}
			<div>One edition</div>
		{/if}
		{#if matched}<div>Confidence: {Math.round(candidate.confidence * 100)}%</div>{/if}
	</div>
	<div>{@render children()}</div>
</Stack>
