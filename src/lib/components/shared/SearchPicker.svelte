<script lang="ts" generics="T extends { id: string }">
	import { onDestroy } from 'svelte';
	import type { Page } from '#lib/api/catalog.ts';
	import { Button, Combobox, Message } from '#lib/components/ui/index.ts';
	import { GrowingList } from '#lib/state/growing-list.svelte.ts';

	type Props = {
		label: string;
		search: (query: string, token: string) => Promise<Page<T>>;
		describe: (item: T) => string;
		unavailable?: (item: T) => boolean;
		chosen: T | undefined;
	};

	let { label, search, describe, unavailable, chosen = $bindable() }: Props = $props();

	const typingPause = 250;

	let found = $state.raw<GrowingList<T>>();
	let timer: ReturnType<typeof setTimeout>;

	const message = $derived.by(() => {
		if (found?.loading) return 'Searching…';
		return found?.started && found.items.length === 0 ? 'Nothing found.' : '';
	});

	function searchSoon(text: string) {
		const query = text.trim();
		clearTimeout(timer);
		found = undefined;
		if (!query) return;
		timer = setTimeout(() => {
			found = new GrowingList((token) => search(query, token));
		}, typingPause);
	}

	onDestroy(() => clearTimeout(timer));
</script>

<Combobox
	{label}
	required
	{message}
	options={(found?.items ?? []).map((item) => ({
		value: item.id,
		label: describe(item),
		disabled: unavailable?.(item)
	}))}
	bind:value={
		() => chosen?.id ?? '', (id) => (chosen = found?.items.find((item) => item.id === id))
	}
	onsearch={searchSoon}
	onend={() => {
		if (found && !found.error) void found.load();
	}}
/>
{#if found?.error}
	<Message kind="error">{found.error.message}</Message>
	<div><Button onclick={found.load}>Try again</Button></div>
{/if}
