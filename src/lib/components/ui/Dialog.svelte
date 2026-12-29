<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { Dialog } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import Stack from './Stack.svelte';

	type Props = {
		open: boolean;
		title: string;
		wide?: boolean;
		full?: boolean;
		returnFocus?: () => HTMLElement | null | undefined;
		children: Snippet;
	};

	let {
		open = $bindable(),
		title,
		wide = false,
		full = false,
		returnFocus,
		children
	}: Props = $props();

	let visible = $state<{ height: number; top: number }>();

	$effect(() => {
		const viewport = window.visualViewport;
		if (!open || !full || !viewport) return;
		const measure = () => (visible = { height: viewport.height, top: viewport.offsetTop });
		measure();
		viewport.addEventListener('resize', measure);
		viewport.addEventListener('scroll', measure);
		return () => {
			viewport.removeEventListener('resize', measure);
			viewport.removeEventListener('scroll', measure);
		};
	});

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
		<Dialog.Content
			class={['dialog', { wide, full }]}
			style={visible && {
				'--visible-height': `${visible.height}px`,
				'--visible-top': `${visible.top}px`
			}}
			onCloseAutoFocus={focusAfterClosing}
		>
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
