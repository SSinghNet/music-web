<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';

	type Props = { pager: Pager<T>; label: string; item: Snippet<[T]> };

	let { pager, label, item }: Props = $props();
</script>

<div class="counted">
	<PagedCollection {pager} {label} {item} blank="line" blanks={24} />
</div>

<style>
	.counted {
		--collection-item-size: var(--tag-item-size);
	}

	.counted :global(.collection) {
		gap: 0 var(--space-large);
	}
</style>
