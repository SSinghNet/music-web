<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = Omit<HTMLButtonAttributes, 'type' | 'children'> & {
		type?: 'button' | 'submit' | 'reset';
		children: Snippet;
	};

	let { type = 'button', children, ...rest }: Props = $props();
</script>

<button {...rest} {type}>{@render children()}</button>

<style>
	button {
		justify-self: start;
	}
</style>
