<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Profile } from '#lib/api/library.ts';
	import { formatNumber } from '#lib/format.ts';

	let { profile }: { profile: Profile } = $props();

	const links = $derived([
		{
			href: resolve('/users/[username]/followers', { username: profile.username }),
			name: `${formatNumber(profile.follower_count)} ${profile.follower_count === 1 ? 'follower' : 'followers'}`
		},
		{
			href: resolve('/users/[username]/following', { username: profile.username }),
			name: `${formatNumber(profile.following_count)} following`
		}
	]);
</script>

<nav class="follows" aria-label="Follows">
	{#each links as { href, name } (href)}
		<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{name}</a>
	{/each}
</nav>

<style>
	.follows {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-medium);
		font-size: var(--font-size-small);
	}

	.follows a {
		padding-block: calc(var(--space-small) / 2);
		color: var(--color-text-muted);
		text-decoration: none;
	}

	.follows a[aria-current='page'] {
		color: var(--color-text);
		text-decoration: underline;
	}

	@media (hover: hover) {
		.follows a:hover {
			color: var(--color-text);
			text-decoration: underline;
		}
	}

	.follows a:focus-visible {
		outline-color: var(--color-text);
	}
</style>
