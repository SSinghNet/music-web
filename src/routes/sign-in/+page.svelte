<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { NarrowPage } from '#lib/components/account/index.ts';
	import { ActionForm, PageTitle } from '#lib/components/shared/index.ts';
	import { Message, TextField, Waiting } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { targetAfterSignIn } from './target.ts';

	let username = $state('');
	let password = $state('');

	$effect(() => {
		if (!session.profile) return;
		const { origin, searchParams } = untrack(() => page.url);
		void goto(targetAfterSignIn(searchParams.get('next'), origin), { replaceState: true });
	});
</script>

<NarrowPage>
	<PageTitle title="Sign in" />
	{#if session.starting || session.profile}
		<Waiting />
	{:else}
		{#if page.url.searchParams.get('reason') === 'password-changed'}
			<Message>Your password is changed. Sign in again with the new one.</Message>
		{/if}
		<ActionForm
			label="Sign in"
			submitLabel="Sign in"
			action={() => session.signIn(username, password)}
			fields={{ username: 'Username', password: 'Password' }}
		>
			<TextField
				label="Username"
				name="username"
				autocomplete="username"
				autocapitalize="none"
				spellcheck={false}
				required
				bind:value={username}
			/>
			<TextField
				type="password"
				required
				label="Password"
				name="password"
				autocomplete="current-password"
				bind:value={password}
			/>
		</ActionForm>
	{/if}
</NarrowPage>
