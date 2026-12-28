<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, Message, Stack } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import ActionError from './ActionError.svelte';

	type Props = {
		label: string;
		submitLabel: string;
		action: () => Promise<unknown>;
		doneMessage?: string;
		fields?: Record<string, string>;
		children: Snippet;
	};

	let { label, submitLabel, action, doneMessage, fields, children }: Props = $props();

	const submission = new Action(() => action());
</script>

<form
	aria-label={label}
	onsubmit={(event) => {
		event.preventDefault();
		void submission.run();
	}}
>
	<Stack>
		{@render children()}
		<div><Button type="submit" disabled={submission.busy}>{submitLabel}</Button></div>
		{#if submission.error}
			<ActionError error={submission.error} {fields} />
		{:else if submission.done && doneMessage}
			<Message>{doneMessage}</Message>
		{/if}
	</Stack>
</form>
