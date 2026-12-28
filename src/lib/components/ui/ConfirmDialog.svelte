<script lang="ts">
	import { AlertDialog } from 'bits-ui';
	import { tick, type Snippet } from 'svelte';
	import Stack from './Stack.svelte';

	type Props = {
		open: boolean;
		question: string;
		onconfirm: () => void;
		children: Snippet;
	};

	let { open = $bindable(), question, onconfirm, children }: Props = $props();

	let confirmed = false;

	function confirm() {
		confirmed = true;
		open = false;
	}

	async function finish(isOpen: boolean) {
		if (isOpen || !confirmed) return;
		confirmed = false;
		await tick();
		onconfirm();
	}
</script>

<AlertDialog.Root bind:open onOpenChangeComplete={finish}>
	<AlertDialog.Portal>
		<AlertDialog.Overlay class="dialog-overlay" />
		<AlertDialog.Content class="dialog">
			<Stack>
				<AlertDialog.Title class="dialog-title">{question}</AlertDialog.Title>
				<div class="dialog-actions">
					<AlertDialog.Cancel class="button quiet">Cancel</AlertDialog.Cancel>
					<AlertDialog.Action class="button primary" onclick={confirm}>
						{@render children()}
					</AlertDialog.Action>
				</div>
			</Stack>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>
