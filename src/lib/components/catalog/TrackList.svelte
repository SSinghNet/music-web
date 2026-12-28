<script lang="ts">
	import type { ArtistCredit, Medium } from '#lib/api/catalog.ts';
	import { formatDuration } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';

	type Props = { medium: Medium; named: boolean; releaseCredits?: ArtistCredit[] };

	let { medium, named, releaseCredits = [] }: Props = $props();

	const name = $derived(
		[`${medium.format || 'Disc'} ${medium.position}`, medium.title].filter(Boolean).join(': ')
	);
	const written = (credits: ArtistCredit[]) =>
		credits.map(({ artist_id, name, join_phrase }) => artist_id + name + join_phrase).join('\n');
	const usual = $derived(written(releaseCredits));
</script>

<table>
	{#if named}<caption>{name}</caption>{/if}
	<thead>
		<tr>
			<th scope="col">No.</th>
			<th scope="col">Title</th>
			<th scope="col">Length</th>
		</tr>
	</thead>
	<tbody>
		{#each medium.tracks as track (track.position)}
			<tr>
				<td class="number">{track.number || track.position}</td>
				<td>
					{track.title}
					{#if written(track.artist_credits) !== usual}
						<div class="artists"><ArtistCredits credits={track.artist_credits} /></div>
					{/if}
				</td>
				<td class="length">{formatDuration(track.duration)}</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	table {
		inline-size: 100%;
		border-collapse: collapse;
	}

	caption {
		padding-block-end: var(--space-small);
		font-weight: var(--font-weight-strong);
		text-align: start;
	}

	th {
		padding: 0 0 calc(var(--space-small) / 2);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-weight: inherit;
		text-align: start;
		white-space: nowrap;
	}

	td {
		border-block-start: var(--row-border);
		padding: var(--row-padding) 0;
		vertical-align: baseline;
	}

	th:not(:last-child),
	td:not(:last-child) {
		padding-inline-end: var(--space-medium);
	}

	th:last-child,
	.length {
		text-align: end;
	}

	.number,
	.length {
		inline-size: 0;
		white-space: nowrap;
		color: var(--color-text-muted);
		font-variant-numeric: tabular-nums;
	}

	.artists {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.artists :global(a) {
		color: inherit;
		text-decoration: none;
	}

	.artists :global(a:hover) {
		text-decoration: underline;
	}
</style>
