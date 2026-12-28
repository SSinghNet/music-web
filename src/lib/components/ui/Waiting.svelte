<script lang="ts">
	import type { Snippet } from 'svelte';
	import Message from './Message.svelte';

	let { children }: { children?: Snippet } = $props();
</script>

<Message>
	<span class="spinner" aria-hidden="true"></span>
	{#if children}{@render children()}{:else}Loading…{/if}
</Message>
