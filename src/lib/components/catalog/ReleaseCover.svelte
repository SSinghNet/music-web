<script lang="ts">
	import type { ReleaseType } from '#lib/api/catalog.ts';
	import { Image } from '#lib/components/ui/index.ts';

	type Props = {
		src: string;
		type: ReleaseType;
		small?: string;
		ribbon?: string;
		alt?: string;
	};

	let { src, type, small, ribbon, alt = '' }: Props = $props();

	const shapes: Partial<Record<ReleaseType, string>> = {
		RELEASE_TYPE_EP: 'ep',
		RELEASE_TYPE_SINGLE: 'single',
		RELEASE_TYPE_TRACK: 'track'
	};

	const shape = $derived(shapes[type]);
</script>

<div class={['release-cover', shape]}>
	{#if shape === 'track' && src}
		<img class="backdrop" src={small || src} alt="" loading="lazy" />
	{:else if shape === 'ep' || shape === 'single'}
		<span class="record"></span>
	{/if}
	<div class="sleeve"><Image {src} {small} {alt} size="cover" /></div>
	{#if ribbon}<strong class="ribbon">{ribbon}</strong>{/if}
</div>

<style>
	.release-cover {
		--cover-size: 100%;
		position: relative;
		display: flex;
		align-items: center;
		aspect-ratio: 1;
		overflow: hidden;
	}

	.sleeve {
		position: relative;
		inline-size: 100%;
	}

	.ep,
	.single,
	.track {
		background: var(--sleeve-backdrop);
	}

	.ep .sleeve,
	.single .sleeve,
	.track .sleeve {
		background: var(--card-background);
		box-shadow: var(--sleeve-shadow);
	}

	.ep .sleeve {
		inline-size: 80%;
		margin-inline-start: 5%;
	}

	.single .sleeve {
		inline-size: 64%;
		margin-inline-start: 6%;
	}

	.track .sleeve {
		inline-size: 64%;
		margin-inline: auto;
	}

	.record {
		position: absolute;
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--record);
	}

	.ep .record {
		inline-size: 76%;
		inset-inline-end: 4%;
	}

	.single .record {
		inline-size: 61%;
		inset-inline-end: 6%;
	}

	.backdrop {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		filter: blur(1.25rem);
		scale: 1.25;
	}

	.ribbon {
		position: absolute;
		inset: var(--ribbon-offset) var(--ribbon-offset) auto auto;
		inline-size: calc(4 * var(--ribbon-offset));
		padding-block: 0.25em;
		translate: 50% -50%;
		rotate: 45deg;
		background: var(--badge-background);
		box-shadow: var(--sleeve-shadow);
		color: var(--badge-text);
		font-size: var(--font-size-ribbon);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
		text-align: center;
		white-space: nowrap;
	}
</style>
