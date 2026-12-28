<script lang="ts">
	import type { UserSummary } from '#lib/api/library.ts';
	import { UserLink } from '#lib/components/library/index.ts';
	import { Avatar, Stack } from '#lib/components/ui/index.ts';

	let { user }: { user: UserSummary } = $props();
</script>

<Stack as="article">
	<Avatar src={user.picture_url} alt="" name={user.display_name || user.username} />
	<div><UserLink {user} /></div>
</Stack>
