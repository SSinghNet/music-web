<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Profile } from '#lib/api/library.ts';
	import { NavLinks } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let { profile }: { profile: Profile } = $props();

	const own = $derived(session.profile?.id === profile.id);
	const user = $derived({ username: profile.username });
	const counted = (name: string, count: number) =>
		own ? name : `${name} (${formatNumber(count)})`;

	const links = $derived([
		...(own
			? [
					{ href: resolve('/feed'), name: 'Feed' },
					{ href: resolve('/to-listen'), name: 'To listen' },
					{ href: resolve('/listened'), name: 'Listened' }
				]
			: []),
		{ href: resolve('/users/[username]', user), name: counted('Reviews', profile.review_count) },
		{ href: resolve('/users/[username]/lists', user), name: counted('Lists', profile.list_count) },
		{ href: resolve('/users/[username]/charts', user), name: 'Charts' },
		{ href: resolve('/users/[username]/statistics', user), name: 'Statistics' }
	]);
</script>

<NavLinks
	label={own ? 'Your pages' : 'Profile'}
	links={links.map((link) => ({ ...link, current: page.url.pathname === link.href }))}
/>
