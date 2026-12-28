<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminReleaseLink from '#lib/components/admin/AdminReleaseLink.svelte';
	import RemoveReview from '#lib/components/admin/RemoveReview.svelte';
	import {
		LinkList,
		ReleaseCard,
		ReleaseHeader,
		Scores,
		SourcedText
	} from '#lib/components/catalog/index.ts';
	import { MyRelease, ReleaseLists, ReviewEntry } from '#lib/components/library/index.ts';
	import { Loaded, PagedCollection, SignedIn } from '#lib/components/shared/index.ts';
	import {
		Breadcrumbs,
		Button,
		Collection,
		Columns,
		Message,
		Section,
		Stack
	} from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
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
		{const links = $derived(release.links.filter(({ type }) => type !== 'review'))}
		<Breadcrumbs
			trail={[{ name: 'Releases', href: resolve('/releases') }, { name: release.title }]}
		/>
		<Stack as="article">
			<ReleaseHeader {release}>
				<AdminReleaseLink releaseId={release.id} />
				{#snippet activity()}
					<SignedIn purpose="review this">
						{#snippet children()}
							{#key `${release.id} ${removals}`}
								<MyRelease releaseId={release.id} onreviewchange={showReviewChange} />
							{/key}
						{/snippet}
					</SignedIn>
				{/snippet}
			</ReleaseHeader>
			{#if data.release.error}
				<Message kind="error">{data.release.error.message}</Message>
				<div><Button onclick={data.release.load}>Try again</Button></div>
			{/if}
			<Columns>
				{#snippet side()}
					{#if session.profile}{#key release.id}<ReleaseLists releaseId={release.id} />{/key}{/if}
					{#if links.length > 0}
						<Section title="Links"><LinkList {links} /></Section>
					{/if}
				{/snippet}
				<Section title="Reviews">
					{#snippet aside()}<Scores average={release.stats?.average_score} plain />{/snippet}
					<PagedCollection pager={data.reviews} label="Reviews" counted={false} rows>
						{#snippet item(review)}
							<ReviewEntry {review}>
								<RemoveReview reviewId={review.id} onremoved={showReviewRemoval} />
							</ReviewEntry>
						{/snippet}
						{#snippet empty()}<p>No reviews yet.</p>{/snippet}
					</PagedCollection>
				</Section>
				{#if release.description?.text}
					<Section title="About">
						<SourcedText content={release.description} />
					</Section>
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
		</Stack>
	{/snippet}
</Loaded>
