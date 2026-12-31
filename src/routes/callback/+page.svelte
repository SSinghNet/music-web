<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { NarrowPage } from '#lib/components/account/index.ts';
	import { completeLink } from '#lib/api/spotify.ts';
	import { ActionError, PageTitle } from '#lib/components/shared/index.ts';
	import { Button, Message, Waiting } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { readAnswer } from './answer.ts';

	const answer = readAnswer(page.url.searchParams);
	const signInAddress = `${resolve('/sign-in')}?next=${encodeURIComponent(resolve('/library/spotify'))}`;

	let addressIsClean = $state(false);
	let sent = false;
	let left = false;

	const completing = new Action(async () => {
		if ('problem' in answer) return;
		await completeLink(answer.code, answer.state);
		if (!left) await goto(resolve('/library/spotify'), { replaceState: true });
	});

	onMount(() => {
		void goto(resolve('/callback'), { replaceState: true }).then(() => (addressIsClean = true));
		return () => (left = true);
	});

	$effect(() => {
		if ('problem' in answer || !addressIsClean || !session.profile || sent) return;
		sent = true;
		void completing.run();
	});
</script>

{#snippet back()}<p>
		<a href={resolve('/library/spotify')}>Go back to the Spotify page</a>
	</p>{/snippet}

<NarrowPage>
	<PageTitle title="Linking Spotify" />
	{#if 'problem' in answer}
		<Message kind="error">{answer.problem}</Message>
		{@render back()}
	{:else if completing.error}
		<ActionError error={completing.error} />
		{@render back()}
	{:else if session.profile || session.starting}
		<Waiting>Linking Spotify…</Waiting>
	{:else if session.error}
		<Message kind="error">{session.error.message}</Message>
		<div><Button onclick={session.start}>Try again</Button></div>
	{:else}
		<Message kind="error">You are not signed in, so Spotify is not linked.</Message>
		<p><a href={signInAddress}>Sign in</a> and link Spotify again.</p>
	{/if}
</NarrowPage>
