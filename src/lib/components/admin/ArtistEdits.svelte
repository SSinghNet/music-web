<script lang="ts">
	import { resetArtistFields, type ArtistField } from '#lib/api/admin-artists.ts';
	import type { Artist } from '#lib/api/catalog.ts';
	import { ApiError } from '#lib/api/errors.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { CheckboxGroup, Message, Stack } from '#lib/components/ui/index.ts';

	type Props = {
		artistId: string;
		fields: ArtistField[];
		onreset: (artist: Artist) => void;
	};

	let { artistId, fields, onreset }: Props = $props();

	const labels: Partial<Record<ArtistField, string>> = {
		ARTIST_FIELD_NAME: 'Name',
		ARTIST_FIELD_SORT_NAME: 'Sort name',
		ARTIST_FIELD_BIO: 'Bio',
		ARTIST_FIELD_IMAGE: 'Photo'
	};

	let chosen = $state<string[]>([]);
	let requested = $state(false);

	async function reset() {
		requested = false;
		const wanted = fields.filter((field) => chosen.includes(field));
		if (wanted.length === 0) throw new ApiError(400, 'Choose at least one field.');
		onreset(await resetArtistFields(artistId, wanted));
		chosen = [];
		requested = true;
	}
</script>

<Stack>
	{#if fields.length > 0}
		<ActionForm label="Edited by hand" submitLabel="Update automatically again" action={reset}>
			<p>
				These are not updated automatically. A name or bio stays until the new one is found. A photo
				is removed at once.
			</p>
			<CheckboxGroup
				legend="Fields"
				name="edited_field"
				options={fields.map((value) => ({ value, label: labels[value] ?? value }))}
				bind:values={chosen}
			/>
		</ActionForm>
	{:else}
		<p>Nothing was edited by hand.</p>
	{/if}
	<Message>{requested ? 'The artist will be looked up again shortly.' : ''}</Message>
</Stack>
