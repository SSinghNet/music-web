<script lang="ts">
	import { formatNumber } from '#lib/format.ts';

	type Figure = { name: string; value: number | string; href?: string };

	let { figures }: { figures: Figure[] } = $props();
</script>

<dl class="figures">
	{#each figures as { name, value, href } (name)}
		<div>
			<dt>{name}</dt>
			<dd>
				{#if href}<a {href}>{formatNumber(value)}</a>{:else}{formatNumber(value)}{/if}
			</dd>
		</div>
	{/each}
</dl>

<style>
	.figures {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(var(--admin-figure-width), 100%), 1fr));
		gap: var(--space-medium);
		margin: 0;
	}

	dt {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		overflow-wrap: anywhere;
	}

	dd {
		margin: 0;
		font-size: var(--review-score-size);
		font-weight: var(--font-weight-strong);
		font-variant-numeric: tabular-nums;
		line-height: 1.25;
	}
</style>
