<script lang="ts">
	import Disc3 from '@lucide/svelte/icons/disc-3';
	import Music from '@lucide/svelte/icons/music';
	import type { Snippet } from 'svelte';
	import { albumPick, trackPick, type SpotifyTrack } from '#lib/api/spotify.ts';
	import { ExternalLink, Image } from '#lib/components/ui/index.ts';
	import AddRelease from './AddRelease.svelte';
	import SpotifyNames from './SpotifyNames.svelte';

	let { track, children }: { track: SpotifyTrack; children: Snippet } = $props();

	const album = $derived(albumPick(track));
	const single = $derived(trackPick(track));
</script>

<article class="spotify-track">
	<div class="artwork"><Image src={track.album?.cover_url ?? ''} alt="" size="cover" /></div>
	<div class="about">
		<div class="title"><ExternalLink href={track.url}>{track.title}</ExternalLink></div>
		<div><SpotifyNames names={track.artists} /></div>
		<div class="more">
			{#if track.album?.title}
				<ExternalLink href={track.album.url}>{track.album.title}</ExternalLink>
			{/if}
			{@render children()}
		</div>
	</div>
	{#if album}<AddRelease picked={album} label="Add album" icon={Disc3} />{/if}
	{#if single}<AddRelease picked={single} label="Add track" icon={Music} />{/if}
</article>

<style>
	.spotify-track {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-small) 0;
	}

	.artwork {
		--cover-size: var(--spotify-artwork-size);
		--radius: var(--spotify-artwork-radius);

		flex: none;
		inline-size: var(--spotify-artwork-size);
		font-size: var(--type-font-size);
		text-align: center;
	}

	.about {
		display: grid;
		gap: var(--spotify-names-gap);
		flex: 1 1 var(--spotify-about-min-width);
		min-inline-size: 0;
		padding-inline: var(--space-medium) var(--space-small);
		overflow-wrap: anywhere;
	}

	.about :global(a) {
		color: inherit;
		text-decoration: none;
	}

	@media (hover: hover) {
		.about :global(a:hover) {
			text-decoration: underline;
		}
	}

	.title {
		font-weight: var(--font-weight-strong);
	}

	.more {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-medium);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.spotify-track :global(.message) {
		flex: 1 1 100%;
		order: 1;
		font-size: var(--font-size-small);
	}
</style>
