<script lang="ts">
	import { listFollows, type FollowDirection } from '#lib/api/social.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import UserCard from './UserCard.svelte';

	let { userId, direction }: { userId: string; direction: FollowDirection } = $props();

	const users = new Pager((token) => listFollows(userId, direction, token));
</script>

<PagedCollection pager={users} label={direction === 'followers' ? 'Followers' : 'Following'}>
	{#snippet item(user)}<UserCard {user} />{/snippet}
</PagedCollection>
