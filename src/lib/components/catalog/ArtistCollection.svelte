<script lang="ts">
	import type { ArtistSummary } from '#lib/api/catalog.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';
	import ArtistCard from './ArtistCard.svelte';

	let { pager }: { pager: Pager<ArtistSummary> } = $props();
</script>

<div class="artists">
	<PagedCollection {pager} label="Artists" blank="card">
		{#snippet item(artist)}<ArtistCard {artist} />{/snippet}
	</PagedCollection>
</div>

<style>
	.artists {
		--collection-item-size: var(--artist-card-size);
	}
</style>
