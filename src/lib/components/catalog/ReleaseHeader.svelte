<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import type { Release } from '#lib/api/catalog.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatDuration, formatNumber } from '#lib/format.ts';
	import { myRelease, requestMyRelease } from '#lib/state/my-releases.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import ArtistCredits from './ArtistCredits.svelte';
	import NewMusicMentions from './NewMusicMentions.svelte';
	import ReleaseCover from './ReleaseCover.svelte';
	import ReleaseTracks from './ReleaseTracks.svelte';
	import TagLink from './TagLink.svelte';

	let { release, children }: { release: Release; children?: Snippet } = $props();

	const me = $derived(session.profile?.id);
	const yours = $derived(myRelease(me, release.id)?.review?.score);
	const stats = $derived(release.stats);
	const average = $derived(stats?.average_score);
	const types = $derived(
		[typeLabel(release.type), ...release.secondary_types].filter(Boolean).join(', ')
	);
	const released = $derived(formatDate(release.release_date));
	const firstReleased = $derived(formatDate(release.first_release_date));
	const editions = $derived([release.edition_note, release.disambiguation].filter(Boolean));

	$effect(() => {
		const [user, id] = [me, release.id];
		if (user !== undefined) untrack(() => requestMyRelease(user, id));
	});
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
					</div>
					{#if children}<div class="more">{@render children()}</div>{/if}
				</div>
				{#if yours !== undefined || average !== undefined}
					<dl class="scores">
						{#if yours !== undefined}
							<div>
								<dt>You</dt>
								<dd><span class="score">{formatNumber(yours)}</span></dd>
							</div>
						{/if}
						{#if stats && average !== undefined}
							<div>
								<dt>Average</dt>
								<dd>
									<span class="score">{formatNumber(average)}</span>
									from {formatNumber(stats.review_count)}
									{stats.review_count === 1 ? 'review' : 'reviews'}
								</dd>
							</div>
						{/if}
					</dl>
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

	.release-header :global(a:hover),
	.more :global(a) {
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
		gap: var(--space-medium) var(--space-large);
		box-sizing: border-box;
		min-inline-size: 0;
		padding: var(--release-header-padding);
	}

	.summary {
		display: grid;
		flex: 1 1 var(--release-summary-min-width);
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-medium);
		min-inline-size: 0;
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
	.facts,
	dt,
	.scores dd {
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

	.scores {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-small) var(--space-large);
		margin: 0;
		font-size: var(--font-size-small);
	}

	dd {
		margin: 0;
	}

	.score {
		color: var(--color-text);
		font-size: var(--release-score-size);
		font-weight: var(--font-weight-strong);
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space-small) / 2) var(--space-medium);
		margin: 0;
		padding: var(--release-tags-padding) var(--release-header-padding);
		font-size: var(--release-tags-font-size);
		list-style: none;
		background: var(--tag-strip-background);
		color: var(--card-text-muted);
	}
</style>
