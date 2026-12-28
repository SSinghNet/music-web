<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { listUsers } from '#lib/api/admin.ts';
	import { ReloadablePager } from '#lib/components/library/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Badge, Columns, Section } from '#lib/components/ui/index.ts';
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

<Columns>
	<Section title={searched ? 'Users found' : 'All users'}>
		<PagedCollection pager={users} label="Users" rows>
			{#snippet item(user)}
				<article class="user">
					<div class="about">
						<a class="name" href={resolve('/admin/users/[id]', { id: user.id })}>
							{user.profile.display_name}
						</a>
						<div class="facts">
							<span>{user.profile.username}</span>
							{#if user.created_at}<span>Created {formatMoment(user.created_at)}</span>{/if}
							{#if user.login_blocked_until}
								<span>Sign-in blocked until {formatMoment(user.login_blocked_until)}</span>
							{/if}
						</div>
					</div>
					{#if user.admin}<Badge>Admin</Badge>{/if}
					{#if user.disabled}<Badge>Disabled</Badge>{/if}
				</article>
			{/snippet}
		</PagedCollection>
	</Section>
	{#snippet side()}
		<Section title="New user"><NewUserForm oncreated={users.reload} /></Section>
	{/snippet}
</Columns>

<style>
	.user {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-small);
	}

	.about {
		flex: 1 1 var(--admin-field-width);
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.name {
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		text-decoration: none;
	}

	.name:hover {
		text-decoration: underline;
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-medium);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
