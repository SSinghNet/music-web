<script lang="ts">
	import type { Profile } from '#lib/api/library.ts';
	import { PlainText } from '#lib/components/library/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Avatar } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import FollowButton from './FollowButton.svelte';
	import ProfileFollows from './ProfileFollows.svelte';

	let { profile, onchange }: { profile: Profile; onchange: () => Promise<unknown> } = $props();

	const name = $derived(profile.display_name || profile.username);
	const me = $derived(session.profile?.id);
</script>

<header class="profile-header">
	<Avatar src={profile.picture_url} alt="Picture of {name}" {name} />
	<div class="about">
		<PageTitle title={name} />
		<ProfileFollows {profile} />
	</div>
	{#if me && me !== profile.id}
		<div class="follow">
			{#key `${me} ${profile.id}`}<FollowButton userId={profile.id} {onchange} />{/key}
		</div>
	{/if}
	{#if profile.bio}<div class="bio"><PlainText text={profile.bio} /></div>{/if}
</header>

<style>
	.profile-header {
		--avatar-size: var(--profile-avatar-size);

		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-medium);
	}

	.profile-header > :global(.avatar) {
		flex: none;
	}

	.about {
		flex: 1 1 var(--profile-about-min-width);
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.about :global(h1) {
		margin: 0;
		font-size: var(--release-title-size);
		line-height: 1.15;
	}

	.bio {
		flex: 1 1 100%;
		line-height: var(--reading-line-height);
	}

	.bio :global(p) {
		max-inline-size: var(--reading-width);
		margin: 0;
	}
</style>
