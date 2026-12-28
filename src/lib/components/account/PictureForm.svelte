<script lang="ts">
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { deletePicture, setPicture } from '#lib/api/account.ts';
	import { imageTypes, uploadImage } from '#lib/api/uploads.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Avatar, FileField } from '#lib/components/ui/index.ts';
	import { session, type Profile } from '#lib/state/session.svelte.ts';

	let { profile }: { profile: Profile } = $props();

	let files = $state<FileList>();

	async function upload() {
		session.update(await setPicture(await uploadImage(files?.[0])));
	}

	async function remove() {
		await deletePicture();
		session.update({ ...profile, picture_url: '' });
	}
</script>

<div class="picture">
	<Avatar src={profile.picture_url} alt="Your profile picture" name={profile.display_name} />
	<div class="change">
		<ActionForm
			label="Profile picture"
			submitLabel="Upload"
			action={upload}
			doneMessage={profile.picture_url ? 'Your picture is saved.' : undefined}
			fields={{
				upload_id: 'The picture',
				content_type: 'The file type',
				size_bytes: 'The file size'
			}}
		>
			<FileField
				label="Picture file"
				name="picture"
				accept={imageTypes.join(',')}
				required
				bind:files
			/>
			<p class="note">JPEG, PNG, WebP or GIF, at most 20 MB.</p>
			{#snippet actions()}
				{#if profile.picture_url}
					<ActionButton
						icon={Trash2}
						label="Remove picture"
						kind="quiet"
						action={remove}
						question="Remove your profile picture?"
					/>
				{/if}
			{/snippet}
		</ActionForm>
	</div>
</div>

<style>
	.picture {
		--avatar-size: var(--settings-picture-size);

		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--space-medium) var(--panel-padding);
	}

	.change {
		flex: 1 1 var(--release-summary-min-width);
		min-inline-size: 0;
	}

	.note {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
