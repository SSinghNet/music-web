<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = Omit<HTMLButtonAttributes, 'type' | 'children'> & {
		type?: 'button' | 'submit' | 'reset';
		kind?: 'normal' | 'primary' | 'quiet';
		busy?: boolean;
		children: Snippet;
	};

	let {
		type = 'button',
		kind = 'normal',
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
	class={['button', kind, { busy }, className]}
	onclick={busy ? ignore : onclick}
>
	<span class="button-label">{@render children()}</span>
	{#if busy}<span class="spinner" aria-hidden="true"></span>{/if}
</button>

<style>
	.button {
		justify-self: start;
	}
</style>
