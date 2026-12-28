<script lang="ts">
	let { covers }: { covers: string[] } = $props();

	const shown = $derived(covers.slice(0, 4));
</script>

<div class={['list-covers', `of-${shown.length}`]}>
	{#each shown as src, index (index)}
		<img {src} alt="" loading="lazy" />
	{:else}
		<span>No image</span>
	{/each}
</div>

<style>
	.list-covers {
		display: grid;
		grid-auto-rows: minmax(0, 1fr);
		aspect-ratio: 1;
		background: var(--sleeve-backdrop);
		overflow: hidden;
	}

	.of-2,
	.of-3,
	.of-4 {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.of-3 > :first-child {
		grid-row: span 2;
	}

	img {
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	span {
		place-self: center;
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}
</style>
