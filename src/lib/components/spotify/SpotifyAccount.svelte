<script lang="ts">
	import Unlink from '@lucide/svelte/icons/unlink';
	import { deleteLink, getLink } from '#lib/api/spotify.ts';
	import { ActionButton, Loaded } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay } from '#lib/format.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import LinkSpotify from './LinkSpotify.svelte';
	import SpotifyPlays from './SpotifyPlays.svelte';

	const link = new Resource(getLink);

	async function unlink() {
		await deleteLink();
		link.value = { available: true, linked: false };
	}
</script>

<Loaded resource={link}>
	{#snippet children({ available, linked, linked_at })}
		{#if !available}
			<Message>Spotify is not set up on this server.</Message>
		{:else if !linked}
			<Stack>
				<p>Link Spotify to see what you are playing and played recently. Only you can see it.</p>
				<LinkSpotify />
			</Stack>
		{:else}
			<Stack>
				<div class="linked">
					<p>Spotify is linked{linked_at ? ` since ${formatLocalDay(linked_at)}` : ''}.</p>
					<ActionButton
						icon={Unlink}
						label="Unlink Spotify"
						kind="quiet"
						action={unlink}
						question="Unlink Spotify?"
					/>
				</div>
				<SpotifyPlays />
			</Stack>
		{/if}
	{/snippet}
</Loaded>

<style>
	.linked {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--space-small);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.linked > p {
		margin: 0;
	}
</style>
