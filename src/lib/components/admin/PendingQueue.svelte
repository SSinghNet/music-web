<script lang="ts">
	import { resolve } from '$app/paths';
	import { getPendingFilters, listPending } from '#lib/api/admin-pending.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import { Filtered, FilterToggle, TitleBar } from '#lib/components/shared/index.ts';
	import { NavLinks, Section, Stack } from '#lib/components/ui/index.ts';
	import { countChosen } from '#lib/filters.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { pendingFilters, type PendingChoices } from './pending.ts';
	import PendingFilterForm from './PendingFilterForm.svelte';
	import PendingItems from './PendingItems.svelte';
	import RetryEscalated from './RetryEscalated.svelte';
	import Sections from './Sections.svelte';

	let { choices }: { choices: PendingChoices } = $props();

	const offered = keep('pending filters', () => new Latest(getPendingFilters));
	const items = $derived.by(() => {
		const wanted = pendingFilters(choices);
		return keep(
			`pending ${JSON.stringify(choices)}`,
			() => new Pager((page) => listPending(wanted, page))
		);
	});

	let filtering = $state(false);

	const chosen = $derived(countChosen(...Object.values(choices)));
	const views = $derived(
		[
			{ statuses: ['retrying', 'escalated'], name: 'Open items' },
			{ statuses: ['dismissed'], name: 'Dismissed items' }
		].map(({ statuses, name }) => ({
			href: `${resolve('/admin/pending')}?${statuses.map((status) => `status=${status}`).join('&')}`,
			name,
			current: choices.statuses.toSorted().join() === statuses.toSorted().join()
		}))
	);
</script>

<Stack>
	<div class="top">
		<TitleBar>
			{#snippet aside()}<FilterToggle {chosen} bind:open={filtering} />{/snippet}
			<NavLinks label="Pending items" links={views} />
		</TitleBar>
	</div>
	<Filtered
		bind:open={filtering}
		found={items.started ? items.total : undefined}
		one="item"
		many="items"
	>
		{#snippet filters()}
			<LookedUp latest={offered}>
				{#snippet children({ sources })}<PendingFilterForm {choices} {sources} />{/snippet}
			</LookedUp>
		{/snippet}
		<Sections>
			{#key items}<PendingItems {items} />{/key}
			{#if offered.value}
				<Section title="Retry escalated releases">
					<RetryEscalated sources={offered.value.sources} onretried={() => items.reload()} />
				</Section>
			{/if}
		</Sections>
	</Filtered>
</Stack>

<style>
	.top :global(.title) {
		flex: 1;
	}
</style>
