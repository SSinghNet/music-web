<script lang="ts">
	import { untrack } from 'svelte';
	import {
		addCover,
		deleteCover,
		listCovers,
		showCover,
		type Cover,
		type CoverImage
	} from '#lib/api/admin-releases.ts';
	import { imageTypes, uploadImage } from '#lib/api/uploads.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import {
		Badge,
		CheckboxGroup,
		Cluster,
		Collection,
		FileField,
		Image,
		Stack,
		TextField
	} from '#lib/components/ui/index.ts';
	import AdminForm from './AdminForm.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { formatMoment } from './moment.ts';
	import { nextRowFocus, rowId } from './next-row.ts';

	type Props = { releaseId: string; onchange: () => Promise<void> };

	let { releaseId, onchange }: Props = $props();

	const covers = new Latest(untrack(() => () => listCovers(releaseId)));
	const sources: Record<Cover['source'], string> = {
		COVER_SOURCE_UNSPECIFIED: 'Unknown source',
		COVER_SOURCE_COVER_ART_ARCHIVE: 'From the Cover Art Archive',
		COVER_SOURCE_ADMIN: 'Added by an admin'
	};
	const showOptions = [{ value: 'shown', label: 'Show this cover' }];

	let files = $state<FileList>();
	let url = $state('');
	let showUpload = $state(['shown']);
	let showUrl = $state(['shown']);
	let uploads = $state(0);

	async function refresh() {
		await Promise.all([covers.load(), onchange()]);
	}

	async function add(image: CoverImage, shown: boolean) {
		await addCover(releaseId, image, shown);
		await refresh();
	}

	async function upload() {
		await add({ upload_id: await uploadImage(files?.[0]) }, showUpload.length > 0);
		files = undefined;
		uploads++;
	}
</script>

<Stack>
	<LookedUp latest={covers}>
		{#snippet children(found)}
			{#if found.length > 0}
				<Collection items={found} key={(cover) => cover.id} label="Covers">
					{#snippet item(cover)}
						{const added = $derived(formatMoment(cover.created_at))}
						<Stack as="article">
							<Image src={cover.url} alt="Cover added {added}" size="cover" />
							<div>
								{#if cover.shown}<div><Badge>Shown</Badge></div>{/if}
								<div>{sources[cover.source]}</div>
								<div>{added}</div>
							</div>
							<div id={rowId(cover.id)}>
								<Cluster>
									{#if !cover.shown}
										<ActionButton
											label="Show the cover added {added}"
											action={async () => {
												await showCover(releaseId, cover.id);
												await refresh();
											}}
										>
											Show
										</ActionButton>
									{/if}
									<ActionButton
										label="Remove the cover added {added}"
										question="Remove this cover? This cannot be undone."
										action={async () => {
											const focusNext = nextRowFocus(cover.id);
											await deleteCover(releaseId, cover.id);
											await refresh();
											await focusNext();
										}}
									>
										Remove
									</ActionButton>
								</Cluster>
							</div>
						</Stack>
					{/snippet}
				</Collection>
			{:else}
				<p>No covers.</p>
			{/if}
		{/snippet}
	</LookedUp>
	<AdminForm
		label="Upload a cover"
		submitLabel="Upload cover"
		action={upload}
		waiting="Uploading the cover…"
		doneMessage="Cover added."
		fields={{
			upload_id: 'The cover',
			content_type: 'The file type',
			size_bytes: 'The file size'
		}}
	>
		{#key uploads}
			<FileField
				label="Cover file"
				name="cover"
				accept={imageTypes.join(',')}
				required
				bind:files
			/>
		{/key}
		<p>JPEG, PNG, WebP or GIF, at most 20 MB.</p>
		<CheckboxGroup
			legend="After uploading"
			name="show_upload"
			options={showOptions}
			bind:values={showUpload}
		/>
	</AdminForm>
	<AdminForm
		label="Add a cover from an address"
		submitLabel="Add cover"
		action={async () => {
			await add({ url }, showUrl.length > 0);
			url = '';
		}}
		waiting="Fetching the image…"
		doneMessage="Cover added."
		fields={{ url: 'The image address' }}
	>
		<TextField label="Image address" name="url" type="url" required bind:value={url} />
		<CheckboxGroup
			legend="After adding"
			name="show_url"
			options={showOptions}
			bind:values={showUrl}
		/>
	</AdminForm>
</Stack>
