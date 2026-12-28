<script lang="ts">
	import { FilterForm } from '#lib/components/shared/index.ts';
	import { CheckboxGroup, TextField } from '#lib/components/ui/index.ts';
	import { withChosen } from '#lib/filters.ts';
	import { kindOptions, statusOptions, type PendingChoices } from './pending.ts';

	let { choices, sources }: { choices: PendingChoices; sources: string[] } = $props();

	let query = $derived(choices.query);
	let kinds = $derived(choices.kinds);
	let statuses = $derived(choices.statuses);
	let chosenSources = $derived(choices.sources);
	let from = $derived(choices.from);
	let to = $derived(choices.to);

	const clearable = $derived(Object.values(choices).some((choice) => choice.length > 0));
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
			chips
			onchange={apply}
		/>
		<CheckboxGroup
			legend="Status"
			name="status"
			options={statusOptions}
			bind:values={statuses}
			chips
			onchange={apply}
		/>
		<CheckboxGroup
			legend="Source"
			name="source"
			options={withChosen(sources, choices.sources)}
			bind:values={chosenSources}
			chips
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
