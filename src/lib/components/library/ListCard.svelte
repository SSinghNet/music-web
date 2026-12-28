<script lang="ts">
	import { resolve } from '$app/paths';
	import type { List } from '#lib/api/library.ts';
	import { Cluster, Image, Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import PlainText from './PlainText.svelte';
	import UserLink from './UserLink.svelte';

	let { list, owned = false }: { list: List; owned?: boolean } = $props();
</script>

<Stack as="article">
	<Cluster>
		{#each list.cover_urls as src, index (index)}
			<Image {src} alt="" />
		{:else}
			<Image src="" alt="" />
		{/each}
	</Cluster>
	<div>
		<div><a href={resolve('/lists/[id]', { id: list.id })}>{list.name}</a></div>
		{#if list.user && !owned}<div>By <UserLink user={list.user} /></div>{/if}
		<div>{formatNumber(list.item_count)} {list.item_count === 1 ? 'release' : 'releases'}</div>
	</div>
	{#if list.description}<PlainText text={list.description} />{/if}
</Stack>
