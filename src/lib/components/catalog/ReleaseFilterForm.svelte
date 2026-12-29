<script lang="ts">
	import type { ReleaseYears } from '#lib/api/catalog.ts';
	import { FilterForm, Loaded } from '#lib/components/shared/index.ts';
	import { BlankChoices, CheckboxGroup } from '#lib/components/ui/index.ts';
	import { countChosen, defaultSort, typeOptions, type ReleaseChoices } from '#lib/filters.ts';
	import type { Resource } from '#lib/state/resource.svelte.ts';
	import YearRange from './YearRange.svelte';

	let { choices, years }: { choices: ReleaseChoices; years?: Resource<ReleaseYears> } = $props();

	let types = $derived(choices.types);
	let from = $derived(choices.from);
	let to = $derived(choices.to);
</script>

<FilterForm
	label="Filter releases"
	clearable={countChosen(choices.types, choices.from, choices.to) > 0}
	kept={{ sort: choices.sort === defaultSort ? '' : choices.sort }}
>
	{#snippet children(apply, applySoon)}
		<CheckboxGroup
			legend="Type"
			name="type"
			options={typeOptions}
			bind:values={types}
			rows
			onchange={apply}
		/>
		{#if from}<input type="hidden" name="from" value={from} />{/if}
		{#if to}<input type="hidden" name="to" value={to} />{/if}
		{#if years}
			<Loaded resource={years}>
				{#snippet waiting()}<BlankChoices counts={[]} range />{/snippet}
				{#snippet children(offered)}
					<YearRange years={offered} bind:from bind:to onchange={applySoon} />
				{/snippet}
			</Loaded>
		{/if}
	{/snippet}
</FilterForm>
