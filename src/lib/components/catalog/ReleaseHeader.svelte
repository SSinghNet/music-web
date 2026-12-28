<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import type { Release } from '#lib/api/catalog.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatDuration, formatNumber } from '#lib/format.ts';
	import { myRelease, requestMyRelease } from '#lib/state/my-releases.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import ArtistCredits from './ArtistCredits.svelte';
	import ReleaseCover from './ReleaseCover.svelte';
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
	const listened = $derived(Number(stats?.listen_count ?? 0) > 0);

	$effect(() => {
		const [user, id] = [me, release.id];
		if (user !== undefined) untrack(() => requestMyRelease(user, id));
	});
</script>

<header class="release-header">
	{#if release.cover_url}<img class="tint" src={release.cover_url} alt="" />{/if}
	<div class="main">
		<div class="cover">
			<ReleaseCover src={release.cover_url} type={release.type} alt="Cover of {release.title}" />
		</div>
		<div class="about">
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
			{#if children}<div class="more">{@render children()}</div>{/if}
		</div>
	</div>
	{#if release.tags.length > 0}
		<ul class="strip tags" aria-label="Tags">
			{#each release.tags as tag (tag.id)}<li><TagLink {tag} /></li>{/each}
		</ul>
	{/if}
	{#if stats && (stats.musicbrainz_rating !== undefined || listened)}
		<dl class="strip stats">
			{#if stats.musicbrainz_rating !== undefined}
				<div>
					<dt>MusicBrainz</dt>
					<dd>
						{formatNumber(stats.musicbrainz_rating)} of 5 from {formatNumber(
							stats.musicbrainz_votes
						)}
						{stats.musicbrainz_votes === 1 ? 'vote' : 'votes'}
					</dd>
				</div>
			{/if}
			{#if listened}
				<div>
					<dt>ListenBrainz</dt>
					<dd>
						{formatNumber(stats.listen_count)} listens by {formatNumber(stats.listener_count)} listeners
					</dd>
				</div>
			{/if}
		</dl>
	{/if}
</header>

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
		flex-direction: column;
		gap: var(--space-medium);
		box-sizing: border-box;
		min-inline-size: 0;
		padding: var(--release-header-padding);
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
		margin: auto 0 0;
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

	.strip {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--space-small) / 2) var(--space-medium);
		margin: 0;
		padding: var(--release-strip-padding) var(--release-header-padding);
		font-size: var(--release-strip-font-size);
		list-style: none;
	}

	.tags {
		background: var(--tag-strip-background);
		color: var(--card-text-muted);
	}

	.stats {
		background: var(--score-strip-background);
	}

	.stats > div {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.375em;
	}
</style>
