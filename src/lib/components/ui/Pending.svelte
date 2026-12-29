<script lang="ts">
	import type { Snippet } from 'svelte';
	import Waiting from './Waiting.svelte';

	let { tall = false, children }: { tall?: boolean; children: Snippet } = $props();
</script>

<div class={['pending', { tall }]}>
	<div class="spoken"><Waiting /></div>
	<div inert aria-hidden="true">{@render children()}</div>
</div>

<style>
	.pending {
		position: relative;
		min-inline-size: 0;
	}

	.tall {
		min-block-size: 100dvh;
	}

	.spoken {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
