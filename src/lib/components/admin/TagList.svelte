<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { listTags, searchTags } from '#lib/api/catalog.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	let { query }: { query: string } = $props();

	const searched = untrack(() => query);
	const tags = new Pager((token) => (searched ? searchTags(searched, token) : listTags(token)));
</script>

<PagedCollection pager={tags} label="Tags">
	{#snippet item(tag)}
		<a href={resolve('/admin/tags/[id]', { id: tag.id })}>{tag.name}</a>
		({formatNumber(tag.release_count)})
	{/snippet}
</PagedCollection>
