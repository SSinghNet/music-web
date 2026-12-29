<script lang="ts">
	import { Message } from '#lib/components/ui/index.ts';

	let { error }: { error?: Error } = $props();
</script>

{#if error}<Message kind="error">Your change was not saved. {error.message}</Message>{/if}
