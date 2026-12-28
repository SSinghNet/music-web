<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { changePassword } from '#lib/api/account.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { TextField } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let current = $state('');
	let replacement = $state('');

	async function change() {
		await changePassword(current, replacement);
		session.signInAgain();
		await goto(`${resolve('/sign-in')}?reason=password-changed`);
	}
</script>

<ActionForm
	label="Password"
	submitLabel="Change password"
	action={change}
	fields={{ current_password: 'Current password', new_password: 'New password' }}
>
	<p class="note">This signs you out on every device.</p>
	<TextField
		type="password"
		required
		label="Current password"
		name="current_password"
		autocomplete="current-password"
		bind:value={current}
	/>
	<TextField
		type="password"
		required
		label="New password"
		name="new_password"
		autocomplete="new-password"
		bind:value={replacement}
	/>
</ActionForm>

<style>
	.note {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
