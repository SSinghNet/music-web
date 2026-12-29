<script lang="ts">
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import {
		BlankItems,
		BlankText,
		Message,
		Pending,
		Section,
		Stack
	} from '#lib/components/ui/index.ts';
	import NewMusicCard from './NewMusicCard.svelte';
	import type { NewMusicGroup } from './new-music-groups.ts';

	let { groups }: { groups: NewMusicGroup[] } = $props();

	const answered = new WeakSet<NewMusicGroup>();
	const reached = $derived.by(() => {
		for (const group of groups) {
			if (group.pager.started || group.pager.error) answered.add(group);
		}
		const next = groups.findIndex((group) => !answered.has(group));
		return next < 0 ? groups : groups.slice(0, next);
	});
	const shown = $derived(
		reached.filter(({ pager }) => pager.items.length > 0 || pager.error || pager.loading)
	);
	const waiting = $derived(reached.length < groups.length);
</script>

<div class="groups">
	{#each shown as { name, pager } (name)}
		<Section title={name}>
			{#snippet aside()}
				{#if pager.items.length > 0}
					<span class="range" aria-hidden="true">
						{pager.start + 1}–{pager.start + pager.items.length} of {pager.total}
					</span>
				{/if}
			{/snippet}
			<PagedCollection {pager} label={name} quietRange>
				{#snippet item(entry)}<NewMusicCard item={entry} />{/snippet}
			</PagedCollection>
		</Section>
	{/each}
	{#if waiting}
		{#key reached.length}
			<Pending tall={shown.length === 0}>
				<Section title={groups[reached.length].name}>
					<Stack>
						<div class="showing"><BlankText /></div>
						<BlankItems kind="labelled-card" count={8} />
					</Stack>
				</Section>
			</Pending>
		{/key}
	{/if}
	{#if !waiting && shown.length === 0}<Message>Nothing found.</Message>{/if}
</div>

<style>
	.groups {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--section-gap);
	}

	.range {
		display: none;
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 40rem) {
		.showing {
			display: none;
		}

		.range {
			display: block;
		}
	}
</style>
