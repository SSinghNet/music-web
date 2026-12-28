<script lang="ts">
	import { ArtistCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection, PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Artists" />
	<PagedCollection pager={data.artists} label="Artists">
		{#snippet item(artist)}<ArtistCard {artist} />{/snippet}
	</PagedCollection>
</Stack>
