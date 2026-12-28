<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import { Button, Collection, Message, Stack, Waiting } from '#lib/components/ui/index.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';

	type Props = {
		pager: Pager<T>;
		label: string;
		item: Snippet<[T]>;
		counted?: boolean;
		empty?: Snippet;
	};

	let { pager, label, item, counted = true, empty }: Props = $props();
</script>

<Stack>
	{#if pager.started}
		{#if pager.items.length > 0}
			{#if counted}<p>Showing {pager.items.length} of {pager.total}</p>{/if}
			<Collection items={pager.items} key={(entry) => entry.id} {item} {label} />
		{:else if empty}
			{@render empty()}
		{:else}
			<Message>Nothing found.</Message>
		{/if}
	{/if}
	{#if pager.loading}
		<Waiting />
	{:else if pager.error}
		<Message kind="error">{pager.error.message}</Message>
		<div><Button onclick={pager.load}>Try again</Button></div>
	{:else if pager.hasMore}
		<div><Button onclick={pager.load}>Load more</Button></div>
	{/if}
</Stack>
