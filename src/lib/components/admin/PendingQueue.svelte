<script lang="ts">
	import { resolve } from '$app/paths';
	import { getPendingFilters, listPending } from '#lib/api/admin-pending.ts';
	import { ReloadablePager } from '#lib/components/library/index.ts';
	import { Filtered } from '#lib/components/shared/index.ts';
	import { Heading, NavLinks, Stack } from '#lib/components/ui/index.ts';
	import { countChosen } from '#lib/filters.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { pendingFilters, type PendingChoices } from './pending.ts';
	import PendingFilterForm from './PendingFilterForm.svelte';
	import PendingItems from './PendingItems.svelte';
	import RetryEscalated from './RetryEscalated.svelte';

	let { choices }: { choices: PendingChoices } = $props();

	const offered = keep('pending filters', () => new Latest(getPendingFilters));
	const items = $derived.by(() => {
		const wanted = pendingFilters(choices);
		return keep(
			`pending ${JSON.stringify(choices)}`,
			() => new ReloadablePager((token, size) => listPending(wanted, token, size))
		);
	});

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
	<NavLinks label="Pending items" links={views} />
	<Filtered chosen={countChosen(...Object.values(choices))}>
		{#snippet filters()}
			<LookedUp latest={offered}>
				{#snippet children({ sources })}<PendingFilterForm {choices} {sources} />{/snippet}
			</LookedUp>
		{/snippet}
		<Stack>
			{#if offered.value}
				<section>
					<Heading level={2}>Retry escalated releases</Heading>
					<RetryEscalated sources={offered.value.sources} onretried={() => items.reload()} />
				</section>
			{/if}
			{#key items}<PendingItems {items} />{/key}
		</Stack>
	</Filtered>
</Stack>
