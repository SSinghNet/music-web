<script lang="ts">
	import { listChartYears } from '#lib/api/library.ts';
	import { FilterForm, Loaded } from '#lib/components/shared/index.ts';
	import { Cluster, Message, Select, Stack } from '#lib/components/ui/index.ts';
	import { withChosen } from '#lib/filters.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import ChartEntries from './ChartEntries.svelte';
	import { chartKind, chartKinds, type ChartChoices } from './charts.ts';

	let { userId, choices }: { userId: string; choices: ChartChoices } = $props();

	const kind = $derived(choices.kind);
	const years = $derived(new Resource(() => listChartYears(userId, chartKind(kind))));
	const shown = $derived(choices.year || String(years.value?.[0] ?? ''));

	let year = $derived(shown);
</script>

<Stack>
	<nav aria-label="Chart kind">
		<Cluster>
			{#each chartKinds as { value, label } (value)}
				<a href="?kind={value}" aria-current={value === kind ? 'page' : undefined}>{label}</a>
			{/each}
		</Cluster>
	</nav>
	<Loaded resource={years}>
		{#snippet children(offered)}
			{#if shown}
				<FilterForm label="Choose a year">
					<input type="hidden" name="kind" value={kind} />
					<Select
						label="Year"
						name="year"
						options={withChosen(offered.map(String), [shown])}
						bind:value={year}
					/>
				</FilterForm>
				{#key `${kind} ${shown}`}
					<ChartEntries {userId} kind={chartKind(kind)} year={Number(shown)} />
				{/key}
			{:else}
				<Message>Nothing found.</Message>
			{/if}
		{/snippet}
	</Loaded>
</Stack>
