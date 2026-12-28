<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { ActionError } from '#lib/components/shared/index.ts';
	import { Button, Message, Stack } from '#lib/components/ui/index.ts';
	import type { Latest } from './latest.svelte.ts';

	type Props = { latest: Latest<T>; waiting?: string; children: Snippet<[T]> };

	let { latest, waiting = 'Loading…', children }: Props = $props();
</script>

<Stack>
	{#if latest.loading}
		<Message>{waiting}</Message>
	{:else if latest.error}
		<ActionError error={latest.error} />
		<div><Button onclick={latest.load}>Try again</Button></div>
	{/if}
	{#if latest.value !== undefined}{@render children(latest.value)}{/if}
</Stack>
