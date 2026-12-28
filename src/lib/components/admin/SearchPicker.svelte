<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import type { Page } from '#lib/api/catalog.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Button, Cluster, Stack, TextField } from '#lib/components/ui/index.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	type Props = {
		label: string;
		results: string;
		search: (query: string, token: string) => Promise<Page<T>>;
		item: Snippet<[T]>;
	};

	let { label, results, search, item }: Props = $props();

	let query = $state('');
	let found = $state.raw<Pager<T>>();

	function start() {
		const searched = query.trim();
		found = searched ? new Pager((token) => search(searched, token)) : undefined;
	}
</script>

<Stack>
	<form
		aria-label={label}
		onsubmit={(event) => {
			event.preventDefault();
			start();
		}}
	>
		<Cluster>
			<TextField {label} name="find" type="search" maxlength={200} required bind:value={query} />
			<Button type="submit">Find</Button>
		</Cluster>
	</form>
	{#if found}<PagedCollection pager={found} label={results} {item} />{/if}
</Stack>
