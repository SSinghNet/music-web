<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, Message, Stack } from '#lib/components/ui/index.ts';
	import { session, type Profile } from '#lib/state/session.svelte.ts';

	let { children }: { children: Snippet<[Profile]> } = $props();

	const next = $derived(encodeURIComponent(page.url.pathname + page.url.search));
</script>

{#if session.profile}
	{@render children(session.profile)}
{:else if session.starting}
	<Message>Loading…</Message>
{:else if session.error}
	<Stack>
		<Message kind="error">{session.error.message}</Message>
		<div><Button onclick={session.start}>Try again</Button></div>
	</Stack>
{:else}
	<p><a href="{resolve('/sign-in')}?next={next}">Sign in</a> to see this.</p>
{/if}
