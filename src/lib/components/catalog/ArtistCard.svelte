<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import { resolve } from '$app/paths';
	import type { ArtistSummary } from '#lib/api/catalog.ts';
	import ArtistPicture from './ArtistPicture.svelte';
	import CoverTint from './CoverTint.svelte';
	import { photoCredit } from './photo-credit.ts';

	let { artist }: { artist: ArtistSummary } = $props();

	const href = $derived(resolve('/artists/[id]', { id: artist.id }));
	const credit = $derived(photoCredit(artist.image_credit));
</script>

<article class="artist-card">
	<CoverTint src={artist.image_url} lazy />
	{#if artist.image_url}
		<Tooltip.Root ignoreNonKeyboardFocus>
			<Tooltip.Trigger>
				{#snippet child({ props })}
					<a
						{...props}
						type={undefined}
						class="photo"
						{href}
						aria-label="Photo of {artist.name}: {credit}"
					>
						<ArtistPicture src={artist.image_url} />
					</a>
				{/snippet}
			</Tooltip.Trigger>
			<Tooltip.Portal>
				<Tooltip.Content class="tooltip" sideOffset={6} collisionPadding={8}>
					Photo: {credit}
				</Tooltip.Content>
			</Tooltip.Portal>
		</Tooltip.Root>
	{:else}
		<ArtistPicture src="" />
	{/if}
	<div class="about">
		<a class="name" {href}>{artist.name}</a>
		{#if artist.disambiguation}<div class="note">{artist.disambiguation}</div>{/if}
	</div>
</article>

<style>
	.artist-card {
		position: relative;
		isolation: isolate;
		box-sizing: border-box;
		block-size: 100%;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
		transition:
			translate var(--card-transition),
			box-shadow var(--card-transition);
	}

	@media (hover: hover) {
		.artist-card:hover {
			translate: 0 var(--card-lift);
			box-shadow: var(--card-shadow-raised);
		}
	}

	.artist-card :focus-visible {
		outline-color: var(--color-text);
	}

	.photo {
		display: block;
	}

	.photo:focus-visible {
		outline-offset: -2px;
	}

	.about {
		padding: var(--card-padding);
		overflow-wrap: anywhere;
	}

	.name {
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
		text-decoration: none;
	}

	@media (hover: hover) {
		.name:hover {
			text-decoration: underline;
		}
	}

	.note {
		padding-block-start: calc(var(--space-small) / 2);
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}
</style>
