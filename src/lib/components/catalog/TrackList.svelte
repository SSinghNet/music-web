<script lang="ts">
	import type { Medium } from '#lib/api/catalog.ts';
	import { formatDuration } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';

	let { medium, named }: { medium: Medium; named: boolean } = $props();

	const name = $derived(
		[`${medium.format || 'Disc'} ${medium.position}`, medium.title].filter(Boolean).join(': ')
	);
</script>

<table>
	{#if named}<caption>{name}</caption>{/if}
	<thead>
		<tr>
			<th scope="col">No.</th>
			<th scope="col">Title</th>
			<th scope="col">Artist</th>
			<th scope="col">Length</th>
		</tr>
	</thead>
	<tbody>
		{#each medium.tracks as track (track.position)}
			<tr>
				<td>{track.number || track.position}</td>
				<td>{track.title}</td>
				<td><ArtistCredits credits={track.artist_credits} /></td>
				<td>{formatDuration(track.duration)}</td>
			</tr>
		{/each}
	</tbody>
</table>
