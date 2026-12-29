<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, Message, Pending, Stack, Waiting } from '#lib/components/ui/index.ts';
	import { session, type Profile } from '#lib/state/session.svelte.ts';

	type Props = { purpose?: string; waiting?: Snippet; children: Snippet<[Profile]> };

	let { purpose = 'see this', waiting, children }: Props = $props();

	const next = $derived(encodeURIComponent(page.url.pathname + page.url.search));
</script>

{#if session.profile}
	{@render children(session.profile)}
{:else if session.starting && waiting}
	<Pending>{@render waiting()}</Pending>
{:else if session.starting}
	<Waiting />
{:else if session.error}
	<Stack>
		<Message kind="error">{session.error.message}</Message>
		<div><Button onclick={session.start}>Try again</Button></div>
	</Stack>
{:else}
	<p><a href="{resolve('/sign-in')}?next={next}">Sign in</a> to {purpose}.</p>
{/if}
