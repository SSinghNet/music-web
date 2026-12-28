<script lang="ts">
	import { Dialog } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import Stack from './Stack.svelte';

	type Props = {
		open: boolean;
		title: string;
		returnFocus?: () => HTMLElement | null | undefined;
		children: Snippet;
	};

	let { open = $bindable(), title, returnFocus, children }: Props = $props();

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
		<Dialog.Content class="dialog" onCloseAutoFocus={focusAfterClosing}>
			<Stack>
				<Dialog.Title class="dialog-title">{title}</Dialog.Title>
				{@render children()}
				<div class="dialog-actions">
					<Dialog.Close class="button">Close</Dialog.Close>
				</div>
			</Stack>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
