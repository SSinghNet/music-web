<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminArtistLink from '#lib/components/admin/AdminArtistLink.svelte';
	import {
		FilteredReleases,
		ImageCredit,
		LinkList,
		SourcedText
	} from '#lib/components/catalog/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { Breadcrumbs, Fact, FactList, Heading, Image, Stack } from '#lib/components/ui/index.ts';
	import { formatDate } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.artist} title="Artist">
	{#snippet children(artist)}
		{const began = $derived(formatDate(artist.begin_date))}
		{const ended = $derived(formatDate(artist.end_date))}
		<Breadcrumbs trail={[{ name: 'Artists', href: resolve('/artists') }, { name: artist.name }]} />
		<Stack as="article">
			<PageTitle title={artist.name} />
			<AdminArtistLink artistId={artist.id} />
			{#if artist.image_url}
				<div>
					<Image src={artist.image_url} alt="Photo of {artist.name}" size="artist" />
					{#if artist.image_credit}<ImageCredit credit={artist.image_credit} />{/if}
				</div>
			{/if}
			<FactList>
				{#if artist.disambiguation}<Fact term="Note">{artist.disambiguation}</Fact>{/if}
				{#if artist.country}<Fact term="Country">{artist.country}</Fact>{/if}
				{#if began}<Fact term="Born or formed">{began}</Fact>{/if}
				{#if ended}<Fact term="Died or disbanded">{ended}</Fact>{/if}
			</FactList>
			{#if artist.bio?.text}
				<section>
					<Heading level={2}>About</Heading>
					<SourcedText content={artist.bio} />
				</section>
			{/if}
			<section>
				<FilteredReleases choices={data.choices} pager={data.releases}>
					{#snippet heading()}<Heading level={2}>Releases</Heading>{/snippet}
				</FilteredReleases>
			</section>
			{#if artist.links.length > 0}
				<section>
					<Heading level={2}>Links</Heading>
					<LinkList links={artist.links} />
				</section>
			{/if}
		</Stack>
	{/snippet}
</Loaded>
