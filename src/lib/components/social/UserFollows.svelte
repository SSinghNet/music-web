<script lang="ts">
	import { untrack } from 'svelte';
	import { listFollows, type FollowDirection } from '#lib/api/social.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import UserCard from './UserCard.svelte';

	let { userId, direction }: { userId: string; direction: FollowDirection } = $props();

	const users = keep(
		untrack(() => `${direction} ${userId}`),
		() => new Pager((page) => listFollows(userId, direction, page))
	);
</script>

<PagedCollection
	pager={users}
	label={direction === 'followers' ? 'Followers' : 'Following'}
	blank="user"
	blanks={4}
>
	{#snippet item(user)}<UserCard {user} />{/snippet}
</PagedCollection>
