<script lang="ts" generics="T extends { review_count: number; average_score?: number }">
	import type { Snippet } from 'svelte';
	import { formatNumber } from '#lib/format.ts';

	type Props = { caption: string; heading: string; rows: T[]; name: Snippet<[T]> };

	let { caption, heading, rows, name }: Props = $props();

	const averaged = $derived(rows.some((row) => row.average_score !== undefined));
</script>

{#if rows.length > 0}
	<table class="table">
		<caption>{caption}</caption>
		<thead>
			<tr>
				<th scope="col">{heading}</th>
				<th scope="col">Reviews</th>
				{#if averaged}<th scope="col">Average score</th>{/if}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, index (index)}
				<tr>
					<th scope="row">{@render name(row)}</th>
					<td>{formatNumber(row.review_count)}</td>
					{#if averaged}
						<td>{row.review_count > 0 ? formatNumber(row.average_score ?? 0) : 'None'}</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>
{/if}

<style>
	.table {
		inline-size: 100%;
		border-collapse: collapse;
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
	}

	caption {
		padding-block-end: var(--space-small);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		text-align: start;
	}

	th,
	td {
		border-block-start: var(--row-border);
		padding-block: var(--table-row-padding);
		padding-inline: var(--space-medium) 0;
		text-align: end;
	}

	th:first-child {
		padding-inline-start: 0;
		text-align: start;
		overflow-wrap: anywhere;
	}

	thead th {
		color: var(--color-text-muted);
		font-weight: normal;
		vertical-align: bottom;
	}

	tbody th {
		font-weight: normal;
	}

	tbody :global(a) {
		color: inherit;
		text-decoration: none;
	}

	@media (hover: hover) {
		tbody :global(a:hover) {
			text-decoration: underline;
		}
	}

	tbody :global(a:focus-visible) {
		outline-color: var(--color-text);
	}
</style>
