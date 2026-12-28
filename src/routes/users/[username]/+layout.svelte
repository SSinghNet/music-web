<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { PlainText } from '#lib/components/library/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { Cluster, Image, Stack } from '#lib/components/ui/index.ts';
	import type { LayoutProps } from './$types';

	let { data, params, children: content }: LayoutProps = $props();

	const sections = $derived([
		{ href: resolve('/users/[username]', params), name: 'Reviews' },
		{ href: resolve('/users/[username]/lists', params), name: 'Lists' },
		{ href: resolve('/users/[username]/charts', params), name: 'Charts' }
	]);
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		{const name = $derived(profile.display_name || profile.username)}
		<Stack>
			<PageTitle title={name} />
			{#if profile.picture_url}
				<Image src={profile.picture_url} alt="Picture of {name}" size="artist" />
			{/if}
			{#if profile.bio}<PlainText text={profile.bio} />{/if}
			<nav aria-label="Profile">
				<Cluster>
					{#each sections as section (section.href)}
						<a
							href={section.href}
							aria-current={page.url.pathname === section.href ? 'page' : undefined}
						>
							{section.name}
						</a>
					{/each}
				</Cluster>
			</nav>
			{@render content()}
		</Stack>
	{/snippet}
</Loaded>
