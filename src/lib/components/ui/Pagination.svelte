<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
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

	let typed = $derived(String(page));

	function select({ currentTarget }: { currentTarget: HTMLInputElement }) {
		currentTarget.select();
	}

	function selectAfterTap({ currentTarget }: { currentTarget: HTMLInputElement }) {
		setTimeout(() => currentTarget.select());
	}

	function goToTyped(event: SubmitEvent) {
		event.preventDefault();
		if (busy || pages === undefined) return;
		const wanted = /^\d+$/.test(typed.trim()) ? Math.min(Math.max(Number(typed), 1), pages) : page;
		typed = String(wanted);
		if (wanted !== page) onshow(wanted);
	}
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
	{#if pages === undefined}
		<span class="place">Page {page}</span>
	{:else}
		<form class="place" onsubmit={goToTyped}>
			<span class="word" aria-hidden="true">Page</span>
			<input
				class="field-control number"
				enterkeyhint="go"
				autocomplete="off"
				aria-label="Page, 1 to {pages}"
				bind:value={typed}
				onfocus={select}
				onclick={selectAfterTap}
				onblur={() => (typed = String(page))}
			/>
			<span aria-hidden="true">of {pages}</span>
		</form>
	{/if}
	<IconButton
		icon={ChevronRight}
		label="Next page"
		kind="quiet"
		disabled={last}
		locked={busy}
		onclick={() => onshow(page + 1)}
	/>
	{#if pages !== undefined}
		<IconButton
			icon={ChevronsRight}
			label="Last page"
			kind="quiet"
			disabled={last}
			locked={busy}
			onclick={() => onshow(pages)}
		/>
	{/if}
</nav>

<style>
	.pagination {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-small);
	}

	.place {
		display: flex;
		align-items: center;
		gap: var(--page-number-gap);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.number {
		inline-size: var(--page-number-width);
		padding-inline: var(--page-number-padding);
		font-size: var(--page-number-font-size);
		text-align: center;
	}

	@media (max-width: 40rem) {
		.pagination {
			gap: calc(var(--space-small) / 2);
		}
	}

	@media (max-width: 23rem) {
		.word {
			display: none;
		}
	}
</style>
