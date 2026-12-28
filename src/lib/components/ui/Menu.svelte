<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import type { Snippet } from 'svelte';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger class="button menu-trigger">
		<span class="menu-label">{label}</span><span class="select-mark" aria-hidden="true"></span>
	</DropdownMenu.Trigger>
	<DropdownMenu.Portal>
		<DropdownMenu.Content class="popup menu" align="start">
			{@render children()}
		</DropdownMenu.Content>
	</DropdownMenu.Portal>
</DropdownMenu.Root>
