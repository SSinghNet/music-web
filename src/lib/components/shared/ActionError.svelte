<script lang="ts">
	import { ApiError } from '#lib/api/errors.ts';
	import { Message } from '#lib/components/ui/index.ts';

	let { error, fields = {} }: { error: Error; fields?: Record<string, string> } = $props();

	const problems = $derived(error instanceof ApiError ? error.problems : []);
</script>

<Message kind="error">
	{#each problems as { field, description }, index (index)}
		<div>{fields[field] ?? field} {description}.</div>
	{:else}
		{error.message}
	{/each}
</Message>
