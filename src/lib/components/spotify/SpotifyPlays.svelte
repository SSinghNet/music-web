<script lang="ts">
	import { LinkEnded, listPlays } from '#lib/api/spotify.ts';
	import {
		Button,
		Cluster,
		Collection,
		ExternalLink,
		Heading,
		Message,
		Stack
	} from '#lib/components/ui/index.ts';
	import { formatDuration } from '#lib/format.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import LinkSpotify from './LinkSpotify.svelte';
	import SpotifyMark from './SpotifyMark.svelte';
	import SpotifyTrackCard from './SpotifyTrackCard.svelte';

	const mostInASet = 20;
	const moment = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

	const plays = new Resource(listPlays);
	let start = $state(0);

	const nowPlaying = $derived(plays.value?.nowPlaying);
	const recent = $derived(plays.value?.recent ?? []);
	const shown = $derived(recent.slice(start, start + mostInASet));

	function refresh() {
		start = 0;
		void plays.load();
	}
</script>

{#if plays.error instanceof LinkEnded}
	<Stack>
		<Message kind="error">{plays.error.message}</Message>
		<LinkSpotify />
	</Stack>
{:else}
	<Stack>
		<div>
			<Button disabled={plays.loading} onclick={refresh}>
				{plays.error ? 'Try again' : 'Refresh plays'}
			</Button>
		</div>
		{#if plays.loading}
			<Message>Loading…</Message>
		{:else if plays.error}
			<Message kind="error">{plays.error.message}</Message>
		{/if}
		{#if plays.value}
			<Stack as="section">
				<Heading level={2}>Now playing</Heading>
				{#if nowPlaying}
					<div><SpotifyMark /></div>
					{#key nowPlaying.track.url}
						<SpotifyTrackCard track={nowPlaying.track}>
							<div>
								{nowPlaying.playing ? 'Playing' : 'Paused'} at
								{formatDuration(nowPlaying.progress) || '0:00'} of
								{formatDuration(nowPlaying.track.duration)}
							</div>
						</SpotifyTrackCard>
					{/key}
				{:else}
					<p>Nothing is playing.</p>
				{/if}
			</Stack>
			<Stack as="section">
				<Heading level={2}>Recent plays</Heading>
				{#if recent.length > 0}
					<div><SpotifyMark /></div>
					<p>Showing {start + 1} to {start + shown.length} of {recent.length}</p>
					<Collection items={shown} key={(play) => play.id} label="Recent plays">
						{#snippet item(play)}
							<SpotifyTrackCard track={play.track}>
								{#if play.playedAt}
									<div>
										Played <time datetime={play.playedAt}>
											{moment.format(new Date(play.playedAt))}
										</time>
									</div>
								{/if}
							</SpotifyTrackCard>
						{/snippet}
					</Collection>
					{#if recent.length > mostInASet}
						<Cluster>
							<Button disabled={start === 0} onclick={() => (start -= mostInASet)}>
								Newer plays
							</Button>
							<Button
								disabled={start + mostInASet >= recent.length}
								onclick={() => (start += mostInASet)}
							>
								Older plays
							</Button>
						</Cluster>
					{/if}
				{:else}
					<p>No recent plays.</p>
				{/if}
				<p><ExternalLink href="https://open.spotify.com">Open Spotify</ExternalLink></p>
			</Stack>
		{/if}
	</Stack>
{/if}
