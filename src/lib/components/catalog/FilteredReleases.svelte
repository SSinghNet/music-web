<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ReleaseSummary, ReleaseYears } from '#lib/api/catalog.ts';
	import {
		Filtered,
		FilterToggle,
		PagedCollection,
		TitleBar
	} from '#lib/components/shared/index.ts';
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

	let filtering = $state(false);

	const chosen = $derived(countChosen(choices.types, choices.from, choices.to));
</script>

{#snippet controls()}
	<div class="controls">
		<ReleaseSortForm {choices} />
		<FilterToggle {chosen} bind:open={filtering} />
	</div>
{/snippet}

{#snippet releases()}
	<Filtered bind:open={filtering} found={pager.started ? pager.total : undefined}>
		{#snippet filters()}<ReleaseFilterForm {choices} {years} />{/snippet}
		<PagedCollection {pager} label="Releases" blank="card">
			{#snippet item(release)}<ReleaseCard {release} />{/snippet}
		</PagedCollection>
	</Filtered>
{/snippet}

{#if heading}
	<Stack>
		<TitleBar aside={controls}>{@render heading()}</TitleBar>
		{@render releases()}
	</Stack>
{:else}
	<Section title="Releases" aside={controls}>{@render releases()}</Section>
{/if}

<style>
	.controls {
		display: flex;
		align-items: center;
		gap: var(--space-small);
	}

	@media (max-width: 40rem) {
		.controls :global(.field.inline) {
			display: block;
		}

		.controls :global(.field-label) {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
</style>
