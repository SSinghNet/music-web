<script lang="ts">
	import { createUser } from '#lib/api/admin.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { TextField } from '#lib/components/ui/index.ts';

	let { oncreated }: { oncreated: () => Promise<void> } = $props();

	let username = $state('');
	let displayName = $state('');
	let password = $state('');

	async function create() {
		await createUser(username, password, displayName);
		username = '';
		displayName = '';
		password = '';
		await oncreated();
	}
</script>

<ActionForm
	label="New user"
	submitLabel="Create user"
	action={create}
	doneMessage="User created."
	fields={{ username: 'Username', display_name: 'Display name', password: 'Password' }}
>
	<TextField
		label="Username"
		name="username"
		autocomplete="off"
		autocapitalize="none"
		spellcheck={false}
		required
		bind:value={username}
	/>
	<TextField
		label="Display name (optional)"
		name="display_name"
		autocomplete="off"
		bind:value={displayName}
	/>
	<TextField
		label="Password"
		name="password"
		type="password"
		autocomplete="new-password"
		required
		bind:value={password}
	/>
</ActionForm>
