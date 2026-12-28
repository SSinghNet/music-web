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
