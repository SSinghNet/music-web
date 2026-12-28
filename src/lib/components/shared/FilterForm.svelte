<script lang="ts">
	import { onDestroy, tick, type Snippet } from 'svelte';
	import { page } from '$app/state';

	type Props = {
		label: string;
		clearable?: boolean;
		kept?: Record<string, string | string[]>;
		children: Snippet<[() => Promise<void>, () => void]>;
	};

	let { label, clearable = false, kept = {}, children }: Props = $props();

	const typingPause = 500;

	let form = $state<HTMLFormElement>();
	let applied: string | undefined;
	let timer: ReturnType<typeof setTimeout>;

	const keptPairs = $derived(
		Object.entries(kept).flatMap(([name, value]) =>
			[value]
				.flat()
				.filter(Boolean)
				.map((one) => [name, one])
		)
	);
	const cleared = $derived(
		page.url.pathname + (keptPairs.length > 0 ? `?${new URLSearchParams(keptPairs)}` : '')
	);

	const chosen = () => JSON.stringify([...new FormData(form)]);

	$effect(() => {
		void page.url.search;
		void tick().then(() => {
			if (form) applied = chosen();
		});
	});

	async function apply() {
		clearTimeout(timer);
		await tick();
		if (!form?.checkValidity()) return;
		if (chosen() === applied) return;
		form.requestSubmit();
	}

	function applySoon() {
		clearTimeout(timer);
		timer = setTimeout(apply, typingPause);
	}

	function markApplied() {
		clearTimeout(timer);
		applied = chosen();
	}

	function clear({ metaKey, ctrlKey, shiftKey }: MouseEvent) {
		if (metaKey || ctrlKey || shiftKey) return;
		clearTimeout(timer);
		form?.reset();
		form?.focus();
	}

	onDestroy(() => clearTimeout(timer));
</script>

<form
	bind:this={form}
	class="filters"
	aria-label={label}
	tabindex="-1"
	data-sveltekit-reset="false"
	oninput={applySoon}
	onchange={apply}
	onsubmit={markApplied}
>
	{#each keptPairs as [name, value] (`${name} ${value}`)}
		<input type="hidden" {name} {value} />
	{/each}
	{@render children(apply, applySoon)}
	<button type="submit" hidden>Apply</button>
	{#if clearable}
		<a class="button" href={cleared} onclick={clear}>Clear filters</a>
	{/if}
</form>

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--filter-gap);
	}

	.filters:focus {
		outline: none;
	}
</style>
