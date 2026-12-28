<script lang="ts">
	import type { ReleaseSummary } from '#lib/api/catalog.ts';
	import type { Review } from '#lib/api/library.ts';
	import { Dialog } from '#lib/components/ui/index.ts';
	import ReleaseDetails from './ReleaseDetails.svelte';

	type Props = {
		id?: string;
		release: ReleaseSummary;
		review?: Review;
		reviewed?: boolean;
		onchange?: () => void;
	};

	let { id, release, review, reviewed = true, onchange }: Props = $props();

	let button = $state<HTMLButtonElement>();
	let open = $state(false);
	let changed = false;

	const label = $derived(`${reviewed ? 'Reviewed' : 'Listened'}: details of ${release.title}`);

	function noteChange() {
		if (open) changed = true;
		else onchange?.();
	}

	function setOpen(value: boolean) {
		open = value;
		if (value || !changed) return;
		changed = false;
		onchange?.();
	}
</script>

<button
	bind:this={button}
	{id}
	type="button"
	class={['check', { reviewed }]}
	aria-label={label}
	aria-haspopup="dialog"
	title={reviewed ? 'Reviewed' : 'Listened'}
	onclick={() => setOpen(true)}
>
	<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" /></svg>
</button>

<Dialog bind:open={() => open, setOpen} title={release.title} returnFocus={() => button}>
	<ReleaseDetails {release} {review} onchange={noteChange} />
</Dialog>

<style>
	.check {
		display: grid;
		flex: none;
		place-items: center;
		box-sizing: border-box;
		inline-size: var(--check-size);
		block-size: var(--check-size);
		border: var(--check-border);
		border-radius: 50%;
		padding: 0;
		background: none;
		color: inherit;
		cursor: pointer;
	}

	.reviewed {
		border-color: transparent;
		background: var(--badge-background);
		color: var(--badge-text);
	}

	svg {
		inline-size: 70%;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
