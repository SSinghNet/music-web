<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { Button, Message, Stack } from '#lib/components/ui/index.ts';
	import type { Resource } from '#lib/state/resource.svelte.ts';

	let { resource, children }: { resource: Resource<T>; children: Snippet<[T]> } = $props();
</script>

{#if resource.value !== undefined}
	{@render children(resource.value)}
{:else if resource.error}
	<Stack>
		<Message kind="error">{resource.error.message}</Message>
		<div><Button onclick={resource.load}>Try again</Button></div>
	</Stack>
{:else}
	<Message>Loading…</Message>
{/if}
