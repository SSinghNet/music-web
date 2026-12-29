<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import {
		BlankItems,
		BlankText,
		Collection,
		Message,
		Pending,
		Stack,
		Waiting,
		type BlankKind
	} from '#lib/components/ui/index.ts';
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
		blank?: BlankKind;
		blanks?: number;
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
		blank,
		blanks = 12,
		empty
	}: Props = $props();

	let list = $state<HTMLElement>();

	const found = $derived(pager.items.length);
	const pending = $derived(blank !== undefined && !pager.started && pager.loading);
	const turning = $derived(pager.started && pager.loading);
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
	{#if pending}
		<Pending tall={!rows}>
			<Stack>
				{#if range}<div class={{ quiet: quietRange }}><BlankText /></div>{/if}
				<BlankItems kind={blank} count={blanks} />
			</Stack>
		</Pending>
	{:else if found > 0}
		<div class={['items', { turning }]} aria-busy={turning}>
			<Collection
				bind:element={list}
				items={pager.items}
				key={(entry) => entry.id}
				{item}
				{label}
				{rows}
			/>
		</div>
	{:else if pager.started && empty}
		{@render empty()}
	{/if}
	<div class={{ spoken: turning }}><Waiting active={pager.loading && !pending} /></div>
	<PagerNav {pager} {label} {counted} {list} />
</Stack>

<style>
	.items {
		min-inline-size: 0;
		transition: opacity var(--card-transition);
	}

	.items > :global(.collection) {
		margin-block: 0;
	}

	.turning {
		opacity: var(--turning-opacity);
		transition-delay: 150ms;
	}

	.spoken {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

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
