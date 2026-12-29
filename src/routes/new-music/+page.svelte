<script lang="ts">
	import { NewMusicGroups, sourceOptions } from '#lib/components/catalog/index.ts';
	import { Filtered, FilterForm, Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { CheckboxGroup, Stack } from '#lib/components/ui/index.ts';
	import { countChosen, typeOptions, withChosen } from '#lib/filters.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let types = $derived(data.choices.types);
	let sources = $derived(data.choices.sources);
	let labels = $derived(data.choices.labels);

	const chosen = $derived(
		countChosen(data.choices.types, data.choices.sources, data.choices.labels)
	);
</script>

<Stack>
	<PageTitle title="New music" />
	<Filtered {chosen}>
		{#snippet filters()}
			<Loaded resource={data.offered}>
				{#snippet children(offered)}
					<FilterForm label="Filter new music" clearable={chosen > 0}>
						{#snippet children(apply)}
							<CheckboxGroup
								legend="Source"
								name="source"
								options={sourceOptions(offered.sources, data.choices.sources)}
								bind:values={sources}
								rows
								onchange={apply}
							/>
							<CheckboxGroup
								legend="Highlights"
								name="label"
								options={withChosen(offered.special_labels, data.choices.labels)}
								bind:values={labels}
								rows
								onchange={apply}
							/>
							<CheckboxGroup
								legend="Type"
								name="type"
								options={typeOptions}
								bind:values={types}
								rows
								onchange={apply}
							/>
						{/snippet}
					</FilterForm>
				{/snippet}
			</Loaded>
		{/snippet}
		<NewMusicGroups groups={data.items.groups} />
	</Filtered>
</Stack>
