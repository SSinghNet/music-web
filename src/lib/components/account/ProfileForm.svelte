<script lang="ts">
	import { untrack } from 'svelte';
	import { updateProfile } from '#lib/api/account.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { TextArea, TextField } from '#lib/components/ui/index.ts';
	import { session, type Profile } from '#lib/state/session.svelte.ts';

	let { profile }: { profile: Profile } = $props();

	let displayName = $state(untrack(() => profile.display_name));
	let bio = $state(untrack(() => profile.bio));

	async function save() {
		const saved = await updateProfile(displayName, bio);
		session.update(saved);
		displayName = saved.display_name;
		bio = saved.bio;
	}
</script>

<ActionForm
	label="Profile"
	submitLabel="Save"
	action={save}
	doneMessage="Your profile is saved."
	fields={{ display_name: 'Display name', bio: 'Bio' }}
>
	<TextField
		label="Display name"
		name="display_name"
		autocomplete="nickname"
		required
		bind:value={displayName}
	/>
	<TextArea label="Bio" name="bio" bind:value={bio} />
</ActionForm>
