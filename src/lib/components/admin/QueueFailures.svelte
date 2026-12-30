<script lang="ts">
	import { untrack } from 'svelte';
	import {
		listQueueFailures,
		retryAllQueueFailures,
		retryQueueFailure,
		type BackgroundQueueKind
	} from '#lib/api/admin.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Section, Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import { nextRowFocus } from './next-row.ts';
	import QueueFailureCard from './QueueFailureCard.svelte';

	let { kind }: { kind: BackgroundQueueKind } = $props();

	const queue = untrack(() => kind);
	const failures = keep(
		`queue failures ${queue}`,
		() => new Pager((page) => listQueueFailures(queue, page))
	);

	let retried = $state<number>();
	let region = $state<HTMLElement>();

	async function retryOne(id: string) {
		const focusNext = nextRowFocus(id);
		retried = undefined;
		retried = await retryQueueFailure(queue, id);
		await failures.reload();
		await focusNext();
	}

	async function retryAll() {
		retried = undefined;
		retried = await retryAllQueueFailures(queue);
		await failures.reload();
		await restoreFocus([], region);
	}
</script>

<Section title="Failed jobs" bind:element={region}>
	<Stack>
		<p>These are not tried again by themselves.</p>
		{#if failures.items.length > 0}
			<div>
				<ActionButton action={retryAll}>Retry all ({formatNumber(failures.total)})</ActionButton>
			</div>
		{/if}
		<Message>
			{retried === undefined ? '' : `Jobs to be tried again: ${formatNumber(retried)}`}
		</Message>
		<PagedCollection pager={failures} label="Failed jobs" rows>
			{#snippet item(failure)}
				<QueueFailureCard {failure} onretry={() => retryOne(failure.id)} />
			{/snippet}
			{#snippet empty()}<p>Nothing has failed in this queue.</p>{/snippet}
		</PagedCollection>
	</Stack>
</Section>
