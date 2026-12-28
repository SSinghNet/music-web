<script lang="ts">
	import { onDestroy, tick, type Snippet } from 'svelte';
	import { page } from '$app/state';

	type Props = {
		label: string;
		clearable?: boolean;
		children: Snippet<[() => Promise<void>]>;
	};

	let { label, clearable = false, children }: Props = $props();

	const typingPause = 500;

	let form = $state<HTMLFormElement>();
	let applied: string | undefined;
	let timer: ReturnType<typeof setTimeout>;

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
	{@render children(apply)}
	<button type="submit" hidden>Apply</button>
	{#if clearable}
		<a class="button" href={page.url.pathname} onclick={() => form?.focus()}>Clear filters</a>
	{/if}
</form>

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--filter-gap);
		border: var(--card-border);
		border-radius: var(--card-radius);
		padding: var(--filter-padding);
		background: var(--card-background);
	}

	.filters:focus {
		outline: none;
	}
</style>
