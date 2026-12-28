<script lang="ts">
	import { tick, untrack } from 'svelte';
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import { getReleaseState, type Review } from '#lib/api/library.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { Button, Fact, FactList, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay, formatNumber } from '#lib/format.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import MyRelease from './MyRelease.svelte';
	import ReviewCard from './ReviewCard.svelte';
	import ReviewDates from './ReviewDates.svelte';
	import ReviewText from './ReviewText.svelte';

	type Props = {
		release: ReleaseSummary;
		review?: Review;
		chartScore?: number;
		onchange?: () => void;
	};

	let { release, review, chartScore, onchange }: Props = $props();

	const mine = untrack(() => {
		const me = session.profile?.id;
		const own = me !== undefined && (!review?.user || review.user.id === me);
		return own ? new Resource(() => getReleaseState(release.id)) : undefined;
	});

	let editing = $state(false);
	let region = $state<HTMLElement>();

	async function show(form: boolean) {
		if (!form) await mine?.load();
		editing = form;
		await tick();
		region?.focus();
	}
</script>

{#snippet scores()}
	{#if chartScore !== undefined}<Fact term="Score in this chart">{chartScore}</Fact>{/if}
	{#if release.average_score !== undefined}
		<Fact term="Average score">{formatNumber(release.average_score)}</Fact>
	{/if}
{/snippet}

<div bind:this={region} tabindex="-1" role="group" aria-label="Details">
	<Stack>
		{#if mine}
			<Loaded resource={mine}>
				{#snippet children(state)}
					{#if editing}
						<MyRelease
							releaseId={release.id}
							lists={false}
							onreviewchange={async () => onchange?.()}
							onlistenedchange={onchange}
						/>
						<div><Button onclick={() => show(false)}>Done</Button></div>
					{:else}
						<FactList>
							{#if state.review}<Fact term="Your score">{state.review.score}</Fact>{/if}
							{@render scores()}
							{#if state.listened_at}
								<Fact term="Listened">{formatLocalDay(state.listened_at)}</Fact>
							{/if}
							{#if state.review}
								<Fact term="Reviewed"><ReviewDates review={state.review} /></Fact>
							{/if}
						</FactList>
						{#if state.review?.text_markdown}
							<ReviewText markdown={state.review.text_markdown} />
						{:else if !state.review && !state.listened_at}
							<p>You have not listened to this yet.</p>
						{/if}
						<div><Button onclick={() => show(true)}>Edit</Button></div>
					{/if}
				{/snippet}
			</Loaded>
		{:else}
			{#if review}<ReviewCard {review} />{/if}
			<FactList>{@render scores()}</FactList>
		{/if}
	</Stack>
</div>
