<script lang="ts">
	import { listUsers, type User } from '#lib/api/admin.ts';
	import { ReloadablePager } from '#lib/components/library/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Heading, Stack } from '#lib/components/ui/index.ts';
	import NewUserForm from './NewUserForm.svelte';
	import UserCard from './UserCard.svelte';

	const users = new ReloadablePager(listUsers);

	function show(changed: User) {
		users.items = users.items.map((user) => (user.id === changed.id ? changed : user));
	}
</script>

<Stack>
	<section>
		<Heading level={2}>New user</Heading>
		<NewUserForm oncreated={users.reload} />
	</section>
	<section>
		<Heading level={2}>All users</Heading>
		<PagedCollection pager={users} label="Users">
			{#snippet item(user)}<UserCard {user} onchange={show} />{/snippet}
		</PagedCollection>
	</section>
</Stack>
