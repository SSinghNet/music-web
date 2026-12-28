<script lang="ts">
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Heading, Message, Stack, Waiting } from '#lib/components/ui/index.ts';
	import NewMusicCard from './NewMusicCard.svelte';
	import type { NewMusicGroup } from './new-music-groups.ts';

	let { groups }: { groups: NewMusicGroup[] } = $props();

	const shown = $derived(groups.filter(({ pager }) => pager.items.length > 0 || pager.error));
	const waiting = $derived(groups.some(({ pager }) => !pager.started && !pager.error));
</script>

<Stack>
	{#each shown as { name, pager } (name)}
		<section>
			<Heading level={2}>{name}</Heading>
			<PagedCollection {pager} label={name}>
				{#snippet item(entry)}<NewMusicCard item={entry} />{/snippet}
			</PagedCollection>
		</section>
	{/each}
	<Waiting active={waiting} />
	{#if !waiting && shown.length === 0}<Message>Nothing found.</Message>{/if}
</Stack>
