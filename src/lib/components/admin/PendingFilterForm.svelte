<script lang="ts">
	import { sourceOptions } from '#lib/components/catalog/index.ts';
	import { FilterForm } from '#lib/components/shared/index.ts';
	import { CheckboxGroup, TextField } from '#lib/components/ui/index.ts';
	import { countChosen } from '#lib/filters.ts';
	import { kindOptions, statusOptions, type PendingChoices } from './pending.ts';

	let { choices, sources }: { choices: PendingChoices; sources: string[] } = $props();

	const chosenQuery = $derived(choices.query);
	const chosenFrom = $derived(choices.from);
	const chosenTo = $derived(choices.to);

	let query = $derived(chosenQuery);
	let kinds = $derived(choices.kinds);
	let statuses = $derived(choices.statuses);
	let chosenSources = $derived(choices.sources);
	let from = $derived(chosenFrom);
	let to = $derived(chosenTo);

	const clearable = $derived(countChosen(...Object.values(choices)) > 0);
</script>

<FilterForm label="Filter pending items" {clearable}>
	{#snippet children(apply)}
		<TextField
			label="Search titles and artists"
			name="q"
			type="search"
			maxlength={200}
			bind:value={query}
		/>
		<CheckboxGroup
			legend="Kind"
			name="kind"
			options={kindOptions}
			bind:values={kinds}
			rows
			onchange={apply}
		/>
		<CheckboxGroup
			legend="Status"
			name="status"
			options={statusOptions}
			bind:values={statuses}
			rows
			onchange={apply}
		/>
		<CheckboxGroup
			legend="Source"
			name="source"
			options={sourceOptions(sources, choices.sources)}
			bind:values={chosenSources}
			rows
			onchange={apply}
		/>
		<TextField
			label="Created from (year-month-day)"
			name="from"
			pattern={'[0-9]{4}-[0-9]{2}-[0-9]{2}'}
			placeholder="2026-01-31"
			bind:value={from}
		/>
		<TextField
			label="Created to (year-month-day)"
			name="to"
			pattern={'[0-9]{4}-[0-9]{2}-[0-9]{2}'}
			placeholder="2026-01-31"
			bind:value={to}
		/>
	{/snippet}
</FilterForm>
