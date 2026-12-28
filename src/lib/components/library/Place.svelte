<script lang="ts">
	import { formatNumber } from '#lib/format.ts';

	let { term, value }: { term: string; value: number } = $props();
</script>

<div class="place">
	<span class="term">{term}</span>
	{formatNumber(value)}
</div>

<style>
	.place {
		position: relative;
		font-size: var(--place-size);
		font-weight: var(--font-weight-strong);
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.term {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		clip-path: inset(50%);
		overflow: hidden;
	}
</style>
