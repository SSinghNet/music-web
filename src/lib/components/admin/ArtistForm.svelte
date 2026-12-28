<script lang="ts">
	import { updateArtist } from '#lib/api/admin-artists.ts';
	import type { Artist } from '#lib/api/catalog.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { TextArea, TextField } from '#lib/components/ui/index.ts';
	import { artistChange, artistDraft, type ArtistDraft } from './artist-change.ts';

	type Props = { artist: Artist; onsaved: (artist: Artist) => void };

	let { artist, onsaved }: Props = $props();

	const stored = $derived(JSON.stringify(artistDraft(artist)));
	let draft = $derived.by(() => {
		const copy = $state(JSON.parse(stored) as ArtistDraft);
		return copy;
	});

	async function save() {
		onsaved(await updateArtist(artist.id, artistChange(artist, draft)));
	}
</script>

<ActionForm
	label="Details"
	submitLabel="Save details"
	action={save}
	doneMessage="Details saved."
	fields={{
		name: 'Name',
		sort_name: 'Sort name',
		'bio.text': 'Bio',
		'bio.source_url': 'Source address',
		'bio.license': 'License'
	}}
>
	<p>What you change here is no longer updated from MusicBrainz or Wikipedia.</p>
	<TextField label="Name" name="name" required bind:value={draft.name} />
	<TextField label="Sort name" name="sort_name" bind:value={draft.sortName} />
	<TextArea label="Bio" name="bio" bind:value={draft.bio.text} />
	<TextField
		label="Source address"
		name="source_url"
		type="url"
		bind:value={draft.bio.source_url}
	/>
	<TextField label="License" name="license" bind:value={draft.bio.license} />
</ActionForm>
