<script lang="ts">
	let { size = 'medium' }: { size?: 'short' | 'medium' | 'long' | 'full' } = $props();
</script>

<span class={['blank-text', size]} aria-hidden="true"></span>

<style>
	.blank-text {
		display: inline-block;
		inline-size: var(--blank-medium);
		max-inline-size: 100%;
		block-size: 1lh;
		vertical-align: top;
	}

	.blank-text::before {
		display: block;
		block-size: var(--blank-text-size);
		margin-block: calc((1lh - var(--blank-text-size)) / 2);
		border-radius: var(--card-radius);
		background: var(--blank-background);
		animation: var(--blank-animation);
		content: '';
	}

	.short {
		inline-size: var(--blank-short);
	}

	.long {
		inline-size: var(--blank-long);
	}

	.full {
		inline-size: 100%;
	}
</style>
