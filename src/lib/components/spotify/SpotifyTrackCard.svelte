<script lang="ts">
	import type { Snippet } from 'svelte';
	import { albumPick, trackPick, type SpotifyTrack } from '#lib/api/spotify.ts';
	import { ExternalLink, Image, Stack } from '#lib/components/ui/index.ts';
	import AddRelease from './AddRelease.svelte';
	import SpotifyNames from './SpotifyNames.svelte';

	let { track, children }: { track: SpotifyTrack; children: Snippet } = $props();

	const album = $derived(albumPick(track));
	const single = $derived(trackPick(track));
</script>

<Stack as="article">
	<Image src={track.album?.cover_url ?? ''} alt="" size="cover" />
	<div>
		<div><ExternalLink href={track.url}>{track.title}</ExternalLink></div>
		<div><SpotifyNames names={track.artists} /></div>
		{#if track.album?.title}
			<div>Album: <ExternalLink href={track.album.url}>{track.album.title}</ExternalLink></div>
		{/if}
		{@render children()}
	</div>
	{#if album}<AddRelease picked={album} label="Add album" />{/if}
	{#if single}<AddRelease picked={single} label="Add track" />{/if}
</Stack>
