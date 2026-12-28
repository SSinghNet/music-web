<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ReleaseSummary, ReleaseYears } from '#lib/api/catalog.ts';
	import { Filtered, PagedCollection, TitleBar } from '#lib/components/shared/index.ts';
	import { Section, Stack } from '#lib/components/ui/index.ts';
	import { countChosen, type ReleaseChoices } from '#lib/filters.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';
	import type { Resource } from '#lib/state/resource.svelte.ts';
	import ReleaseCard from './ReleaseCard.svelte';
	import ReleaseFilterForm from './ReleaseFilterForm.svelte';
	import ReleaseSortForm from './ReleaseSortForm.svelte';

	type Props = {
		choices: ReleaseChoices;
		pager: Pager<ReleaseSummary>;
		years?: Resource<ReleaseYears>;
		heading?: Snippet;
	};

	let { choices, pager, years, heading }: Props = $props();

	const chosen = $derived(countChosen(choices.types, choices.from, choices.to));
</script>

{#snippet sort()}<ReleaseSortForm {choices} />{/snippet}

{#snippet releases()}
	<Filtered {chosen}>
		{#snippet filters()}<ReleaseFilterForm {choices} {years} />{/snippet}
		<PagedCollection {pager} label="Releases">
			{#snippet item(release)}<ReleaseCard {release} />{/snippet}
		</PagedCollection>
	</Filtered>
{/snippet}

{#if heading}
	<Stack>
		<TitleBar aside={sort}>{@render heading()}</TitleBar>
		{@render releases()}
	</Stack>
{:else}
	<Section title="Releases" aside={sort}>{@render releases()}</Section>
{/if}
