<script lang="ts">
	let { count = 1 }: { count?: number } = $props();
</script>

<div class="blank-buttons blank-group">
	{#each { length: count }, index (index)}<span></span>{/each}
</div>

<style>
	.blank-buttons {
		display: flex;
		gap: var(--space-small);
	}

	span {
		inline-size: var(--button-size);
		block-size: var(--button-size);
		border-radius: var(--card-radius);
		background: var(--blank-background);
	}
</style>
