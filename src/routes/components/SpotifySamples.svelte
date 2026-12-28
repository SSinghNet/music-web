<script lang="ts">
	import { albumPick } from '#lib/api/spotify.ts';
	import AddRelease from '#lib/components/spotify/AddRelease.svelte';
	import { SpotifyMark } from '#lib/components/spotify/index.ts';
	import LinkSpotify from '#lib/components/spotify/LinkSpotify.svelte';
	import SpotifyNames from '#lib/components/spotify/SpotifyNames.svelte';
	import SpotifyTrackCard from '#lib/components/spotify/SpotifyTrackCard.svelte';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import States from './States.svelte';

	const folder = 'spotify';
	const picked = albumPick(data.spotifyTrack);
</script>

<Sample {folder} name="AddRelease">
	{#if picked}<AddRelease {picked} label="Add album" />{/if}
</Sample>

<Sample {folder} name="LinkSpotify">
	<LinkSpotify />
</Sample>

<Sample
	{folder}
	name="SpotifyAccount"
	partsOnly="Loads its own data. Its parts are LinkSpotify, ActionButton and SpotifyPlays."
/>

<Sample {folder} name="SpotifyMark">
	<SpotifyMark />
</Sample>

<Sample {folder} name="SpotifyNames">
	<p><SpotifyNames names={data.spotifyTrack.artists} /></p>
</Sample>

<Sample
	{folder}
	name="SpotifyPlays"
	partsOnly="Loads its own data. Its parts are SpotifyMark, SpotifyTrackCard, Collection, Button and Message."
/>

<Sample {folder} name="SpotifyTrackCard">
	<States of={data.spotifyTracks}>
		{#snippet show(track)}
			<SpotifyTrackCard {track}><div>Playing at 1:05 of 3:35</div></SpotifyTrackCard>
		{/snippet}
	</States>
</Sample>
