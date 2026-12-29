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
		quietRange?: boolean;
		rows?: boolean;
		empty?: Snippet;
	};

	let {
		pager,
		label,
		item,
		counted = true,
		range = counted,
		quietRange = false,
		rows = false,
		empty
	}: Props = $props();

	let list = $state<HTMLElement>();

	const found = $derived(pager.items.length);
</script>

<Stack>
	<div class={{ quiet: quietRange && found > 0 }}>
		<Message>
			{#if pager.started && found > 0 && range}
				Showing {pager.start + 1} to {pager.start + found} of {pager.total}
			{:else if pager.started && found === 0 && !empty}
				Nothing found.
			{/if}
		</Message>
	</div>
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

<style>
	div:has(> :global(.message:empty)) {
		display: contents;
	}

	@media (max-width: 40rem) {
		.quiet {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
</style>
