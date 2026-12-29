<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { Review } from '#lib/api/library.ts';
	import RemoveReview from '#lib/components/admin/RemoveReview.svelte';
	import { EditReview, ReviewEntry, ReviewHeader } from '#lib/components/library/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { BlankHeader, Breadcrumbs, Message, ReadingPage } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let message = $state('');

	const trail = ({ release, user }: Review) => [
		{ name: 'Releases', href: resolve('/releases') },
		...(release
			? [{ name: release.title, href: resolve('/releases/[id]', { id: release.id }) }]
			: []),
		{ name: user ? `Review by ${user.display_name || user.username}` : 'Review' }
	];

	const leave = ({ release }: Review) =>
		goto(release ? resolve('/releases/[id]', { id: release.id }) : resolve('/releases'), {
			replaceState: true
		});
</script>

<ReadingPage>
	<Loaded resource={data.review} title="Review">
		{#snippet waiting()}
			<Breadcrumbs trail={[{ name: 'Releases', href: resolve('/releases') }, { name: '' }]} />
			<BlankHeader kind="review" />
		{/snippet}
		{#snippet children(review)}
			{const release = $derived(review.release)}
			{const own = $derived(session.profile && session.profile.id === review.user?.id)}
			<Breadcrumbs trail={trail(review)} />
			{#if release}<ReviewHeader {release} />{:else}<PageTitle title="Review" />{/if}
			<ReviewEntry {review} full>
				{#if own && release}
					<EditReview
						releaseId={release.id}
						{review}
						bind:message
						onchange={async (changed) => {
							if (changed) await data.review.load();
							else await leave(review);
						}}
					/>
				{:else}
					<RemoveReview reviewId={review.id} onremoved={() => leave(review)} />
				{/if}
			</ReviewEntry>
			<Message>{message}</Message>
			{#if data.review.error}<Message kind="error">{data.review.error.message}</Message>{/if}
		{/snippet}
	</Loaded>
</ReadingPage>
