<script lang="ts">
	import { untrack } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { resolve } from '$app/paths';
	import { dismissPendingItems, getPendingFilters, listPending } from '#lib/api/admin-pending.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ReloadablePager } from '#lib/components/library/index.ts';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import {
		Button,
		Checkbox,
		Cluster,
		Heading,
		Message,
		NavLinks,
		Stack
	} from '#lib/components/ui/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { isOpen, pendingFilters, pendingTitle, type PendingChoices } from './pending.ts';
	import PendingCard from './PendingCard.svelte';
	import PendingFilterForm from './PendingFilterForm.svelte';
	import RetryEscalated from './RetryEscalated.svelte';

	let { choices }: { choices: PendingChoices } = $props();

	const filters = untrack(() => pendingFilters(choices));
	const offered = keep('pending filters', () => new Latest(getPendingFilters));
	const items = keep(
		untrack(() => `pending ${JSON.stringify(choices)}`),
		() => new ReloadablePager((token, size) => listPending(filters, token, size))
	);
	const marked = new SvelteSet<string>();
	const open = $derived(items.items.filter(isOpen).map(({ id }) => id));
	const chosen = $derived(open.filter((id) => marked.has(id)));

	const uid = $props.id();

	let dismissed = $state<number>();
	let region = $state<HTMLElement>();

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

	function mark(id: string, on: boolean) {
		if (on) marked.add(id);
		else marked.delete(id);
	}

	async function chooseNone() {
		marked.clear();
		await restoreFocus([uid]);
	}

	async function dismissChosen() {
		dismissed = undefined;
		try {
			dismissed = await dismissPendingItems(chosen);
			marked.clear();
		} finally {
			await items.reload();
			await restoreFocus([], region);
		}
	}
</script>

<Stack>
	<NavLinks label="Pending items" links={views} />
	<LookedUp latest={offered}>
		{#snippet children({ sources })}
			<PendingFilterForm {choices} {sources} />
			<section>
				<Heading level={2}>Retry escalated releases</Heading>
				<RetryEscalated {sources} onretried={items.reload} />
			</section>
		{/snippet}
	</LookedUp>
	<section bind:this={region} tabindex="-1" aria-label="Items">
		<Heading level={2}>Items</Heading>
		<Stack>
			{#if open.length > 0}
				<Cluster>
					<Button id={uid} onclick={() => open.forEach((id) => marked.add(id))}>
						Choose all shown
					</Button>
					<Button disabled={chosen.length === 0} onclick={chooseNone}>Choose none</Button>
					<ActionButton
						disabled={chosen.length === 0}
						question="Dismiss the chosen items ({chosen.length})? You can restore them later."
						action={dismissChosen}
					>
						Dismiss chosen ({chosen.length})
					</ActionButton>
				</Cluster>
			{/if}
			<Message>{dismissed === undefined ? '' : `Items dismissed: ${dismissed}`}</Message>
			<PagedCollection pager={items} label="Pending items">
				{#snippet item(entry)}
					{#if isOpen(entry)}
						<Checkbox
							label="Choose {pendingTitle(entry)}"
							name="chosen"
							value={entry.id}
							bind:checked={() => marked.has(entry.id), (on) => mark(entry.id, on)}
						/>
					{/if}
					<PendingCard item={entry} onchange={items.reload} />
				{/snippet}
			</PagedCollection>
		</Stack>
	</section>
</Stack>
