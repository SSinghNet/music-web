<script lang="ts">
	import { FilterForm, Loaded } from '#lib/components/shared/index.ts';
	import {
		BlankItems,
		BlankText,
		Message,
		NavLinks,
		Select,
		Stack
	} from '#lib/components/ui/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import ChartEntries from './ChartEntries.svelte';
	import {
		chartKind,
		chartKinds,
		yearOptions,
		type ChartChoices,
		type ChartSource
	} from './charts.ts';

	let { source, choices }: { source: ChartSource; choices: ChartChoices } = $props();

	const kind = $derived(choices.kind);
	const years = $derived(
		keep(
			`chart years ${source.key} ${kind}`,
			() => new Resource(() => source.years(chartKind(kind)))
		)
	);
	const opening = $derived(String(source.openingYear?.() ?? years.value?.[0] ?? ''));
	const shown = $derived(choices.year || opening);
	const offered = $derived(yearOptions(years.value ?? [], [opening, shown]));

	let year = $derived(shown);
</script>

<Stack>
	<div class="choices">
		<NavLinks
			label="Chart kind"
			links={chartKinds.map(({ value, label }) => ({
				href: `?kind=${value}`,
				name: label,
				current: value === kind
			}))}
		/>
		{#if shown && years.value}
			<FilterForm label="Choose a year">
				{#snippet children(apply)}
					<input type="hidden" name="kind" value={kind} />
					<Select
						label="Year"
						name="year"
						inline
						options={offered}
						bind:value={year}
						onchange={apply}
					/>
				{/snippet}
			</FilterForm>
		{/if}
	</div>
	<Loaded resource={years} meanwhile={shown ? [] : undefined}>
		{#snippet waiting()}
			<Stack><BlankText /><BlankItems /></Stack>
		{/snippet}
		{#snippet children()}
			{#if shown}
				{#key `${kind} ${shown}`}
					<ChartEntries {source} kind={chartKind(kind)} year={Number(shown)} />
				{/key}
			{:else}
				<Message>Nothing found.</Message>
			{/if}
		{/snippet}
	</Loaded>
</Stack>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		min-block-size: var(--button-size);
		justify-content: space-between;
		gap: var(--space-small) var(--space-medium);
	}
</style>
