<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { IconButton, TextField } from '#lib/components/ui/index.ts';

	type Props = {
		label: string;
		submitLabel?: string;
		name: string;
		value: string;
		required?: boolean;
		onsubmit?: (event: SubmitEvent) => void;
	};

	let {
		label,
		submitLabel = label,
		name,
		value = $bindable(),
		required = false,
		onsubmit
	}: Props = $props();
</script>

<form class="search-form" aria-label={label} {onsubmit}>
	<TextField {label} {name} type="search" maxlength={200} {required} bind:value />
	<IconButton type="submit" icon={Search} label={submitLabel} />
</form>

<style>
	.search-form {
		display: flex;
		align-items: end;
		gap: var(--space-small);
		inline-size: var(--field-max-width);
		max-inline-size: 100%;
	}

	.search-form :global(.field) {
		flex: 1;
	}

	.search-form :global(.icon-button) {
		flex: none;
	}
</style>
