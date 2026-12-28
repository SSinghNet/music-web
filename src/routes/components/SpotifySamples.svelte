<script lang="ts">
	import Disc3 from '@lucide/svelte/icons/disc-3';
	import { albumPick } from '#lib/api/spotify.ts';
	import AddRelease from '#lib/components/spotify/AddRelease.svelte';
	import { SpotifyAccount, SpotifyMark, SpotifyPlays } from '#lib/components/spotify/index.ts';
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
	{#if picked}<AddRelease {picked} label="Add album" icon={Disc3} />{/if}
</Sample>

<Sample {folder} name="LinkSpotify">
	<LinkSpotify />
</Sample>

<Sample {folder} name="SpotifyAccount">
	<SpotifyAccount />
</Sample>

<Sample {folder} name="SpotifyMark">
	<SpotifyMark />
</Sample>

<Sample {folder} name="SpotifyNames">
	<p><SpotifyNames names={data.spotifyTrack.artists} /></p>
</Sample>

<Sample {folder} name="SpotifyPlays">
	<SpotifyPlays />
</Sample>

<Sample {folder} name="SpotifyTrackCard">
	<States of={data.spotifyTracks}>
		{#snippet show(track)}
			<SpotifyTrackCard {track}><div>Playing at 1:05 of 3:35</div></SpotifyTrackCard>
		{/snippet}
	</States>
</Sample>
