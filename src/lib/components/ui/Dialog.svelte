<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { Dialog } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import Stack from './Stack.svelte';

	type Props = {
		open: boolean;
		title: string;
		wide?: boolean;
		returnFocus?: () => HTMLElement | null | undefined;
		children: Snippet;
	};

	let { open = $bindable(), title, wide = false, returnFocus, children }: Props = $props();

	function focusAfterClosing(event: Event) {
		const target = returnFocus?.();
		if (!target) return;
		event.preventDefault();
		target.focus();
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="dialog-overlay" />
		<Dialog.Content class={['dialog', { wide }]} onCloseAutoFocus={focusAfterClosing}>
			<Stack>
				<Dialog.Title class="dialog-title">{title}</Dialog.Title>
				{@render children()}
			</Stack>
			<Dialog.Close class="button icon-button quiet dialog-close" aria-label="Close">
				<X size="1.125rem" />
			</Dialog.Close>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
