<script lang="ts">
	import { deletePicture, setPicture } from '#lib/api/account.ts';
	import { imageTypes, uploadImage } from '#lib/api/uploads.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Avatar, FileField, Stack } from '#lib/components/ui/index.ts';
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

<Stack>
	<Avatar src={profile.picture_url} alt="Your profile picture" name={profile.display_name} />
	{#if profile.picture_url}
		<div>
			<ActionButton action={remove} question="Remove your profile picture?">
				Remove picture
			</ActionButton>
		</div>
	{/if}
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
		<p>JPEG, PNG, WebP or GIF, at most 20 MB.</p>
	</ActionForm>
</Stack>
