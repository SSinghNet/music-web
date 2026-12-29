<script lang="ts">
	import { listChartYears } from '#lib/api/library.ts';
	import { FilterForm, Loaded } from '#lib/components/shared/index.ts';
	import { BlankItems, Message, NavLinks, Select, Stack } from '#lib/components/ui/index.ts';
	import { withChosen } from '#lib/filters.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import ChartEntries from './ChartEntries.svelte';
	import { chartKind, chartKinds, type ChartChoices } from './charts.ts';

	let { userId, choices }: { userId: string; choices: ChartChoices } = $props();

	const kind = $derived(choices.kind);
	const years = $derived(
		keep(
			`chart years ${userId} ${kind}`,
			() => new Resource(() => listChartYears(userId, chartKind(kind)))
		)
	);
	const shown = $derived(choices.year || String(years.value?.[0] ?? ''));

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
						options={withChosen((years.value ?? []).map(String), [shown])}
						bind:value={year}
						onchange={apply}
					/>
				{/snippet}
			</FilterForm>
		{/if}
	</div>
	<Loaded resource={years}>
		{#snippet waiting()}<BlankItems />{/snippet}
		{#snippet children()}
			{#if shown}
				{#key `${kind} ${shown}`}
					<ChartEntries {userId} kind={chartKind(kind)} year={Number(shown)} />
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
