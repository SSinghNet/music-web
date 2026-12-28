<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
	import IconButton from './IconButton.svelte';

	type Props = {
		label: string;
		page: number;
		pages?: number;
		last?: boolean;
		busy?: boolean;
		onshow: (page: number) => void;
	};

	let { label, page, pages, last = page === pages, busy = false, onshow }: Props = $props();
</script>

<nav class="pagination" aria-label="{label} pages">
	<IconButton
		icon={ChevronsLeft}
		label="First page"
		kind="quiet"
		disabled={page === 1}
		locked={busy}
		onclick={() => onshow(1)}
	/>
	<IconButton
		icon={ChevronLeft}
		label="Previous page"
		kind="quiet"
		disabled={page === 1}
		locked={busy}
		onclick={() => onshow(page - 1)}
	/>
	<span class="place">Page {page}{pages === undefined ? '' : ` of ${pages}`}</span>
	<IconButton
		icon={ChevronRight}
		label="Next page"
		kind="quiet"
		disabled={last}
		locked={busy}
		onclick={() => onshow(page + 1)}
	/>
</nav>

<style>
	.pagination {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-small);
	}

	.place {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
	}
</style>
