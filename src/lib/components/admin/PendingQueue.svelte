<script lang="ts">
	import { untrack } from 'svelte';
	import { listPending } from '#lib/api/admin-pending.ts';
	import { getNewMusicFilters } from '#lib/api/catalog.ts';
	import { ReloadablePager } from '#lib/components/library/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Heading, Stack } from '#lib/components/ui/index.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { pendingFilters, type PendingChoices } from './pending.ts';
	import PendingCard from './PendingCard.svelte';
	import PendingFilterForm from './PendingFilterForm.svelte';
	import RetryEscalated from './RetryEscalated.svelte';

	let { choices }: { choices: PendingChoices } = $props();

	const filters = untrack(() => pendingFilters(choices));
	const offered = new Latest(getNewMusicFilters);
	const items = new ReloadablePager((token, size) => listPending(filters, token, size));
</script>

<Stack>
	<LookedUp latest={offered}>
		{#snippet children({ sources })}
			<PendingFilterForm {choices} {sources} />
			<section>
				<Heading level={2}>Retry escalated releases</Heading>
				<RetryEscalated {sources} onretried={items.reload} />
			</section>
		{/snippet}
	</LookedUp>
	<section>
		<Heading level={2}>Items</Heading>
		<PagedCollection pager={items} label="Pending items">
			{#snippet item(entry)}<PendingCard item={entry} onchange={items.reload} />{/snippet}
		</PagedCollection>
	</section>
</Stack>
