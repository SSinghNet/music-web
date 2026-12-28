<script lang="ts">
	import { formatNumber } from '#lib/format.ts';

	let { figures }: { figures: { term: string; value: number }[] } = $props();
</script>

<dl class="figures">
	{#each figures as { term, value } (term)}
		<div>
			<dt>{term}</dt>
			<dd>{formatNumber(value)}</dd>
		</div>
	{/each}
</dl>

<style>
	.figures {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-medium) var(--figure-gap);
		margin: 0;
	}

	.figures > div {
		display: flex;
		flex-direction: column-reverse;
	}

	dt {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	dd {
		margin: 0;
		font-size: var(--review-score-size);
		font-weight: var(--font-weight-strong);
		font-variant-numeric: tabular-nums;
		line-height: 1.25;
	}
</style>
