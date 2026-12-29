<script lang="ts">
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Section, Waiting } from '#lib/components/ui/index.ts';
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
			<PagedCollection {pager} label={name}>
				{#snippet item(entry)}<NewMusicCard item={entry} />{/snippet}
			</PagedCollection>
		</Section>
	{/each}
	<Waiting active={waiting} />
	{#if !waiting && shown.length === 0}<Message>Nothing found.</Message>{/if}
</div>

<style>
	.groups {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--section-gap);
	}
</style>
