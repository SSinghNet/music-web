<script lang="ts">
	let { src, lazy = false }: { src: string; lazy?: boolean } = $props();
</script>

{#if src}<img class="tint" {src} alt="" loading={lazy ? 'lazy' : undefined} />{/if}

<style>
	.tint {
		position: absolute;
		inset: 0;
		z-index: -1;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		filter: var(--card-tint-filter);
		opacity: var(--card-tint-strength);
		scale: 1.5;
	}
</style>
