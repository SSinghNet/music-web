<script lang="ts">
	import Shield from '@lucide/svelte/icons/shield';
	import ShieldOff from '@lucide/svelte/icons/shield-off';
	import { IconButton } from '#lib/components/ui/index.ts';

	let { on = $bindable() }: { on: boolean } = $props();
</script>

<div class="admin-toggle">
	<IconButton
		icon={on ? Shield : ShieldOff}
		label="Admin options"
		hint={on ? 'Admin options are shown' : 'Admin options are hidden'}
		kind="quiet"
		pressed={on}
		onclick={() => (on = !on)}
	/>
</div>

<style>
	.admin-toggle {
		flex: none;
	}
</style>
