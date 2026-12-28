<script lang="ts">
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
				<p>Spotify is linked{linked_at ? ` since ${formatLocalDay(linked_at)}` : ''}.</p>
				<div>
					<ActionButton action={unlink} question="Unlink Spotify?">Unlink Spotify</ActionButton>
				</div>
				<SpotifyPlays />
			</Stack>
		{/if}
	{/snippet}
</Loaded>
