<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import type { Snippet } from 'svelte';

	type Props = { children: Snippet } & (
		{ href: string; current?: boolean } | { onselect: () => void; disabled?: boolean }
	);

	let { children: content, ...target }: Props = $props();
</script>

{#if 'href' in target}
	<DropdownMenu.Item class="menu-item">
		{#snippet child({ props })}
			<a {...props} href={target.href} aria-current={target.current ? 'page' : undefined}>
				{@render content()}
			</a>
		{/snippet}
	</DropdownMenu.Item>
{:else}
	<DropdownMenu.Item class="menu-item" disabled={target.disabled} onSelect={target.onselect}>
		{@render content()}
	</DropdownMenu.Item>
{/if}
