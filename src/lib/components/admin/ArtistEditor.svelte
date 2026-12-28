<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { listArtistEdits } from '#lib/api/admin-artists.ts';
	import { getArtist, type Artist } from '#lib/api/catalog.ts';
	import { Heading } from '#lib/components/ui/index.ts';
	import ArtistEdits from './ArtistEdits.svelte';
	import ArtistForm from './ArtistForm.svelte';
	import ArtistPhoto from './ArtistPhoto.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';

	let { id }: { id: string } = $props();

	const artist = new Latest(untrack(() => () => getArtist(id)));
	const edits = new Latest(untrack(() => () => listArtistEdits(id)));

	function change(changed: Artist) {
		artist.set(changed);
		void edits.load();
	}
</script>

<LookedUp latest={artist}>
	{#snippet children(current)}
		<Heading level={2}>{current.name}</Heading>
		<p><a href={resolve('/artists/[id]', { id })}>See the public page</a></p>
		<section>
			<Heading level={2}>Details</Heading>
			<ArtistForm artist={current} onsaved={change} />
		</section>
		<section>
			<Heading level={2}>Photo</Heading>
			<ArtistPhoto artist={current} onchange={change} />
		</section>
		<section>
			<Heading level={2}>Automatic updates</Heading>
			<LookedUp latest={edits}>
				{#snippet children(fields)}
					<ArtistEdits artistId={id} {fields} onreset={change} />
				{/snippet}
			</LookedUp>
		</section>
	{/snippet}
</LookedUp>
