<script lang="ts">
	import { Button } from '#lib/components/ui/index.ts';

	let { chosen, open = $bindable() }: { chosen: number; open: boolean } = $props();
</script>

<div class="filter-toggle">
	<Button aria-haspopup="dialog" aria-expanded={open} onclick={() => (open = true)}>
		{chosen > 0 ? `Filters (${chosen})` : 'Filters'}
	</Button>
</div>

<style>
	.filter-toggle {
		display: none;
	}

	@media (max-width: 50rem), (max-height: 30rem) and (pointer: coarse) {
		.filter-toggle {
			display: block;
		}
	}
</style>
