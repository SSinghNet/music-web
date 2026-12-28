<script lang="ts">
	import { FilterForm } from '#lib/components/shared/index.ts';
	import { CheckboxGroup, Select, TextField } from '#lib/components/ui/index.ts';
	import { sortOptions, typeOptions, type ReleaseChoices } from '#lib/filters.ts';

	let { choices, years = false }: { choices: ReleaseChoices; years?: boolean } = $props();

	let types = $derived(choices.types);
	let sort = $derived(choices.sort);
	let from = $derived(choices.from);
	let to = $derived(choices.to);
</script>

<FilterForm label="Filter releases">
	<CheckboxGroup legend="Type" name="type" options={typeOptions} bind:values={types} />
	<Select label="Sort by" name="sort" options={sortOptions} bind:value={sort} />
	{#if years}
		<TextField
			label="From year"
			name="from"
			inputmode="numeric"
			pattern={'[0-9]{1,4}'}
			bind:value={from}
		/>
		<TextField
			label="To year"
			name="to"
			inputmode="numeric"
			pattern={'[0-9]{1,4}'}
			bind:value={to}
		/>
	{/if}
</FilterForm>
