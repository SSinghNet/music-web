<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ListEditor, ListHeader, ListItems } from '#lib/components/library/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { BlankHeader, Breadcrumbs, Message, Stack } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let message = $state('');
</script>

<Loaded resource={data.list} title="List">
	{#snippet waiting()}
		<Breadcrumbs trail={[{ name: '' }]} />
		<BlankHeader kind="list" />
	{/snippet}
	{#snippet children(list)}
		{const owner = $derived(
			session.profile && session.profile.id === list.user?.id ? session.profile : undefined
		)}
		{#if list.user}
			{const { username, display_name } = $derived(list.user)}
			<Breadcrumbs
				trail={[
					...(session.user === list.user.id
						? [
								{ name: 'Library', href: resolve('/library') },
								{ name: 'Lists', href: resolve('/library/lists') }
							]
						: [
								{
									name: display_name || username,
									href: resolve('/users/[username]', { username })
								},
								{ name: 'Lists', href: resolve('/users/[username]/lists', { username }) }
							]),
					{ name: list.name }
				]}
			/>
		{/if}
		<Stack>
			<ListHeader {list}>
				{#if owner}
					{#key list.id}
						<ListEditor
							{list}
							bind:message
							onsave={(updated) => (data.list.value = updated)}
							ondelete={() => goto(resolve('/library/lists'), { replaceState: true })}
						/>
					{/key}
				{/if}
			</ListHeader>
			<Message>{message}</Message>
			{#key list.id}
				<ListItems listId={list.id} pager={data.items} editable={owner !== undefined} />
			{/key}
		</Stack>
	{/snippet}
</Loaded>
