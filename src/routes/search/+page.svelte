<script lang="ts">
	import { ArtistCard, ReleaseCard, TagItem } from '#lib/components/catalog/index.ts';
	import { ListCard } from '#lib/components/library/index.ts';
	import { PagedCollection, PageTitle } from '#lib/components/shared/index.ts';
	import { Heading, Message, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title={data.query ? `Search: ${data.query}` : 'Search'} />
	{#if data.results}
		<section>
			<Heading level={2}>Releases</Heading>
			<PagedCollection pager={data.results.releases} label="Releases">
				{#snippet item(release)}<ReleaseCard {release} />{/snippet}
			</PagedCollection>
		</section>
		<section>
			<Heading level={2}>Artists</Heading>
			<PagedCollection pager={data.results.artists} label="Artists">
				{#snippet item(artist)}<ArtistCard {artist} />{/snippet}
			</PagedCollection>
		</section>
		<section>
			<Heading level={2}>Tags</Heading>
			<PagedCollection pager={data.results.tags} label="Tags">
				{#snippet item(tag)}<TagItem {tag} />{/snippet}
			</PagedCollection>
		</section>
		<section>
			<Heading level={2}>Lists</Heading>
			<PagedCollection pager={data.results.lists} label="Lists">
				{#snippet item(list)}<ListCard {list} />{/snippet}
			</PagedCollection>
		</section>
	{:else}
		<Message>Enter something to search for.</Message>
	{/if}
</Stack>
