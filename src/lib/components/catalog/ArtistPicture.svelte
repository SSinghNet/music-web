<script lang="ts">
	import MicVocal from '@lucide/svelte/icons/mic-vocal';

	let { src, alt = '' }: { src: string; alt?: string } = $props();

	let unavailable = $derived(!src);
</script>

<div class="artist-picture">
	{#if unavailable}
		<MicVocal size="35%" strokeWidth={1.25} aria-hidden="true" />
	{:else}
		<img {src} {alt} loading="lazy" onerror={() => (unavailable = true)} />
	{/if}
</div>

<style>
	.artist-picture {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		background: var(--sleeve-backdrop);
		color: var(--color-text-muted);
		overflow: hidden;
	}

	img {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		min-block-size: 0;
		object-fit: cover;
		object-position: var(--artist-picture-position);
	}
</style>
