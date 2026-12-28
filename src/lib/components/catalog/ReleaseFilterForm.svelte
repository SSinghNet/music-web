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

<FilterForm
	label="Filter releases"
	clearable={choices.types.length > 0 || choices.from !== '' || choices.to !== ''}
>
	{#snippet children(apply)}
		<CheckboxGroup
			legend="Type"
			name="type"
			options={typeOptions}
			bind:values={types}
			chips
			onchange={apply}
		/>
		<Select label="Sort by" name="sort" options={sortOptions} bind:value={sort} onchange={apply} />
		{#if years}
			<TextField
				label="From year"
				name="from"
				inputmode="numeric"
				maxlength={4}
				size={4}
				pattern={'[0-9]{4}'}
				bind:value={from}
			/>
			<TextField
				label="To year"
				name="to"
				inputmode="numeric"
				maxlength={4}
				size={4}
				pattern={'[0-9]{4}'}
				bind:value={to}
			/>
		{/if}
	{/snippet}
</FilterForm>
