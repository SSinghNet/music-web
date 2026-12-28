<script lang="ts">
	let { text }: { text: string } = $props();

	const lines = $derived(text.split(/\r\n|\r|\n/));
</script>

<p>
	{#each lines as line, index (index)}{#if index > 0}<br />{/if}{line}{/each}
</p>
