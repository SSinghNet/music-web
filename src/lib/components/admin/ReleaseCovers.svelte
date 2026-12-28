<script lang="ts">
	import Eye from '@lucide/svelte/icons/eye';
	import Trash2 from '@lucide/svelte/icons/trash-2';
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
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import {
		Badge,
		Checkbox,
		Collection,
		FileField,
		Image,
		Stack,
		TextField
	} from '#lib/components/ui/index.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { formatMoment } from '#lib/format.ts';
	import { nextRowFocus, rowId } from './next-row.ts';

	type Props = { releaseId: string; onchange: () => Promise<void> };

	let { releaseId, onchange }: Props = $props();

	const covers = new Latest(untrack(() => () => listCovers(releaseId)));
	const sources: Record<Cover['source'], string> = {
		COVER_SOURCE_UNSPECIFIED: 'Unknown source',
		COVER_SOURCE_COVER_ART_ARCHIVE: 'From the Cover Art Archive',
		COVER_SOURCE_ADMIN: 'Added by an admin'
	};

	let files = $state<FileList>();
	let url = $state('');
	let showUpload = $state(true);
	let showUrl = $state(true);
	let uploads = $state(0);

	async function refresh() {
		await Promise.all([covers.load(), onchange()]);
	}

	async function add(image: CoverImage, shown: boolean) {
		await addCover(releaseId, image, shown);
		await refresh();
	}

	async function upload() {
		await add({ upload_id: await uploadImage(files?.[0]) }, showUpload);
		files = undefined;
		uploads++;
	}
</script>

<Stack>
	<LookedUp latest={covers}>
		{#snippet children(found)}
			{#if found.length > 0}
				<div class="covers">
					<Collection items={found} key={(cover) => cover.id} label="Covers">
						{#snippet item(cover)}
							{const added = $derived(formatMoment(cover.created_at))}
							<article>
								<div class="image">
									<Image src={cover.url} alt="Cover added {added}" size="cover" />
								</div>
								<div class="about">
									<div class="facts">
										<div>{sources[cover.source]}</div>
										<div>{added}</div>
									</div>
									<div class="actions" id={rowId(cover.id)}>
										{#if cover.shown}
											<Badge>Shown</Badge>
										{:else}
											<ActionButton
												icon={Eye}
												label="Show the cover added {added}"
												hint="Show"
												kind="quiet"
												action={async () => {
													await showCover(releaseId, cover.id);
													await refresh();
												}}
											/>
										{/if}
										<ActionButton
											icon={Trash2}
											label="Remove the cover added {added}"
											hint="Remove"
											kind="quiet"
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
									</div>
								</div>
							</article>
						{/snippet}
					</Collection>
				</div>
			{:else}
				<p>No covers.</p>
			{/if}
		{/snippet}
	</LookedUp>
	<div class="forms">
		<ActionForm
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
			<Checkbox label="Show this cover" name="show_upload" bind:checked={showUpload} />
		</ActionForm>
		<ActionForm
			label="Add a cover from an address"
			submitLabel="Add cover"
			action={async () => {
				await add({ url }, showUrl);
				url = '';
			}}
			waiting="Fetching the image…"
			doneMessage="Cover added."
			fields={{ url: 'The image address' }}
		>
			<TextField label="Image address" name="url" type="url" required bind:value={url} />
			<Checkbox label="Show this cover" name="show_url" bind:checked={showUrl} />
		</ActionForm>
	</div>
</Stack>

<style>
	.covers {
		--collection-item-size: var(--admin-cover-width);
	}

	.covers :global(ul) {
		margin: 0;
	}

	.image {
		--cover-size: 100%;

		border-radius: var(--card-radius);
		overflow: hidden;
	}

	.facts {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
	}

	.about {
		padding-block-start: var(--space-small);
	}

	.forms {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(var(--admin-form-width), 100%), 1fr));
		gap: var(--space-large);
	}
</style>
