<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import { Image, Stack } from '#lib/components/ui/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';

	let { release, children }: { release: ReleaseSummary; children?: Snippet } = $props();
</script>

<Stack as="article">
	<Image src={release.cover_url} alt="" size="cover" />
	<div>
		<div><a href={resolve('/releases/[id]', { id: release.id })}>{release.title}</a></div>
		{#if release.edition_note || release.disambiguation}
			<div>{release.edition_note || release.disambiguation}</div>
		{/if}
		<div><ArtistCredits credits={release.artist_credits} /></div>
		<div>{typeLabel(release.type)}</div>
		{#if release.release_date}<div>{formatDate(release.release_date)}</div>{/if}
		{#if release.average_score !== undefined}
			<div>Average score: {formatNumber(release.average_score)}</div>
		{/if}
		{@render children?.()}
	</div>
</Stack>
