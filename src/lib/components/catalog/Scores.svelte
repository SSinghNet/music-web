<script lang="ts">
	import { formatNumber } from '#lib/format.ts';

	let { yours, theirs, average }: { yours?: number; theirs?: number; average?: number } = $props();

	const shown = $derived(
		[
			{ name: 'You', score: yours },
			{ name: 'Theirs', score: theirs },
			{ name: 'Average', score: average }
		].flatMap(({ score, ...rest }) => (score === undefined ? [] : [{ ...rest, score }]))
	);
</script>

{#if shown.length > 0}
	<dl class="scores">
		{#each shown as { name, score } (name)}
			<div class="score">
				<dt>{name}</dt>
				<dd>{formatNumber(score)}</dd>
			</div>
		{/each}
	</dl>
{/if}

<style>
	.scores {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 var(--space-small);
		margin: 0;
		padding: var(--score-strip-padding) var(--card-padding);
		background: var(--score-strip-background);
		font-size: var(--score-strip-font-size);
	}

	.score {
		display: flex;
		gap: 0.375em;
	}

	dt {
		color: var(--card-text-muted);
	}

	dd {
		margin: 0;
		font-weight: var(--font-weight-strong);
		font-variant-numeric: tabular-nums;
	}
</style>
