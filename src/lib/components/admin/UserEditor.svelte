<script lang="ts">
	import { untrack } from 'svelte';
	import { getUserAccount } from '#lib/api/admin.ts';
	import { Heading } from '#lib/components/ui/index.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import UserCard from './UserCard.svelte';

	let { id }: { id: string } = $props();

	const user = new Latest(untrack(() => () => getUserAccount(id)));
</script>

{#if !user.value}<Heading level={1}>Edit user</Heading>{/if}
<LookedUp latest={user}>
	{#snippet children(current)}
		<UserCard user={current} onchange={(changed) => user.set(changed)} />
	{/snippet}
</LookedUp>
