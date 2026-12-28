<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ArtistCredit } from '#lib/api/catalog.ts';

	let { credits }: { credits: ArtistCredit[] } = $props();
</script>

{#each credits as credit, index (index)}<a
		href={resolve('/artists/[id]', { id: credit.artist_id })}
	>
		{credit.name}
	</a>{credit.join_phrase}{/each}
