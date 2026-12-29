<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { Dialog } from 'bits-ui';
	import type { Snippet } from 'svelte';

	type Props = { open: boolean; title: string; children: Snippet; actions?: Snippet };

	let { open = $bindable(), title, children, actions }: Props = $props();
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="dialog-overlay" />
		<Dialog.Content class="sheet">
			<div class="sheet-top">
				<Dialog.Title class="dialog-title">{title}</Dialog.Title>
				<Dialog.Close class="button icon-button quiet" aria-label="Close">
					<X size="1.125rem" />
				</Dialog.Close>
			</div>
			<div class="sheet-content">{@render children()}</div>
			{#if actions}<div class="sheet-actions">{@render actions()}</div>{/if}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
