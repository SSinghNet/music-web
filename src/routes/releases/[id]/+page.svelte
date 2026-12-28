<script lang="ts">
	import AdminReleaseLink from '#lib/components/admin/AdminReleaseLink.svelte';
	import RemoveReview from '#lib/components/admin/RemoveReview.svelte';
	import {
		LinkList,
		NewMusicMentions,
		ReleaseCard,
		ReleaseHeader,
		SourcedText,
		TrackList
	} from '#lib/components/catalog/index.ts';
	import { MyRelease, ReviewEntry } from '#lib/components/library/index.ts';
	import { Loaded, PagedCollection, SignedIn } from '#lib/components/shared/index.ts';
	import {
		Button,
		Collection,
		Columns,
		Message,
		Section,
		Stack
	} from '#lib/components/ui/index.ts';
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
		<Stack as="article">
			<ReleaseHeader {release}><AdminReleaseLink releaseId={release.id} /></ReleaseHeader>
			{#if data.release.error}
				<Message kind="error">{data.release.error.message}</Message>
				<div><Button onclick={data.release.load}>Try again</Button></div>
			{/if}
			<Columns>
				<Stack>
					{#if release.new_music.length > 0}
						<Section title="New music" panel>
							<NewMusicMentions mentions={release.new_music} />
						</Section>
					{/if}
					<Section title="Reviews" panel>
						<PagedCollection pager={data.reviews} label="Reviews" counted={false} rows>
							{#snippet item(review)}
								<ReviewEntry {review}>
									<RemoveReview reviewId={review.id} onremoved={showReviewRemoval} />
								</ReviewEntry>
							{/snippet}
							{#snippet empty()}<p>No reviews yet.</p>{/snippet}
						</PagedCollection>
					</Section>
					<Section title="Your activity" panel>
						<SignedIn>
							{#snippet children()}
								{#key `${release.id} ${removals}`}
									<MyRelease releaseId={release.id} onreviewchange={showReviewChange} />
								{/key}
							{/snippet}
						</SignedIn>
					</Section>
				</Stack>
				{#if release.media.length > 0 || release.description?.text}
					<Stack>
						{#if release.media.length > 0}
							<Section title="Tracks" panel>
								<Stack>
									{#each release.media as medium (medium.position)}
										<TrackList
											{medium}
											named={release.media.length > 1}
											releaseCredits={release.artist_credits}
										/>
									{/each}
								</Stack>
							</Section>
						{/if}
						{#if release.description?.text}
							<Section title="About" panel><SourcedText content={release.description} /></Section>
						{/if}
					</Stack>
				{/if}
			</Columns>
			{#if release.other_editions.length > 0}
				<Section title="Other editions">
					<Collection
						items={release.other_editions}
						key={(edition) => edition.id}
						label="Other editions"
					>
						{#snippet item(edition)}<ReleaseCard release={edition} />{/snippet}
					</Collection>
				</Section>
			{/if}
			{#if release.links.length > 0}
				<Section title="Links" panel><LinkList links={release.links} /></Section>
			{/if}
		</Stack>
	{/snippet}
</Loaded>
