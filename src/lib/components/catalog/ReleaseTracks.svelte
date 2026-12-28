<script lang="ts">
	import type { ArtistCredit, Medium } from '#lib/api/catalog.ts';
	import { Button } from '#lib/components/ui/index.ts';
	import { formatDuration } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';

	type Props = { media: Medium[]; releaseCredits?: ArtistCredit[] };

	let { media, releaseCredits = [] }: Props = $props();

	const shownWhenNarrow = 6;
	const shownWhenWide = 18;

	let open = $state(false);

	const total = $derived(media.reduce((sum, { tracks }) => sum + tracks.length, 0));
	const discs = $derived(
		media.map((medium, index) => ({
			...medium,
			name: [`${medium.format || 'Disc'} ${medium.position}`, medium.title]
				.filter(Boolean)
				.join(': '),
			before: media.slice(0, index).reduce((sum, { tracks }) => sum + tracks.length, 0)
		}))
	);

	const written = (credits: ArtistCredit[]) =>
		credits.map(({ artist_id, name, join_phrase }) => artist_id + name + join_phrase).join('\n');
	const usual = $derived(written(releaseCredits));
</script>

<section class={['tracks', { open }]} aria-label="Tracks">
	{#each discs as disc (disc.position)}
		<div class={{ extra: disc.before >= shownWhenNarrow, far: disc.before >= shownWhenWide }}>
			{#if media.length > 1}<div class="disc">{disc.name}</div>{/if}
			<ol role="list" aria-label={media.length > 1 ? disc.name : undefined}>
				{#each disc.tracks as track, index (track.position)}
					<li
						class={{
							extra: disc.before + index >= shownWhenNarrow,
							far: disc.before + index >= shownWhenWide
						}}
					>
						<span class="number">{track.number || track.position}</span>
						<div class="title">
							{track.title}
							{#if written(track.artist_credits) !== usual}
								<div class="artists"><ArtistCredits credits={track.artist_credits} /></div>
							{/if}
						</div>
						<span class="length">{formatDuration(track.duration)}</span>
					</li>
				{/each}
			</ol>
		</div>
	{/each}
	{#if total > shownWhenNarrow}
		<div class={['toggle', { always: total > shownWhenWide }]}>
			<Button aria-expanded={open} onclick={() => (open = !open)}>
				{open ? 'Show fewer tracks' : `Show all ${total} tracks`}
			</Button>
		</div>
	{/if}
</section>

<style>
	.tracks {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-medium);
		container-type: inline-size;
		font-size: var(--font-size-small);
	}

	.disc {
		padding-block-end: calc(var(--space-small) / 2);
		font-weight: var(--font-weight-strong);
	}

	ol {
		columns: var(--track-columns);
		column-gap: var(--space-large);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: baseline;
		gap: var(--space-small);
		break-inside: avoid;
		border-block-end: var(--row-border);
		padding-block: var(--row-padding);
	}

	.number,
	.length,
	.artists {
		color: var(--card-text-muted);
	}

	.number {
		flex: none;
		min-inline-size: 2ch;
		text-align: end;
	}

	.number,
	.length {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.title {
		flex: 1;
		min-inline-size: 0;
	}

	.tracks:not(.open) .far,
	.toggle:not(.always) {
		display: none;
	}

	@container (max-width: 30rem) {
		.tracks:not(.open) .extra {
			display: none;
		}

		.toggle:not(.always) {
			display: block;
		}
	}
</style>
