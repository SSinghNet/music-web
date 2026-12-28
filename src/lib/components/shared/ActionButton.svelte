<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import ActionError from './ActionError.svelte';

	type Props = {
		action: () => Promise<unknown>;
		question?: string;
		disabled?: boolean;
		label?: string;
		children: Snippet;
	};

	let { action, question, disabled = false, label, children }: Props = $props();

	const click = new Action(() => action());
</script>

<Button
	aria-label={label}
	{disabled}
	aria-disabled={click.busy}
	onclick={() => {
		if (!click.busy && (!question || confirm(question))) void click.run();
	}}
>
	{@render children()}
</Button>
{#if click.error}<ActionError error={click.error} />{/if}
