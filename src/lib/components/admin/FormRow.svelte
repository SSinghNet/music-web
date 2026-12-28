<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = { legend?: string; children: Snippet; actions: Snippet };

	let { legend, children, actions }: Props = $props();
</script>

<svelte:element this={legend ? 'fieldset' : 'div'} class={['form-row', { unlabelled: !legend }]}>
	{#if legend}<legend>{legend}</legend>{/if}
	<div class="line">
		<div class="fields">{@render children()}</div>
		<div class="actions">{@render actions()}</div>
	</div>
</svelte:element>

<style>
	.form-row {
		min-inline-size: 0;
	}

	.line {
		display: flex;
		align-items: end;
		gap: var(--space-small);
	}

	.fields {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-small);
		min-inline-size: 0;
	}

	.fields :global(.field) {
		flex: 1 1 var(--admin-field-width);
		max-inline-size: none;
	}

	.unlabelled :global(.field-label) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.unlabelled .fields :global(.field + .field) {
		flex: 0 1 var(--field-number-width);
	}

	.actions {
		display: flex;
		flex: none;
		gap: calc(var(--space-small) / 2);
	}
</style>
