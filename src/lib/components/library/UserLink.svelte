<script lang="ts">
	import { resolve } from '$app/paths';
	import type { UserSummary } from '#lib/api/library.ts';

	let { user }: { user: UserSummary } = $props();
</script>

<a href={resolve('/users/[username]', { username: user.username })}>
	{user.display_name || user.username}
</a>
