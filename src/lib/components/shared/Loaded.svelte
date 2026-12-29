<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { Button, Message, Pending, Stack, Waiting } from '#lib/components/ui/index.ts';
	import type { Resource } from '#lib/state/resource.svelte.ts';
	import PageTitle from './PageTitle.svelte';
	import { tabTitle } from '#lib/site.ts';

	type Props = {
		resource: Resource<T>;
		title?: string;
		meanwhile?: T;
		waiting?: Snippet;
		children: Snippet<[T]>;
	};

	let { resource, title, meanwhile, waiting, children }: Props = $props();

	const value = $derived(resource.value ?? (resource.error ? undefined : meanwhile));
</script>

<svelte:head>
	{#if title && value === undefined}<title>{tabTitle(title)}</title>{/if}
</svelte:head>

{#if value !== undefined}
	{#key resource}{@render children(value)}{/key}
{:else if resource.error}
	<Stack>
		{#if title}<PageTitle {title} />{/if}
		<Message kind="error">{resource.error.message}</Message>
		<div><Button onclick={resource.load}>Try again</Button></div>
	</Stack>
{:else if waiting}
	<Pending tall={title !== undefined}>{@render waiting()}</Pending>
{:else}
	<Waiting />
{/if}
