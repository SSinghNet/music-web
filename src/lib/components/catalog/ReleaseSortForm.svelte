<script lang="ts">
	import { FilterForm } from '#lib/components/shared/index.ts';
	import { Select } from '#lib/components/ui/index.ts';
	import { sortOptions, type ReleaseChoices } from '#lib/filters.ts';

	let { choices }: { choices: ReleaseChoices } = $props();

	let sort = $derived(choices.sort);
</script>

<FilterForm
	label="Sort releases"
	kept={{ type: choices.types, from: choices.from, to: choices.to }}
>
	{#snippet children(apply)}
		<Select
			label="Sort by"
			name="sort"
			options={sortOptions}
			inline
			bind:value={sort}
			onchange={apply}
		/>
	{/snippet}
</FilterForm>
