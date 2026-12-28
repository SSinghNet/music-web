<script lang="ts">
	import { NewMusicGroups } from '#lib/components/catalog/index.ts';
	import { FilterForm, Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { CheckboxGroup, Stack } from '#lib/components/ui/index.ts';
	import { typeOptions, withChosen } from '#lib/filters.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let types = $derived(data.choices.types);
	let sources = $derived(data.choices.sources);
	let labels = $derived(data.choices.labels);
</script>

<Stack>
	<PageTitle title="New music" />
	<Loaded resource={data.offered}>
		{#snippet children(offered)}
			<FilterForm
				label="Filter new music"
				clearable={Object.values(data.choices).some((chosen) => chosen.length > 0)}
			>
				{#snippet children(apply)}
					<CheckboxGroup
						legend="Source"
						name="source"
						options={withChosen(offered.sources, data.choices.sources)}
						bind:values={sources}
						chips
						onchange={apply}
					/>
					<CheckboxGroup
						legend="Label"
						name="label"
						options={withChosen(offered.special_labels, data.choices.labels)}
						bind:values={labels}
						chips
						onchange={apply}
					/>
					<CheckboxGroup
						legend="Type"
						name="type"
						options={typeOptions}
						bind:values={types}
						chips
						onchange={apply}
					/>
				{/snippet}
			</FilterForm>
		{/snippet}
	</Loaded>
	<NewMusicGroups groups={data.items.groups} />
</Stack>
