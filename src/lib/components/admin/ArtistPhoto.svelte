<script lang="ts">
	import { deleteArtistImage, setArtistImage } from '#lib/api/admin-artists.ts';
	import type { Artist } from '#lib/api/catalog.ts';
	import { imageTypes, uploadImage } from '#lib/api/uploads.ts';
	import { ImageCredit } from '#lib/components/catalog/index.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { FileField, Image, Select, Stack, TextField } from '#lib/components/ui/index.ts';

	type Props = { artist: Artist; onchange: (artist: Artist) => void };

	let { artist, onchange }: Props = $props();

	const uid = $props.id();
	const noCredit = { author: '', license: '', license_url: '', source_url: '' };

	let from = $state('file');
	let files = $state<FileList>();
	let url = $state('');
	let credit = $state({ ...noCredit });
	let saves = $state(0);

	async function save() {
		const image = from === 'file' ? { upload_id: await uploadImage(files?.[0]) } : { url };
		onchange(await setArtistImage(artist.id, image, credit));
		files = undefined;
		url = '';
		credit = { ...noCredit };
		saves++;
	}

	async function remove() {
		await deleteArtistImage(artist.id);
		onchange({ ...artist, image_url: '', image_credit: undefined });
		await restoreFocus([uid]);
	}
</script>

<Stack>
	{#if artist.image_url}
		<div>
			<Image src={artist.image_url} alt="Photo of {artist.name}" size="artist" />
			{#if artist.image_credit}<ImageCredit credit={artist.image_credit} />{/if}
		</div>
		<div>
			<ActionButton
				action={remove}
				question="Remove this photo? This cannot be undone, and a new one is not looked up."
			>
				Remove photo
			</ActionButton>
		</div>
	{:else}
		<p>No photo.</p>
	{/if}
	<div id={uid}>
		<ActionForm
			label="Set the photo"
			submitLabel="Set photo"
			action={save}
			waiting="Saving the photo…"
			doneMessage="Photo saved."
			fields={{
				upload_id: 'The photo',
				content_type: 'The file type',
				size_bytes: 'The file size',
				url: 'The image address',
				'credit.author': 'Author',
				'credit.license': 'License',
				'credit.license_url': 'License address',
				'credit.source_url': 'Source address'
			}}
		>
			<Select
				label="Photo from"
				name="from"
				options={[
					{ value: 'file', label: 'A file' },
					{ value: 'address', label: 'An address' }
				]}
				bind:value={from}
			/>
			{#if from === 'file'}
				{#key saves}
					<FileField
						label="Photo file"
						name="photo"
						accept={imageTypes.join(',')}
						required
						bind:files
					/>
				{/key}
				<p>JPEG, PNG, WebP or GIF, at most 20 MB.</p>
			{:else}
				<TextField label="Image address" name="url" type="url" required bind:value={url} />
			{/if}
			<TextField label="Author" name="author" bind:value={credit.author} />
			<TextField label="License" name="license" bind:value={credit.license} />
			<TextField
				label="License address"
				name="license_url"
				type="url"
				bind:value={credit.license_url}
			/>
			<TextField
				label="Source address"
				name="source_url"
				type="url"
				bind:value={credit.source_url}
			/>
		</ActionForm>
	</div>
</Stack>
