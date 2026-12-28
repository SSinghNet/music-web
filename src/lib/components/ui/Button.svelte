<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = Omit<HTMLButtonAttributes, 'type' | 'children'> & {
		type?: 'button' | 'submit' | 'reset';
		busy?: boolean;
		children: Snippet;
	};

	let {
		type = 'button',
		busy = false,
		class: className,
		onclick,
		children,
		...rest
	}: Props = $props();

	const ignore = (event: Event) => event.preventDefault();
</script>

<button
	aria-disabled={busy || undefined}
	{...rest}
	{type}
	class={['button', className]}
	onclick={busy ? ignore : onclick}
>
	{@render children()}
</button>

<style>
	.button {
		justify-self: start;
	}
</style>
