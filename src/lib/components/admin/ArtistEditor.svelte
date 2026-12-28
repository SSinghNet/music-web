<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { listArtistEdits } from '#lib/api/admin-artists.ts';
	import { getArtist, type Artist } from '#lib/api/catalog.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Columns, Section } from '#lib/components/ui/index.ts';
	import ArtistEdits from './ArtistEdits.svelte';
	import ArtistForm from './ArtistForm.svelte';
	import ArtistPhoto from './ArtistPhoto.svelte';
	import EditorHeader from './EditorHeader.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';

	let { id }: { id: string } = $props();

	const artist = new Latest(untrack(() => () => getArtist(id)));
	const edits = new Latest(untrack(() => () => listArtistEdits(id)));

	const parents = [
		{ name: 'Admin', href: resolve('/admin') },
		{ name: 'Artists', href: resolve('/artists') }
	];

	function change(changed: Artist) {
		artist.set(changed);
		void edits.load();
	}
</script>

{#if !artist.value}<PageTitle title="Edit artist" />{/if}
<LookedUp latest={artist}>
	{#snippet children(current)}
		<EditorHeader kind="Edit artist" title={current.name} note={current.disambiguation} {parents}>
			<a href={resolve('/artists/[id]', { id })}>See the public page</a>
		</EditorHeader>
		<Columns>
			<Section title="Details"><ArtistForm artist={current} onsaved={change} /></Section>
			<Section title="Photo"><ArtistPhoto artist={current} onchange={change} /></Section>
			{#snippet side()}
				<Section title="Automatic updates">
					<LookedUp latest={edits}>
						{#snippet children(fields)}
							<ArtistEdits artistId={id} {fields} onreset={change} />
						{/snippet}
					</LookedUp>
				</Section>
			{/snippet}
		</Columns>
	{/snippet}
</LookedUp>
