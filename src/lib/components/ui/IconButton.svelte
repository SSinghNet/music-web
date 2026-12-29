<script lang="ts">
	import { mergeProps, Tooltip } from 'bits-ui';
	import type { Component } from 'svelte';

	type Props = {
		icon: Component<{ size?: string | number }>;
		label: string;
		text?: string;
		hint?: string;
		href?: string;
		id?: string;
		kind?: 'normal' | 'quiet';
		type?: 'button' | 'submit';
		pressed?: boolean;
		disabled?: boolean;
		locked?: boolean;
		busy?: boolean;
		onclick?: () => void;
	};

	const uid = $props.id();

	let {
		icon: Icon,
		label,
		text,
		hint = label,
		href,
		id = uid,
		kind = 'normal',
		type = 'button',
		pressed,
		disabled = false,
		locked = false,
		busy = false,
		onclick
	}: Props = $props();

	const names = $derived(['button', 'icon-button', kind, { busy, texted: text }]);

	function click() {
		if (!busy && !locked) onclick?.();
	}
</script>

{#snippet content()}
	<span class="button-label">
		<Icon size="1.125rem" />{#if text}<span class="button-text">{text}</span>{/if}
	</span>
	{#if busy}<span class="spinner" aria-hidden="true"></span>{/if}
{/snippet}

<Tooltip.Root ignoreNonKeyboardFocus>
	<Tooltip.Trigger {id} {disabled}>
		{#snippet child({ props })}
			{#if href}
				<a {...props} type={undefined} {href} class={names} aria-label={label}>
					{@render content()}
				</a>
			{:else}
				<button
					{...mergeProps(props, { onclick: click })}
					{type}
					class={names}
					aria-label={label}
					aria-pressed={pressed}
					aria-disabled={busy || locked || undefined}
					{disabled}
				>
					{@render content()}
				</button>
			{/if}
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Portal>
		<Tooltip.Content
			class="tooltip"
			sideOffset={6}
			collisionPadding={8}
			escapeKeydownBehavior="defer-otherwise-close"
		>
			{hint}
		</Tooltip.Content>
	</Tooltip.Portal>
</Tooltip.Root>
