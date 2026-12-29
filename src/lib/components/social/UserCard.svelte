<script lang="ts">
	import type { UserSummary } from '#lib/api/library.ts';
	import { UserLink } from '#lib/components/library/index.ts';
	import { Avatar } from '#lib/components/ui/index.ts';

	let { user }: { user: UserSummary } = $props();
</script>

<article class="user-card">
	<Avatar src={user.picture_url} alt="" name={user.display_name || user.username} />
	<div class="name"><UserLink {user} /></div>
</article>

<style>
	.user-card {
		--avatar-size: var(--user-avatar-size);

		display: flex;
		align-items: center;
		gap: var(--card-padding);
	}

	.user-card > :global(.avatar) {
		flex: none;
	}

	.name {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.name :global(a) {
		color: var(--color-text);
		font-weight: var(--font-weight-strong);
		text-decoration: none;
	}

	@media (hover: hover) {
		.name :global(a:hover) {
			text-decoration: underline;
		}
	}

	.name :global(a:focus-visible) {
		outline-color: var(--color-text);
	}
</style>
