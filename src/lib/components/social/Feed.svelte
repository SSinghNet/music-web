<script lang="ts">
	import { resolve } from '$app/paths';
	import { listFeed } from '#lib/api/social.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Message } from '#lib/components/ui/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { byToken, Pager } from '#lib/state/pager.svelte.ts';
	import ActivityCard from './ActivityCard.svelte';

	const activities = keep('feed', () => new Pager(byToken(listFeed)));
</script>

<PagedCollection pager={activities} label="Feed" counted={false} blank="card">
	{#snippet item(activity)}<ActivityCard {activity} />{/snippet}
	{#snippet empty()}
		<Message>
			<p class="empty">
				There is nothing here yet. This page shows reviews and lists by the people you follow. To
				find people, read the reviews of <a href={resolve('/releases')}>a release</a> and follow someone
				from their profile.
			</p>
		</Message>
	{/snippet}
</PagedCollection>

<style>
	.empty {
		max-inline-size: var(--reading-width);
		margin: 0;
		line-height: var(--reading-line-height);
	}
</style>
