<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminArtistLink from '#lib/components/admin/AdminArtistLink.svelte';
	import {
		ArtistHeader,
		FilteredReleases,
		LinkList,
		SourcedText
	} from '#lib/components/catalog/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { BlankHeader, Breadcrumbs, Columns, Section, Stack } from '#lib/components/ui/index.ts';
	import type { Artist } from '#lib/api/catalog.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#snippet links(artist: Artist)}
	<Section title="Links">
		{#key artist.id}<LinkList links={artist.links} most={8} />{/key}
	</Section>
{/snippet}

<Loaded resource={data.artist} title="Artist">
	{#snippet waiting()}
		<Breadcrumbs trail={[{ name: 'Artists', href: resolve('/artists') }, { name: '' }]} />
		<BlankHeader kind="artist" />
	{/snippet}
	{#snippet children(artist)}
		<Breadcrumbs trail={[{ name: 'Artists', href: resolve('/artists') }, { name: artist.name }]} />
		<Stack as="article">
			<ArtistHeader {artist}><AdminArtistLink artistId={artist.id} /></ArtistHeader>
			{#if artist.bio?.text}
				<Columns>
					{#snippet side()}
						{#if artist.links.length > 0}{@render links(artist)}{/if}
					{/snippet}
					<Section title="About"><SourcedText content={artist.bio} /></Section>
				</Columns>
			{:else if artist.links.length > 0}
				{@render links(artist)}
			{/if}
			<FilteredReleases choices={data.choices} pager={data.releases} />
		</Stack>
	{/snippet}
</Loaded>
