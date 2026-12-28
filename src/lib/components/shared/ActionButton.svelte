<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, ConfirmDialog } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import ActionError from './ActionError.svelte';

	type Props = {
		action: () => Promise<unknown>;
		question?: string;
		disabled?: boolean;
		label?: string;
		kind?: 'normal' | 'quiet';
		children: Snippet;
	};

	let { action, question, disabled = false, label, kind, children }: Props = $props();

	const click = new Action(() => action());

	let asking = $state(false);
</script>

<Button
	aria-label={label}
	{disabled}
	{kind}
	busy={click.busy}
	onclick={() => {
		if (question) asking = true;
		else void click.run();
	}}
>
	{@render children()}
</Button>
{#if question}
	<ConfirmDialog bind:open={asking} {question} onconfirm={click.run} {children} />
{/if}
{#if click.error}<ActionError error={click.error} />{/if}
