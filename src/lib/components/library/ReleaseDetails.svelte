<script lang="ts">
	import { untrack } from 'svelte';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import { resolve } from '$app/paths';
	import { getReleaseState, type Review } from '#lib/api/library.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { Fact, FactList, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay, formatNumber } from '#lib/format.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import MyRelease from './MyRelease.svelte';
	import ReviewDates from './ReviewDates.svelte';
	import ReviewEntry from './ReviewEntry.svelte';
	import ReviewText from './ReviewText.svelte';

	type Props = {
		release: ReleaseSummary;
		review?: Review;
		onchange?: () => void;
	};

	let { release, review, onchange }: Props = $props();

	const mine = untrack(() => {
		const me = session.profile?.id;
		const own = me !== undefined && (!review?.user || review.user.id === me);
		return own ? new Resource(() => getReleaseState(release.id)) : undefined;
	});
</script>

{#snippet average()}
	{#if release.average_score !== undefined}
		<Fact term="Average score">{formatNumber(release.average_score)}</Fact>
	{/if}
{/snippet}

{#snippet more({ id }: Review)}
	<div><a href={resolve('/reviews/[id]', { id })}>Open review</a></div>
{/snippet}

<div role="group" aria-label="Details">
	<Stack>
		{#if mine}
			<Loaded resource={mine}>
				{#snippet children(state)}
					<FactList>
						{#if state.review}<Fact term="Your score">{state.review.score}</Fact>{/if}
						{@render average()}
						{#if state.listened_at}
							<Fact term="Listened">{formatLocalDay(state.listened_at)}</Fact>
						{/if}
						{#if state.review}
							<Fact term="Reviewed"><ReviewDates review={state.review} /></Fact>
						{/if}
					</FactList>
					{#if state.review?.text_markdown}
						<ReviewText markdown={state.review.text_markdown} />
						{@render more(state.review)}
					{:else if !state.review && !state.listened_at}
						<p>You have not listened to this yet.</p>
					{/if}
					<MyRelease
						releaseId={release.id}
						resource={mine}
						onreviewchange={async () => onchange?.()}
						onlistenedchange={onchange}
					/>
				{/snippet}
			</Loaded>
		{:else}
			{#if review}
				<ReviewEntry {review} full />
				{@render more(review)}
			{/if}
			<FactList>{@render average()}</FactList>
		{/if}
	</Stack>
</div>
