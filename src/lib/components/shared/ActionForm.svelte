<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, Cluster, ConfirmDialog, Message, Stack } from '#lib/components/ui/index.ts';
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
		actions?: Snippet;
		children: Snippet;
	};

	let {
		label,
		submitLabel,
		action,
		question,
		waiting,
		doneMessage,
		fields,
		actions,
		children
	}: Props = $props();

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
		<Cluster>
			<Button type="submit" kind="primary" busy={submission.busy}>{submitLabel}</Button>
			{@render actions?.()}
		</Cluster>
		<Message>
			{#if submission.busy && waiting}
				<span class="spinner" aria-hidden="true"></span>{waiting}
			{:else if submission.done && doneMessage}
				{doneMessage}
			{/if}
		</Message>
		{#if submission.error}<ActionError error={submission.error} {fields} />{/if}
	</Stack>
</form>
{#if question}
	<ConfirmDialog bind:open={asking} {question} onconfirm={submission.run}>
		{submitLabel}
	</ConfirmDialog>
{/if}
