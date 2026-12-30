<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import Search from '@lucide/svelte/icons/search';
	import { IconButton, TextField } from '#lib/components/ui/index.ts';

	type Props = {
		label: string;
		submitLabel?: string;
		name: string;
		value: string;
		required?: boolean;
		onsubmit?: (event: SubmitEvent) => void;
		children?: Snippet<[() => Promise<void>]>;
	};

	let {
		label,
		submitLabel = label,
		name,
		value = $bindable(),
		required = false,
		onsubmit,
		children
	}: Props = $props();

	let form = $state<HTMLFormElement>();

	async function searchAgain() {
		await tick();
		if (value.trim()) form?.requestSubmit();
	}
</script>

<form
	bind:this={form}
	class={['search-form', { choices: children }]}
	aria-label={label}
	data-sveltekit-reset={children ? 'false' : undefined}
	{onsubmit}
>
	<TextField {label} {name} type="search" maxlength={200} {required} bind:value />
	<IconButton type="submit" icon={Search} label={submitLabel} />
	{@render children?.(searchAgain)}
</form>

<style>
	.search-form {
		display: flex;
		align-items: end;
		gap: var(--space-small);
		inline-size: var(--field-max-width);
		max-inline-size: 100%;
	}

	.choices {
		flex-wrap: wrap;
		inline-size: auto;
	}

	.search-form > :global(.field:first-child) {
		flex: 1;
	}

	.choices > :global(.field:first-child) {
		flex: 1 1 var(--admin-field-width);
		max-inline-size: var(--field-max-width);
	}

	.search-form :global(.icon-button) {
		flex: none;
	}
</style>
