<script lang="ts">
	import type { ReleaseYears } from '#lib/api/catalog.ts';
	import { RangeSlider } from '#lib/components/ui/index.ts';

	type Props = { years: ReleaseYears; from: string; to: string; onchange: () => void };

	let { years, from = $bindable(), to = $bindable(), onchange }: Props = $props();

	const chosen = $derived([from, to].filter(Boolean).map(Number));
	const min = $derived(Math.min(years.first, ...chosen));
	const max = $derived(Math.max(years.last, ...chosen));
</script>

{#if min < max}
	<RangeSlider
		label="Years"
		fromLabel="From year"
		toLabel="To year"
		{min}
		{max}
		bind:from={
			() => (from ? Number(from) : min), (year) => (from = year === min ? '' : String(year))
		}
		bind:to={() => (to ? Number(to) : max), (year) => (to = year === max ? '' : String(year))}
		{onchange}
	/>
{/if}
