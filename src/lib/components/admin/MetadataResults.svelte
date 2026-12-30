<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import {
		searchMetadata,
		type MetadataArtist,
		type MetadataCandidate,
		type MetadataEntry
	} from '#lib/api/admin.ts';
	import { ActionError, PagerNav } from '#lib/components/shared/index.ts';
	import {
		Button,
		Collection,
		ExternalLink,
		Heading,
		Message,
		Stack,
		Waiting
	} from '#lib/components/ui/index.ts';
	import { byToken, Pager } from '#lib/state/pager.svelte.ts';
	import CandidateCard from './CandidateCard.svelte';
	import {
		anyMetadataType,
		artistMetadataType,
		metadataSearchType,
		nothingFound
	} from './metadata-type.ts';

	type Props = { query: string; type?: string; actions: Snippet<[MetadataCandidate]> };
	type ReleaseEntry = MetadataEntry & { release: MetadataCandidate };
	type ArtistEntry = MetadataEntry & { artist: MetadataArtist };

	let { query, type = anyMetadataType, actions }: Props = $props();

	const searched = untrack(() => query);
	const chosen = untrack(() => type);
	const onlyArtists = chosen === artistMetadataType;
	const found = new Pager(
		byToken((token) => searchMetadata(searched, metadataSearchType(chosen), token))
	);
	let list = $state<HTMLElement>();
	let artistList = $state<HTMLElement>();
	const releases = $derived(
		found.items.filter((entry): entry is ReleaseEntry => entry.release !== undefined)
	);
	const artists = $derived(
		found.items.filter((entry): entry is ArtistEntry => entry.artist !== undefined)
	);
	const shown = $derived(onlyArtists ? artists : releases);
</script>

{#snippet artistRows()}
	<ul class="artists" bind:this={artistList} role="list" aria-label="MusicBrainz artists">
		{#each artists as { id, artist } (id)}
			<li>
				<ExternalLink href="https://musicbrainz.org/artist/{artist.musicbrainz_id}">
					{artist.name}
				</ExternalLink>
				<span class="muted">{artist.disambiguation}</span>
			</li>
		{/each}
	</ul>
{/snippet}

<Stack>
	{#if releases.length > 0}
		<Collection
			bind:element={list}
			items={releases}
			key={(entry) => entry.id}
			label="MusicBrainz releases"
			rows
		>
			{#snippet item(entry)}
				<CandidateCard candidate={entry.release}>{@render actions(entry.release)}</CandidateCard>
			{/snippet}
		</Collection>
	{/if}
	{#if onlyArtists && artists.length > 0}{@render artistRows()}{/if}
	<Message>{found.started && shown.length === 0 ? nothingFound(chosen) : ''}</Message>
	<Waiting active={found.loading}>Searching MusicBrainz. This can take 30 seconds.</Waiting>
	{#if found.error}
		<ActionError error={found.error} />
		<p>MusicBrainz is often busy.</p>
		<div><Button onclick={found.retry}>Try again</Button></div>
	{:else}
		<PagerNav
			pager={found}
			label="MusicBrainz results"
			counted={false}
			list={onlyArtists ? artistList : list}
		/>
	{/if}
	{#if !onlyArtists && artists.length > 0}
		<section>
			<Heading level={3}>Artists</Heading>
			{@render artistRows()}
		</section>
	{/if}
</Stack>

<style>
	.artists {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.artists > li {
		padding-block: var(--row-padding);
	}

	.artists > li + li {
		border-block-start: var(--row-border);
	}

	.muted {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
