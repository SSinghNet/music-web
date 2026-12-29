<script lang="ts">
	type Props = {
		src: string;
		small?: string;
		alt: string;
		size?: 'cover' | 'artist';
	};

	let { src, small, alt, size = 'cover' }: Props = $props();

	const largestSmallCover = 640;
	const largestCover = 1200;
	const largeCoverSizes = '(min-width: 50rem) 28rem, 100vw';

	let unavailable = $derived(!src);
	const both = $derived(small && small !== src);
</script>

{#if unavailable}
	<span class={['image', size]}>No image</span>
{:else}
	<img
		class={['image', size]}
		{src}
		srcset={both ? `${small} ${largestSmallCover}w, ${src} ${largestCover}w` : undefined}
		sizes={both ? largeCoverSizes : undefined}
		style:background-image={both ? `url(${JSON.stringify(small)})` : undefined}
		{alt}
		loading="lazy"
		onerror={() => (unavailable = true)}
	/>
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
		background: center / contain no-repeat;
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
