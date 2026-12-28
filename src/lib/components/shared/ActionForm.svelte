<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, ConfirmDialog, Message, Stack, Waiting } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import ActionError from './ActionError.svelte';

	type Props = {
		label: string;
		submitLabel: string;
		action: () => Promise<unknown>;
		question?: string;
		waiting?: string;
		doneMessage?: string;
		fields?: Record<string, string>;
		children: Snippet;
	};

	let { label, submitLabel, action, question, waiting, doneMessage, fields, children }: Props =
		$props();

	const submission = new Action(() => action());

	let asking = $state(false);
</script>

<form
	aria-label={label}
	onsubmit={(event) => {
		event.preventDefault();
		if (submission.busy) return;
		if (question) asking = true;
		else void submission.run();
	}}
>
	<Stack>
		{@render children()}
		<div><Button type="submit" disabled={submission.busy}>{submitLabel}</Button></div>
		{#if submission.busy && waiting}
			<Waiting>{waiting}</Waiting>
		{:else if submission.error}
			<ActionError error={submission.error} {fields} />
		{:else if submission.done && doneMessage}
			<Message>{doneMessage}</Message>
		{/if}
	</Stack>
</form>
{#if question}
	<ConfirmDialog bind:open={asking} {question} onconfirm={submission.run}>
		{submitLabel}
	</ConfirmDialog>
{/if}
