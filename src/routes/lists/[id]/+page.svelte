<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ListEditor, ListItems, PlainText, UserLink } from '#lib/components/library/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { Breadcrumbs, Stack } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.list} title="List">
	{#snippet children(list)}
		{const owner = $derived(
			session.profile && session.profile.id === list.user?.id ? session.profile : undefined
		)}
		{#if list.user}
			{const { username, display_name } = $derived(list.user)}
			<Breadcrumbs
				trail={[
					{ name: display_name || username, href: resolve('/users/[username]', { username }) },
					{ name: 'Lists', href: resolve('/users/[username]/lists', { username }) },
					{ name: list.name }
				]}
			/>
		{/if}
		<Stack>
			<PageTitle title={list.name} />
			{#if list.user}<p>By <UserLink user={list.user} /></p>{/if}
			{#if list.description}<PlainText text={list.description} />{/if}
			{#key list.id}
				{#if owner}
					<ListEditor
						{list}
						onupdate={(updated) => (data.list.value = updated)}
						ondelete={() =>
							goto(resolve('/users/[username]/lists', { username: owner.username }), {
								replaceState: true
							})}
					/>
				{/if}
				<ListItems listId={list.id} pager={data.items} editable={owner !== undefined} />
			{/key}
		</Stack>
	{/snippet}
</Loaded>
