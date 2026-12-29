<script lang="ts">
	import { NewMusicGroups, sourceOptions } from '#lib/components/catalog/index.ts';
	import {
		Filtered,
		FilterForm,
		FilterToggle,
		Loaded,
		PageTitle,
		TitleBar
	} from '#lib/components/shared/index.ts';
	import { BlankChoices, CheckboxGroup, Stack } from '#lib/components/ui/index.ts';
	import { countChosen, typeOptions, withChosen } from '#lib/filters.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let types = $derived(data.choices.types);
	let sources = $derived(data.choices.sources);
	let labels = $derived(data.choices.labels);

	let filtering = $state(false);

	const chosen = $derived(
		countChosen(data.choices.types, data.choices.sources, data.choices.labels)
	);

	const pagers = $derived(data.items.groups.map(({ pager }) => pager));
	const found = $derived(
		pagers.every(({ started }) => started)
			? pagers.reduce((sum, { total }) => sum + total, 0)
			: undefined
	);
</script>

<Stack>
	<div class="top">
		<TitleBar>
			{#snippet aside()}<FilterToggle {chosen} bind:open={filtering} />{/snippet}
			<PageTitle title="New music" />
		</TitleBar>
	</div>
	<Filtered bind:open={filtering} {found}>
		{#snippet filters()}
			<Loaded resource={data.offered}>
				{#snippet waiting()}<BlankChoices counts={[5, 3, typeOptions.length]} />{/snippet}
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

<style>
	.top {
		padding-block-end: var(--space-medium);
	}

	@media (max-width: 50rem), (max-height: 30rem) and (pointer: coarse) {
		.top {
			padding-block-end: 0;
		}
	}
</style>
