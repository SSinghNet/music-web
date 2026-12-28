<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import { LinkEnded, listPlays } from '#lib/api/spotify.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import {
		Button,
		Collection,
		ExternalLink,
		IconButton,
		Message,
		Section,
		Stack,
		Waiting
	} from '#lib/components/ui/index.ts';
	import { formatDuration } from '#lib/format.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import LinkSpotify from './LinkSpotify.svelte';
	import SpotifyMark from './SpotifyMark.svelte';
	import SpotifyTrackCard from './SpotifyTrackCard.svelte';

	const uid = $props.id();
	const mostInASet = 20;
	const moment = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

	const plays = new Resource(listPlays);
	let start = $state(0);

	const nowPlaying = $derived(plays.value?.nowPlaying);
	const recent = $derived(plays.value?.recent ?? []);
	const shown = $derived(recent.slice(start, start + mostInASet));

	async function show(first: number, control: string) {
		start = first;
		await restoreFocus([control, `${uid}-newer`, `${uid}-older`]);
	}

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
	<div class="spotify-plays">
		{#if plays.error}
			<Stack>
				<Message kind="error">{plays.error.message}</Message>
				<div><Button busy={plays.loading} onclick={refresh}>Try again</Button></div>
			</Stack>
		{/if}
		{#if plays.value}
			<Section title="Now playing">
				{#snippet aside()}
					<div class="aside">
						{#if nowPlaying}<SpotifyMark />{/if}
						<IconButton
							icon={RefreshCw}
							label="Refresh plays"
							kind="quiet"
							busy={plays.loading}
							onclick={refresh}
						/>
					</div>
				{/snippet}
				{#if nowPlaying}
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
			</Section>
			<Section title="Recent plays">
				{#snippet aside()}{#if recent.length > 0}<SpotifyMark />{/if}{/snippet}
				{#if recent.length > 0}
					<Collection items={shown} key={(play) => play.id} label="Recent plays" rows>
						{#snippet item(play)}
							<SpotifyTrackCard track={play.track}>
								{#if play.playedAt}
									<time datetime={play.playedAt}>
										{moment.format(new Date(play.playedAt))}
									</time>
								{/if}
							</SpotifyTrackCard>
						{/snippet}
					</Collection>
				{:else}
					<p>No recent plays.</p>
				{/if}
			</Section>
			{#if recent.length > mostInASet}
				<div class="pages">
					<IconButton
						id="{uid}-newer"
						icon={ChevronLeft}
						label="Newer plays"
						disabled={start === 0}
						onclick={() => show(start - mostInASet, `${uid}-newer`)}
					/>
					<Message>Showing {start + 1} to {start + shown.length} of {recent.length}</Message>
					<IconButton
						id="{uid}-older"
						icon={ChevronRight}
						label="Older plays"
						disabled={start + mostInASet >= recent.length}
						onclick={() => show(start + mostInASet, `${uid}-older`)}
					/>
				</div>
			{/if}
			<div><ExternalLink href="https://open.spotify.com">Open Spotify</ExternalLink></div>
		{:else}
			<Waiting active={plays.loading} />
		{/if}
	</div>
{/if}

<style>
	.spotify-plays {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--section-gap);
	}

	.aside,
	.pages {
		display: flex;
		align-items: center;
		gap: var(--space-small);
	}

	.aside {
		margin-block: calc(-1 * var(--space-small));
	}

	.pages {
		justify-content: center;
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
