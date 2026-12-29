<script lang="ts">
	import BlankText from './BlankText.svelte';

	let { counts, range = false }: { counts: number[]; range?: boolean } = $props();
</script>

<div class="groups blank-group">
	{#each counts as count, index (index)}
		<div>
			<div class="name"><BlankText size="short" /></div>
			<div class="choices">
				{#each { length: count }, choice (choice)}
					<div class="choice"><BlankText /></div>
				{/each}
			</div>
		</div>
	{/each}
	{#if range}
		<div>
			<div class="label"><BlankText size="short" /></div>
			<div class="slider"><BlankText size="full" /></div>
		</div>
	{/if}
</div>

<style>
	.groups {
		display: grid;
		gap: var(--filter-group-gap);
	}

	.name,
	.label {
		font-size: var(--font-size-small);
	}

	.name {
		margin-block-end: var(--field-gap);
	}

	.choices {
		display: grid;
		gap: var(--choice-gap);
	}

	.choice,
	.slider {
		display: flex;
		align-items: center;
	}

	.choice {
		block-size: var(--choice-size);
		padding-inline-start: var(--choice-indent);
	}

	.slider {
		block-size: var(--button-size);
	}
</style>
