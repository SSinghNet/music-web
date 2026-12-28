<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		kind?: 'status' | 'error';
		children: Snippet;
	};

	let { kind = 'status', children }: Props = $props();
</script>

<div role={kind === 'error' ? 'alert' : 'status'} class={['message', kind]}>
	{@render children()}
</div>

<style>
	.message:empty {
		display: contents;
	}

	.status {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.error:not(:empty) {
		border-inline-start: var(--message-edge);
		border-radius: var(--option-radius);
		padding: var(--message-padding);
		background: var(--message-error-background);
		color: var(--color-text);
		font-size: var(--font-size-small);
		overflow-wrap: anywhere;
	}
</style>
