<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Release } from '#lib/api/catalog.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatDuration } from '#lib/format.ts';
	import ArtistCredits from './ArtistCredits.svelte';
	import NewMusicMentions from './NewMusicMentions.svelte';
	import ReleaseCover from './ReleaseCover.svelte';
	import ReleaseTracks from './ReleaseTracks.svelte';
	import TagLink from './TagLink.svelte';

	type Props = { release: Release; activity?: Snippet; children?: Snippet };

	let { release, activity, children }: Props = $props();

	const types = $derived(
		[typeLabel(release.type), ...release.secondary_types].filter(Boolean).join(', ')
	);
	const released = $derived(formatDate(release.release_date));
	const firstReleased = $derived(formatDate(release.first_release_date));
	const editions = $derived([release.edition_note, release.disambiguation].filter(Boolean));
</script>

<div>
	{#if release.new_music.length > 0}<NewMusicMentions mentions={release.new_music} />{/if}
	<header class={['release-header', { tabbed: release.new_music.length > 0 }]}>
		{#if release.cover_url}<img class="tint" src={release.cover_url} alt="" />{/if}
		<div class="main">
			<div class="cover">
				<ReleaseCover src={release.cover_url} type={release.type} alt="Cover of {release.title}" />
			</div>
			<div class="about">
				<div class="summary">
					<div class="names">
						<PageTitle title={release.title} />
						<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
						{#each editions as edition (edition)}<div class="muted">{edition}</div>{/each}
					</div>
					<div class="facts">
						{#if types}<span class="type">{types}</span>{/if}
						{#if released}<span>{released}</span>{/if}
						{#if firstReleased && firstReleased !== released}
							<span>First released {firstReleased}</span>
						{/if}
						{#if release.duration}<span>{formatDuration(release.duration)}</span>{/if}
						{#if children}<div class="more">{@render children()}</div>{/if}
					</div>
				</div>
				{#if activity}
					<div class="activity" role="group" aria-label="Your activity">{@render activity()}</div>
				{/if}
				{#if release.media.some(({ tracks }) => tracks.length > 0)}
					<div class="tracks">
						<ReleaseTracks media={release.media} releaseCredits={release.artist_credits} />
					</div>
				{/if}
			</div>
		</div>
		{#if release.tags.length > 0}
			<ul class="tags" aria-label="Tags">
				{#each release.tags as tag (tag.id)}<li><TagLink {tag} /></li>{/each}
			</ul>
		{/if}
	</header>
</div>

<style>
	.release-header {
		position: relative;
		isolation: isolate;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
	}

	.tabbed {
		border-start-start-radius: 0;
	}

	.release-header :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.release-header :global(a) {
		color: inherit;
		text-decoration: none;
	}

	.more {
		margin-block: calc(-1 * var(--space-small));
	}

	.release-header :global(a:hover) {
		text-decoration: underline;
	}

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

	.main {
		display: flex;
		flex-wrap: wrap;
	}

	.cover {
		flex: 1 1 var(--release-cover-size);
	}

	.about {
		display: flex;
		flex: 999 1 var(--release-about-min-width);
		flex-wrap: wrap;
		align-content: start;
		align-items: start;
		gap: var(--space-medium);
		box-sizing: border-box;
		min-inline-size: 0;
		padding: var(--panel-padding);
	}

	.summary {
		display: grid;
		flex: 1 1 var(--release-summary-min-width);
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-medium);
		min-inline-size: 0;
	}

	.activity {
		flex: none;
		max-inline-size: 100%;
	}

	.activity :global(p) {
		margin: 0;
	}

	.activity :global(p a) {
		text-decoration: underline;
	}

	.tracks {
		flex: 1 1 100%;
		min-inline-size: 0;
	}

	.names :global(h1) {
		margin: 0;
		font-size: var(--release-title-size);
		line-height: 1.15;
	}

	.artists {
		padding-block-start: calc(var(--space-small) / 2);
		font-size: var(--release-artist-size);
	}

	.muted,
	.facts {
		color: var(--card-text-muted);
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-small) var(--space-medium);
	}

	.type {
		border: var(--type-border);
		border-radius: var(--card-radius);
		padding: 0 0.5em;
		font-size: var(--font-size-small);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space-small) / 2) var(--space-medium);
		margin: 0;
		padding: var(--release-tags-padding) var(--panel-padding);
		font-size: var(--release-tags-font-size);
		list-style: none;
		background: var(--tag-strip-background);
		color: var(--card-text-muted);
	}
</style>
