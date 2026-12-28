<script lang="ts">
	import AdminReleaseLink from '#lib/components/admin/AdminReleaseLink.svelte';
	import RemoveReview from '#lib/components/admin/RemoveReview.svelte';
	import {
		ArtistCredits,
		LinkList,
		ReleaseCard,
		SourcedText,
		TagLink,
		TrackList
	} from '#lib/components/catalog/index.ts';
	import { MyRelease, ReviewCard } from '#lib/components/library/index.ts';
	import { Loaded, PagedCollection, PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import {
		Button,
		Cluster,
		Collection,
		Fact,
		FactList,
		Heading,
		Image,
		Message,
		Stack
	} from '#lib/components/ui/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatDuration, formatNumber } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let removals = $state(0);
	let refreshed: Promise<unknown> = Promise.resolve();

	async function showReviewChange() {
		refreshed = refreshed.then(() => Promise.all([data.release.load(), data.reviews.reload()]));
		await refreshed;
	}

	async function showReviewRemoval() {
		removals++;
		await showReviewChange();
	}
</script>

<Loaded resource={data.release} title="Release">
	{#snippet children(release)}
		{const released = $derived(formatDate(release.release_date))}
		{const firstReleased = $derived(formatDate(release.first_release_date))}
		{const stats = $derived(release.stats)}
		<Stack as="article">
			<PageTitle title={release.title} />
			<AdminReleaseLink releaseId={release.id} />
			<p><ArtistCredits credits={release.artist_credits} /></p>
			<Image src={release.cover_url} alt="Cover of {release.title}" size="cover" />
			<FactList>
				<Fact term="Type">{[typeLabel(release.type), ...release.secondary_types].join(', ')}</Fact>
				{#if released}<Fact term="Released">{released}</Fact>{/if}
				{#if firstReleased && firstReleased !== released}
					<Fact term="First released">{firstReleased}</Fact>
				{/if}
				{#if release.edition_note}<Fact term="Edition">{release.edition_note}</Fact>{/if}
				{#if release.disambiguation}<Fact term="Note">{release.disambiguation}</Fact>{/if}
				{#if release.duration}<Fact term="Length">{formatDuration(release.duration)}</Fact>{/if}
				{#if stats?.average_score !== undefined}
					<Fact term="Average score">
						{formatNumber(stats.average_score)} from {formatNumber(stats.review_count)}
						{stats.review_count === 1 ? 'review' : 'reviews'}
					</Fact>
				{/if}
				{#if stats?.musicbrainz_rating !== undefined}
					<Fact term="MusicBrainz rating">
						{formatNumber(stats.musicbrainz_rating)} of 5 from {formatNumber(
							stats.musicbrainz_votes
						)} votes
					</Fact>
				{/if}
				{#if stats && Number(stats.listen_count) > 0}
					<Fact term="ListenBrainz listens">
						{formatNumber(stats.listen_count)} by {formatNumber(stats.listener_count)} listeners
					</Fact>
				{/if}
			</FactList>
			{#if data.release.error}
				<Message kind="error">{data.release.error.message}</Message>
				<div><Button onclick={data.release.load}>Try again</Button></div>
			{/if}
			{#if release.tags.length > 0}
				<section>
					<Heading level={2}>Tags</Heading>
					<Cluster>
						{#each release.tags as tag (tag.id)}<TagLink {tag} />{/each}
					</Cluster>
				</section>
			{/if}
			{#if release.description?.text}
				<section>
					<Heading level={2}>About</Heading>
					<SourcedText content={release.description} />
				</section>
			{/if}
			{#if release.media.length > 0}
				<section>
					<Heading level={2}>Tracks</Heading>
					<Stack>
						{#each release.media as medium (medium.position)}
							<TrackList {medium} named={release.media.length > 1} />
						{/each}
					</Stack>
				</section>
			{/if}
			<section>
				<Heading level={2}>Your activity</Heading>
				<SignedIn>
					{#snippet children()}
						{#key `${release.id} ${removals}`}
							<MyRelease releaseId={release.id} onreviewchange={showReviewChange} />
						{/key}
					{/snippet}
				</SignedIn>
			</section>
			<section>
				<Heading level={2}>Reviews</Heading>
				<PagedCollection pager={data.reviews} label="Reviews">
					{#snippet item(review)}
						<ReviewCard {review} />
						<RemoveReview reviewId={review.id} onremoved={showReviewRemoval} />
					{/snippet}
				</PagedCollection>
			</section>
			{#if release.other_editions.length > 0}
				<section>
					<Heading level={2}>Other editions</Heading>
					<Collection
						items={release.other_editions}
						key={(edition) => edition.id}
						label="Other editions"
					>
						{#snippet item(edition)}<ReleaseCard release={edition} />{/snippet}
					</Collection>
				</section>
			{/if}
			{#if release.links.length > 0}
				<section>
					<Heading level={2}>Links</Heading>
					<LinkList links={release.links} />
				</section>
			{/if}
		</Stack>
	{/snippet}
</Loaded>
