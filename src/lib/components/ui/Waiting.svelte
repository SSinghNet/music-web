<script lang="ts">
	import type { Snippet } from 'svelte';
	import Message from './Message.svelte';

	let { active = true, children }: { active?: boolean; children?: Snippet } = $props();
</script>

<Message>
	{#if active}
		<span class="spinner" aria-hidden="true"></span>
		{#if children}{@render children()}{:else}Loading…{/if}
	{/if}
</Message>
