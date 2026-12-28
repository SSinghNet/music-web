<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ArtistSummary } from '#lib/api/catalog.ts';
	import { Image, Stack } from '#lib/components/ui/index.ts';

	let { artist }: { artist: ArtistSummary } = $props();

	const href = $derived(resolve('/artists/[id]', { id: artist.id }));
</script>

<Stack as="article">
	{#if artist.image_url}
		<a {href} aria-label="Photo credit for {artist.name}">
			<Image src={artist.image_url} alt="" size="artist" />
		</a>
	{:else}
		<Image src="" alt="" size="artist" />
	{/if}
	<div>
		<div><a {href}>{artist.name}</a></div>
		{#if artist.disambiguation}<div>{artist.disambiguation}</div>{/if}
	</div>
</Stack>
