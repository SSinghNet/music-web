<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { ApiError } from '#lib/api/errors.ts';
	import { ActionError } from '#lib/components/shared/index.ts';
	import { Button, Message, Stack, Waiting } from '#lib/components/ui/index.ts';
	import type { Latest } from './latest.svelte.ts';

	type Props = {
		latest: Latest<T>;
		waiting?: string;
		busy?: string;
		fields?: Record<string, string>;
		children: Snippet<[T]>;
	};

	let { latest, waiting = 'Loading…', busy, fields, children }: Props = $props();

	const isBusy = $derived(
		latest.error instanceof ApiError && [429, 503, 504].includes(latest.error.status)
	);
</script>

<Stack>
	{#if latest.loading}
		<Waiting>{waiting}</Waiting>
	{:else if latest.error}
		{#if busy && isBusy}
			<Message kind="error">{busy}</Message>
		{:else}
			<ActionError error={latest.error} {fields} />
		{/if}
		<div><Button onclick={latest.load}>Try again</Button></div>
	{/if}
	{#if latest.value !== undefined}{@render children(latest.value)}{/if}
</Stack>
