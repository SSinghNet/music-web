<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { getArtist } from '#lib/api/catalog.ts';
	import { Heading } from '#lib/components/ui/index.ts';
	import ArtistForm from './ArtistForm.svelte';
	import ArtistPhoto from './ArtistPhoto.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';

	let { id }: { id: string } = $props();

	const artist = new Latest(untrack(() => () => getArtist(id)));
</script>

<LookedUp latest={artist}>
	{#snippet children(current)}
		<Heading level={2}>{current.name}</Heading>
		<p><a href={resolve('/artists/[id]', { id })}>See the public page</a></p>
		<section>
			<Heading level={2}>Details</Heading>
			<ArtistForm artist={current} onsaved={(saved) => artist.set(saved)} />
		</section>
		<section>
			<Heading level={2}>Photo</Heading>
			<ArtistPhoto artist={current} onchange={(changed) => artist.set(changed)} />
		</section>
	{/snippet}
</LookedUp>
