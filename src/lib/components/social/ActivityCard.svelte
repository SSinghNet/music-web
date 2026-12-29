<script lang="ts">
	import type { UserSummary } from '#lib/api/library.ts';
	import type { Activity } from '#lib/api/social.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ListCard, UserLink } from '#lib/components/library/index.ts';
	import { formatLocalDay } from '#lib/format.ts';

	let { activity }: { activity: Activity } = $props();
</script>

{#snippet event(user: UserSummary | undefined, what: string)}
	<div class="who">
		{#if user}<UserLink {user} />{/if}
		{what}
	</div>
	<div class="when">{formatLocalDay(activity.happened_at)}</div>
{/snippet}

{#if activity.review?.release}
	{const review = $derived(activity.review)}
	<ReleaseCard release={activity.review.release} {review}>
		{@render event(review.user, review.text_markdown.trim() ? 'reviewed this' : 'scored this')}
	</ReleaseCard>
{:else if activity.list}
	<ListCard list={activity.list} owned>
		{@render event(activity.list.user, 'made this list')}
	</ListCard>
{/if}

<style>
	.who :global(a) {
		font-weight: var(--font-weight-strong);
		text-decoration: none;
	}

	@media (hover: hover) {
		.who :global(a:hover) {
			text-decoration: underline;
		}
	}

	.when {
		color: var(--card-text-muted);
	}
</style>
