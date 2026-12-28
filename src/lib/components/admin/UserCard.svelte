<script lang="ts">
	import { resolve } from '$app/paths';
	import { updateUser, type User } from '#lib/api/admin.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Badge, Cluster, Stack, TextField } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import AdminForm from './AdminForm.svelte';
	import { formatMoment } from './moment.ts';

	type Props = { user: User; onchange: (user: User) => void };

	let { user, onchange }: Props = $props();

	const own = $derived(session.profile?.id === user.id);
	const storedUsername = $derived(user.profile.username);
	const storedName = $derived(user.profile.display_name);
	let username = $derived(storedUsername);
	let displayName = $derived(storedName);
	let password = $state('');

	async function save() {
		const saved = await updateUser(user.id, { username, display_name: displayName });
		session.update(saved.profile);
		onchange(saved);
	}

	async function resetPassword() {
		onchange(await updateUser(user.id, { password }));
		password = '';
	}
</script>

<Stack as="article">
	<div>
		<div>
			<a href={resolve('/users/[username]', { username: storedUsername })}>{storedName}</a>
		</div>
		<div>{storedUsername}</div>
		{#if user.created_at}<div>Created {formatMoment(user.created_at)}</div>{/if}
	</div>
	{#if user.admin || user.disabled}
		<Cluster>
			{#if user.admin}<Badge>Admin</Badge>{/if}
			{#if user.disabled}<Badge>Disabled</Badge>{/if}
		</Cluster>
	{/if}
	<ActionForm
		label="Edit {storedUsername}"
		submitLabel="Save"
		action={save}
		doneMessage="User saved."
		fields={{ username: 'Username', display_name: 'Display name' }}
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
			label="Display name"
			name="display_name"
			autocomplete="off"
			required
			bind:value={displayName}
		/>
	</ActionForm>
	{#if own}
		<p>
			This is your account. Change your password in <a href={resolve('/settings')}>Settings</a>.
		</p>
	{:else}
		<AdminForm
			label="Reset password of {storedUsername}"
			submitLabel="Reset password"
			action={resetPassword}
			question="Reset the password of {storedUsername}? This signs them out on every device."
			doneMessage="Password reset."
			fields={{ password: 'New password' }}
		>
			<TextField
				label="New password"
				name="password"
				type="password"
				autocomplete="new-password"
				required
				bind:value={password}
			/>
		</AdminForm>
		<div>
			{#if user.disabled}
				<ActionButton
					label="Enable {storedUsername}"
					action={async () => onchange(await updateUser(user.id, { disabled: false }))}
				>
					Enable
				</ActionButton>
			{:else}
				<ActionButton
					label="Disable {storedUsername}"
					question="Disable {storedUsername}? They are signed out and cannot sign in."
					action={async () => onchange(await updateUser(user.id, { disabled: true }))}
				>
					Disable
				</ActionButton>
			{/if}
		</div>
	{/if}
</Stack>
