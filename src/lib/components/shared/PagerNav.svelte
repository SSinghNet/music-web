<script lang="ts" generics="T extends { id: string }">
	import { Button, Message, Pagination } from '#lib/components/ui/index.ts';
	import { focusList } from './focus-list.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';

	type Props = { pager: Pager<T>; label: string; counted?: boolean; list?: HTMLElement };

	let { pager, label, counted = true, list }: Props = $props();

	async function turn(change: () => Promise<void>) {
		await change();
		if (!pager.error) await focusList(list);
	}
</script>

{#if pager.error}
	<Message kind="error">{pager.error.message}</Message>
	<div><Button onclick={() => turn(pager.retry)}>Try again</Button></div>
{/if}
{#if pager.started && (pager.page > 1 || pager.hasMore)}
	<Pagination
		{label}
		page={pager.page}
		pages={counted ? pager.pages : undefined}
		last={!pager.hasMore}
		busy={pager.loading}
		onshow={(page) => turn(() => pager.show(page))}
	/>
{/if}
