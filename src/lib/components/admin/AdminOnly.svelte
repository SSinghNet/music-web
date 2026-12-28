<script lang="ts">
	import type { Snippet } from 'svelte';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let { children }: { children: Snippet } = $props();
</script>

{#if session.profile && session.admin}
	{@render children()}
{:else}
	<Stack>
		<PageTitle title="Admin" />
		<SignedIn>
			{#snippet children()}<Message>This page is only for the admin.</Message>{/snippet}
		</SignedIn>
	</Stack>
{/if}
