<script lang="ts">
	import { BlankText } from '#lib/components/ui/index.ts';

	const figures = 3;
	const tables = 6;
	const rows = 11;
</script>

<div class="figures blank-group">
	{#each { length: figures }, index (index)}<BlankText size="short" />{/each}
</div>
<div class="tables blank-group">
	{#each { length: tables }, index (index)}
		<div>
			<div class="caption"><BlankText /></div>
			{#each { length: rows }, row (row)}
				<div class="row"><BlankText /><BlankText size="short" /></div>
			{/each}
		</div>
	{/each}
</div>

<style>
	.figures {
		display: flex;
		gap: var(--space-medium) var(--figure-gap);
		padding-block-end: calc(var(--section-gap) + 1.5 * var(--font-size-small));
		font-size: var(--review-score-size);
		line-height: 1.25;
	}

	.tables {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(var(--table-min-width), 100%), 1fr));
		gap: var(--section-gap) var(--column-gap);
	}

	.caption {
		padding-block-end: var(--space-small);
		font-size: var(--font-size-title);
	}

	.row {
		display: flex;
		justify-content: space-between;
		border-block-start: var(--row-border);
		padding-block: var(--table-row-padding);
		font-size: var(--font-size-small);
	}
</style>
