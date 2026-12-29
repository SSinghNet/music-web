<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import AdminReleaseLink from '#lib/components/admin/AdminReleaseLink.svelte';
	import RemoveReview from '#lib/components/admin/RemoveReview.svelte';
	import {
		BlankRelease,
		LinkList,
		ReleaseCard,
		ReleaseHeader,
		Scores,
		SourcedText
	} from '#lib/components/catalog/index.ts';
	import { MyRelease, ReleaseLists, ReviewEntry } from '#lib/components/library/index.ts';
	import { Loaded, PagedCollection, SignedIn } from '#lib/components/shared/index.ts';
	import {
		BlankButtons,
		BlankText,
		Breadcrumbs,
		Button,
		Collection,
		Columns,
		Message,
		Section,
		Stack
	} from '#lib/components/ui/index.ts';
	import {
		getReleaseState,
		listMyLists,
		type MyList,
		type ReleaseState
	} from '#lib/api/library.ts';
	import { isKept } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();

	let marks = $state.raw<Resource<ReleaseState>>();
	let lists = $state.raw<Resource<MyList[]>>();
	let refreshed: Promise<unknown> = Promise.resolve();

	$effect.pre(() => {
		const { release, reviews } = data;
		untrack(() => {
			const outdated = !isKept(release);
			if (outdated || release.error) void release.load();
			if (outdated || reviews.error) void reviews.reload();
		});
	});

	$effect.pre(() => {
		const [id, user] = [params.id, session.user];
		marks = user ? untrack(() => new Resource(() => getReleaseState(id))) : undefined;
		lists = user ? untrack(() => new Resource(() => listMyLists(id))) : undefined;
	});

	async function showReviewChange() {
		refreshed = refreshed.then(() => Promise.all([data.release.load(), data.reviews.reload()]));
		await refreshed;
	}

	async function showReviewRemoval() {
		marks = new Resource(() => getReleaseState(params.id));
		await showReviewChange();
	}
</script>

<Loaded resource={data.release} meanwhile={data.known} title="Release">
	{#snippet waiting()}
		<Breadcrumbs trail={[{ name: 'Releases', href: resolve('/releases') }, { name: '' }]} />
		<div class="mentions"><BlankText /></div>
		<BlankRelease />
	{/snippet}
	{#snippet children(release)}
		{const links = $derived(release.links.filter(({ type }) => type !== 'review'))}
		<Breadcrumbs
			trail={[{ name: 'Releases', href: resolve('/releases') }, { name: release.title }]}
		/>
		<Stack as="article">
			<ReleaseHeader {release} partial={!data.release.value}>
				<AdminReleaseLink releaseId={release.id} />
				{#snippet activity()}
					<SignedIn purpose="review this">
						{#snippet waiting()}<BlankButtons count={3} />{/snippet}
						{#snippet children()}
							{#key marks}
								<MyRelease
									releaseId={release.id}
									resource={marks}
									onreviewchange={showReviewChange}
								/>
							{/key}
						{/snippet}
					</SignedIn>
				{/snippet}
			</ReleaseHeader>
			{#if data.release.error}
				<Message kind="error">{data.release.error.message}</Message>
				<div><Button onclick={data.release.load}>Try again</Button></div>
			{/if}
			{#if data.release.value}
				<Columns>
					{#snippet side()}
						{#if session.profile}{#key lists}<ReleaseLists
									releaseId={release.id}
									resource={lists}
								/>{/key}{/if}
						{#if links.length > 0}
							<Section title="Links"><LinkList {links} /></Section>
						{/if}
					{/snippet}
					<Section title="Reviews">
						{#snippet aside()}<Scores average={release.stats?.average_score} plain />{/snippet}
						<PagedCollection
							pager={data.reviews}
							label="Reviews"
							range={false}
							rows
							blank="review"
							blanks={1}
						>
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
			{/if}
			{#if release.other_editions.length > 0}
				<Section title="Other editions">
					<Collection
						items={release.other_editions}
						key={(edition) => edition.id}
						label="Other editions"
					>
						{#snippet item(edition)}<ReleaseCard release={edition} showEdition />{/snippet}
					</Collection>
				</Section>
			{/if}
		</Stack>
	{/snippet}
</Loaded>

<style>
	.mentions {
		padding-block: calc(var(--mention-padding) + var(--mention-link-padding));
		font-size: var(--found-font-size);
	}
</style>
