<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import { Button, ConfirmDialog, IconButton } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import ActionError from './ActionError.svelte';

	type Props = {
		action: () => Promise<unknown>;
		question?: string;
		disabled?: boolean;
		kind?: 'normal' | 'quiet';
	} & (
		| { icon?: undefined; label?: string; children: Snippet }
		| {
				icon: Component;
				label: string;
				hint?: string;
				pressed?: boolean;
				locked?: boolean;
				children?: Snippet;
		  }
	);

	let { action, question, disabled = false, kind, ...look }: Props = $props();

	const click = new Action(() => action());

	let asking = $state(false);

	function press() {
		if (question) asking = true;
		else void click.run();
	}
</script>

{#if look.icon}
	<IconButton
		icon={look.icon}
		label={look.label}
		hint={look.hint}
		pressed={look.pressed}
		locked={look.locked}
		{disabled}
		{kind}
		busy={click.busy}
		onclick={press}
	/>
{:else}
	<Button aria-label={look.label} {disabled} {kind} busy={click.busy} onclick={press}>
		{@render look.children()}
	</Button>
{/if}
{#if question}
	<ConfirmDialog bind:open={asking} {question} onconfirm={click.run}>
		{#if look.children}{@render look.children()}{:else}{look.label}{/if}
	</ConfirmDialog>
{/if}
{#if click.error}<ActionError error={click.error} />{/if}
