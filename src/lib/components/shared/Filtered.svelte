<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/index.ts';

	type Props = { chosen: number; filters: Snippet; children: Snippet };

	let { chosen, filters, children }: Props = $props();

	const uid = $props.id();

	let open = $state(false);
</script>

<div class="filtered">
	<div class="columns">
		<div class="side">
			<div class="toggle">
				<Button aria-expanded={open} aria-controls={uid} onclick={() => (open = !open)}>
					{chosen > 0 ? `Filters (${chosen})` : 'Filters'}
				</Button>
			</div>
			<div id={uid} class={['choices', { open }]}>{@render filters()}</div>
		</div>
		<div class="results">{@render children()}</div>
	</div>
</div>

<style>
	.filtered {
		container-type: inline-size;
	}

	.columns {
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		align-items: start;
		gap: var(--sidebar-gap);
	}

	.side {
		position: sticky;
		inset-block-start: var(--space-medium);
		max-block-size: calc(100vh - 2 * var(--space-medium));
		overflow-y: auto;
		margin: calc(-1 * var(--space-small));
		padding: var(--space-small);
	}

	.choices :global(.filters > :not(.button)) {
		inline-size: 100%;
	}

	.results {
		min-inline-size: 0;
	}

	.results > :global(:first-child > section:first-child > .heading) {
		margin-block-start: 0;
	}

	.toggle {
		display: none;
	}

	.choices :global(.filters) {
		flex-flow: column;
		align-items: start;
		gap: var(--filter-group-gap);
	}

	@container (max-width: 48rem) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-medium);
		}

		.side {
			position: static;
			max-block-size: none;
			overflow: visible;
		}

		.toggle {
			display: block;
		}

		.choices {
			margin-block-start: var(--space-small);
		}

		.choices:not(.open) {
			display: none;
		}
	}
</style>
