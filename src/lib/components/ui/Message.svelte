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

	.error {
		color: var(--color-error);
	}
</style>
