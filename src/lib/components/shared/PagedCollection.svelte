<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import { Collection, Message, Stack, Waiting } from '#lib/components/ui/index.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';
	import PagerNav from './PagerNav.svelte';

	type Props = {
		pager: Pager<T>;
		label: string;
		item: Snippet<[T]>;
		counted?: boolean;
		range?: boolean;
		rows?: boolean;
		empty?: Snippet;
	};

	let {
		pager,
		label,
		item,
		counted = true,
		range = counted,
		rows = false,
		empty
	}: Props = $props();

	let list = $state<HTMLElement>();

	const found = $derived(pager.items.length);
</script>

<Stack>
	<Message>
		{#if pager.started && found > 0 && range}
			Showing {pager.start + 1} to {pager.start + found} of {pager.total}
		{:else if pager.started && found === 0 && !empty}
			Nothing found.
		{/if}
	</Message>
	{#if found > 0}
		<Collection
			bind:element={list}
			items={pager.items}
			key={(entry) => entry.id}
			{item}
			{label}
			{rows}
		/>
	{:else if pager.started && empty}
		{@render empty()}
	{/if}
	<Waiting active={pager.loading} />
	<PagerNav {pager} {label} {counted} {list} />
</Stack>
