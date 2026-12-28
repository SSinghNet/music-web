<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { Button, Message, Stack, Waiting } from '#lib/components/ui/index.ts';
	import type { Resource } from '#lib/state/resource.svelte.ts';
	import PageTitle from './PageTitle.svelte';
	import { tabTitle } from '#lib/site.ts';

	type Props = { resource: Resource<T>; title?: string; children: Snippet<[T]> };

	let { resource, title, children }: Props = $props();
</script>

<svelte:head>
	{#if title && resource.value === undefined}<title>{tabTitle(title)}</title>{/if}
</svelte:head>

{#if resource.value !== undefined}
	{@render children(resource.value)}
{:else if resource.error}
	<Stack>
		{#if title}<PageTitle {title} />{/if}
		<Message kind="error">{resource.error.message}</Message>
		<div><Button onclick={resource.load}>Try again</Button></div>
	</Stack>
{:else}
	<Waiting />
{/if}
