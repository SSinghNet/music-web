<script lang="ts">
	import { follow, getFollowState, unfollow } from '#lib/api/social.ts';
	import { ChangeError, Loaded } from '#lib/components/shared/index.ts';
	import { BlankButtons, Button, Cluster, Stack } from '#lib/components/ui/index.ts';
	import { Eager } from '#lib/state/eager.svelte.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';

	let { userId, onchange }: { userId: string; onchange: () => Promise<unknown> } = $props();

	const fetch = () => getFollowState(userId);
	const relation = new Resource(fetch);
	const change = new Eager(relation, {
		fetch,
		next: (saved, { following }) =>
			saved.following === following
				? undefined
				: async () => {
						await (following ? follow(userId) : unfollow(userId));
						await onchange();
						return { ...saved, following };
					}
	});

	const toggle = () => change.change((shown) => ({ ...shown, following: !shown.following }));
</script>

<Loaded resource={relation}>
	{#snippet waiting()}<BlankButtons />{/snippet}
	{#snippet children({ following, followed_by })}
		<Stack>
			<Cluster>
				<Button onclick={toggle}>{following ? 'Unfollow' : 'Follow'}</Button>
				{#if followed_by}<span class="muted">Follows you</span>{/if}
			</Cluster>
			<ChangeError error={change.error} />
		</Stack>
	{/snippet}
</Loaded>

<style>
	.muted {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
