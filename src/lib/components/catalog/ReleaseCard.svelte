<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import type { Review } from '#lib/api/library.ts';
	import ReleaseActivity from '#lib/components/library/ReleaseActivity.svelte';
	import { smallCover } from '#lib/covers.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate } from '#lib/format.ts';
	import { myRelease, requestMyRelease } from '#lib/state/my-releases.svelte.ts';
	import { rememberRelease } from '#lib/state/known-releases.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import ArtistCredits from './ArtistCredits.svelte';
	import CardTags from './CardTags.svelte';
	import CoverTint from './CoverTint.svelte';
	import Scores from './Scores.svelte';
	import ReleaseCover from './ReleaseCover.svelte';

	type Props = {
		release: ReleaseSummary;
		ribbon?: string;
		review?: Review;
		theirScore?: number;
		scoreCount?: number;
		listened?: boolean;
		checkId?: string;
		showEdition?: boolean;
		onchange?: () => void;
		top?: Snippet;
		children?: Snippet;
	};

	let {
		release,
		ribbon,
		review,
		theirScore,
		scoreCount,
		listened = false,
		checkId,
		showEdition = false,
		onchange,
		top,
		children
	}: Props = $props();

	const type = $derived(typeLabel(release.type));
	const me = $derived(session.profile?.id);
	const mine = $derived(myRelease(me, release.id));
	const isMyReview = $derived(review?.user !== undefined && review.user.id === me);
	const reviewed = $derived(review !== undefined || mine?.review !== undefined);
	const yours = $derived(mine ? mine.review?.score : isMyReview ? review?.score : undefined);
	const theirs = $derived(isMyReview ? undefined : (review?.score ?? theirScore));

	$effect(() => rememberRelease(release));

	$effect(() => {
		const [user, id] = [me, release.id];
		if (user !== undefined) untrack(() => requestMyRelease(user, id));
	});

	function change() {
		if (me !== undefined) requestMyRelease(me, release.id);
		onchange?.();
	}

	const edition = $derived(release.edition_note || release.disambiguation);
</script>

<article class="release-card">
	<div class="panel">
		<CoverTint src={smallCover(release)} lazy />
	</div>
	{#if top}<div class="top">{@render top()}</div>{/if}
	<div class="cover"><ReleaseCover src={smallCover(release)} type={release.type} {ribbon} /></div>
	<div class="about">
		<div class="names">
			<a
				class="title"
				href={resolve('/releases/[id]', { id: release.id })}
				data-sveltekit-preload-data="hover"
			>
				{release.title}
			</a>
			<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
			{#if edition}<div class={['edition', { shown: showEdition }]}>{edition}</div>{/if}
		</div>
		{#if reviewed || listened || mine?.listened_at}
			<ReleaseActivity id={checkId} {release} {review} {reviewed} onchange={change} />
		{/if}
	</div>
	<div class="facts">
		<span>{formatDate(release.release_date, 'short')}</span>
		{#if type}<span class="type">{type}</span>{/if}
	</div>
	{#if release.tags?.length}<div class="tags"><CardTags tags={release.tags} /></div>{/if}
	{#if children}<div class="more">{@render children()}</div>{/if}
	{#if yours !== undefined || theirs !== undefined || release.average_score !== undefined}
		<div class="scores">
			<Scores {yours} {theirs} average={release.average_score} count={scoreCount} />
		</div>
	{/if}
</article>

<style>
	.release-card {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-row: 1 / -1;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		align-content: start;
		row-gap: 0;
		box-sizing: border-box;
		transition: translate var(--card-transition);
	}

	.panel {
		position: relative;
		z-index: -1;
		grid-area: 2 / 1 / 8 / 2;
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		box-shadow: var(--card-shadow);
		overflow: hidden;
		transition: box-shadow var(--card-transition);
	}

	.top ~ .cover,
	.release-card:has(> .top) .panel {
		border-start-start-radius: 0;
	}

	@media (hover: hover) {
		.release-card:hover {
			translate: 0 var(--card-lift);
		}
	}

	@media (hover: hover) {
		.release-card:hover .panel {
			box-shadow: var(--card-shadow-raised);
		}
	}

	.release-card :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.top {
		align-self: end;
		grid-row: 1;
		grid-column: 1;
	}

	.cover {
		margin: 1px 1px 0;
		border-radius: var(--card-radius) var(--card-radius) 0 0;
		overflow: hidden;
		grid-row: 2;
		grid-column: 1;
	}

	.about {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-small);
		grid-row: 3;
		grid-column: 1;
		padding: var(--card-padding) var(--card-padding) 0;
	}

	.names {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.title {
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.25;
	}

	.artists {
		padding-block-start: var(--card-names-gap);
	}

	.artists :global(a),
	.more :global(a) {
		color: inherit;
	}

	.title,
	.artists :global(a) {
		text-decoration: none;
	}

	@media (hover: hover) {
		.title:hover,
		.artists :global(a:hover) {
			text-decoration: underline;
		}
	}

	.facts {
		flex-wrap: wrap;
		grid-row: 4;
		grid-column: 1;
		padding: calc(var(--space-small) / 2) var(--card-padding) var(--card-padding);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-small);
	}

	.facts > span {
		white-space: nowrap;
	}

	.type {
		border: var(--type-border);
		border-radius: var(--card-radius);
		padding: 0 0.5em;
		font-size: var(--type-font-size);
	}

	.edition {
		padding-block-start: calc(var(--space-small) / 2);
	}

	.edition,
	.facts {
		color: var(--card-text-muted);
		font-size: var(--font-size-small);
	}

	.tags {
		grid-row: 5;
		grid-column: 1;
		margin-inline: 1px;
		background: var(--tag-strip-background);
	}

	.tags:last-child {
		margin-block-end: 1px;
		border-radius: 0 0 var(--card-radius) var(--card-radius);
	}

	.more {
		grid-row: 6;
		grid-column: 1;
		border-block-start: var(--card-border);
		padding: var(--card-padding);
		font-size: var(--font-size-small);
	}

	@media (pointer: coarse) {
		.title::after {
			position: absolute;
			inset: 0;
			content: '';
		}

		.artists :global(a) {
			padding-block-end: var(--card-artist-reach);
		}

		.artists :global(a),
		.release-card > :is(.top, .tags) {
			position: relative;
			z-index: 1;
		}

		.more :global(:is(a, button)),
		.about > :global(.check) {
			position: relative;
			z-index: 1;
		}

		.about > :global(.check)::after {
			position: absolute;
			inset: var(--card-check-reach);
			content: '';
		}
	}

	@media (max-width: 40rem) {
		.release-card > .top,
		.release-card > .tags,
		.edition:not(.shown) {
			display: none;
		}

		.top ~ .cover,
		.release-card:has(> .top) .panel {
			border-start-start-radius: var(--card-radius);
		}

		.about {
			display: block;
		}

		.title,
		.artists {
			display: -webkit-box;
			overflow: hidden;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: var(--card-title-lines);
			line-clamp: var(--card-title-lines);
		}

		.artists {
			-webkit-line-clamp: 1;
			line-clamp: 1;
		}

		.facts {
			block-size: 1lh;
			margin-block-end: var(--card-padding);
			padding-block-end: 0;
			box-sizing: content-box;
			gap: 0 calc(var(--space-small) / 2);
			overflow: hidden;
		}

		.about > :global(.check) {
			position: absolute;
			z-index: 1;
			inset: var(--card-check-offset) var(--card-check-offset) auto auto;
			box-shadow: var(--card-check-shadow);
		}

		.about > :global(.check:not(.reviewed)) {
			background: var(--card-place-background);
		}

		.release-card:has(:global(.ribbon)) .about > :global(.check) {
			inset-inline: var(--card-check-offset) auto;
		}

		.release-card :global(.place) {
			position: absolute;
			z-index: 1;
			inset: 0 auto auto 0;
			border: var(--card-border);
			border-radius: var(--card-radius) 0;
			padding: var(--card-place-padding);
			background: var(--card-place-background);
		}

		.more:has(> :global(.place:only-child)) {
			display: contents;
		}
	}

	.scores {
		grid-row: 7;
		grid-column: 1;
		margin: 0 1px 1px;
		border-radius: 0 0 var(--card-radius) var(--card-radius);
		overflow: hidden;
	}
</style>
