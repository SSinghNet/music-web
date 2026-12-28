<script lang="ts">
	type Props = {
		src: string;
		alt: string;
		size?: 'cover' | 'artist';
	};

	let { src, alt, size = 'cover' }: Props = $props();

	let unavailable = $derived(!src);
</script>

{#if unavailable}
	<span class={['image', size]}>No image</span>
{:else}
	<img class={['image', size]} {src} {alt} loading="lazy" onerror={() => (unavailable = true)} />
{/if}

<style>
	.image {
		display: block;
		box-sizing: border-box;
		inline-size: var(--image-size);
		aspect-ratio: 1;
		max-inline-size: 100%;
		border: var(--border-width) var(--border-style) var(--color-border);
		border-radius: var(--radius);
		color: var(--color-text-muted);
		object-fit: contain;
	}

	span.image {
		display: grid;
		place-content: center;
	}

	.cover {
		--image-size: var(--cover-size);
	}

	.artist {
		--image-size: var(--artist-image-size);
	}
</style>
