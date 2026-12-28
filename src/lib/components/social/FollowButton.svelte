<script lang="ts">
	import { follow, getFollowState, unfollow } from '#lib/api/social.ts';
	import { ActionButton, Loaded } from '#lib/components/shared/index.ts';
	import { Cluster } from '#lib/components/ui/index.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';

	let { userId, onchange }: { userId: string; onchange: () => Promise<unknown> } = $props();

	const relation = new Resource(() => getFollowState(userId));

	async function toggle() {
		const before = relation.value;
		if (!before) return;
		await (before.following ? unfollow(userId) : follow(userId));
		relation.value = { ...before, following: !before.following };
		await onchange();
	}
</script>

<Loaded resource={relation}>
	{#snippet children({ following, followed_by })}
		<Cluster>
			<ActionButton action={toggle}>{following ? 'Unfollow' : 'Follow'}</ActionButton>
			{#if followed_by}<span class="muted">Follows you</span>{/if}
		</Cluster>
	{/snippet}
</Loaded>

<style>
	.muted {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
