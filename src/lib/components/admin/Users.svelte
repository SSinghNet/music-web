<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { listUsers } from '#lib/api/admin.ts';
	import { ReloadablePager } from '#lib/components/library/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Badge, Cluster, Heading, Stack } from '#lib/components/ui/index.ts';
	import { formatMoment } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import NewUserForm from './NewUserForm.svelte';

	let { query = '' }: { query?: string } = $props();

	const searched = untrack(() => query);
	const users = keep(
		`users ${searched}`,
		() => new ReloadablePager((token, size) => listUsers(searched, token, size))
	);
</script>

<Stack>
	<section>
		<Heading level={2}>{searched ? 'Users found' : 'All users'}</Heading>
		<PagedCollection pager={users} label="Users">
			{#snippet item(user)}
				<Stack as="article">
					<div>
						<div>
							<a href={resolve('/admin/users/[id]', { id: user.id })}>
								{user.profile.display_name}
							</a>
						</div>
						<div>{user.profile.username}</div>
						{#if user.created_at}<div>Created {formatMoment(user.created_at)}</div>{/if}
						{#if user.login_blocked_until}
							<div>Sign-in blocked until {formatMoment(user.login_blocked_until)}</div>
						{/if}
					</div>
					{#if user.admin || user.disabled}
						<Cluster>
							{#if user.admin}<Badge>Admin</Badge>{/if}
							{#if user.disabled}<Badge>Disabled</Badge>{/if}
						</Cluster>
					{/if}
				</Stack>
			{/snippet}
		</PagedCollection>
	</section>
	<section>
		<Heading level={2}>New user</Heading>
		<NewUserForm oncreated={users.reload} />
	</section>
</Stack>
