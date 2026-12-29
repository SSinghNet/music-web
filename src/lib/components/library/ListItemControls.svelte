<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import Hash from '@lucide/svelte/icons/hash';
	import X from '@lucide/svelte/icons/x';
	import { Button, Dialog, IconButton, Stack, TextField } from '#lib/components/ui/index.ts';

	type Props = {
		id: string;
		title: string;
		position: number;
		last: number;
		onmove: (position: number, control: string) => void;
		onremove: () => void;
	};

	let { id, title, position, last, onmove, onremove }: Props = $props();

	let moving = $state(false);
	let wanted = $derived<number | null>(position);

	const mover = $derived(`${id}-position`);

	function open() {
		wanted = position;
		moving = true;
	}
</script>

<div {id} class="controls">
	<IconButton
		id="{id}-up"
		icon={ArrowUp}
		label="Move {title} up"
		hint="Move up"
		kind="quiet"
		disabled={position <= 1}
		onclick={() => onmove(position - 1, `${id}-up`)}
	/>
	<IconButton
		id="{id}-down"
		icon={ArrowDown}
		label="Move {title} down"
		hint="Move down"
		kind="quiet"
		disabled={position >= last}
		onclick={() => onmove(position + 1, `${id}-down`)}
	/>
	<IconButton
		id={mover}
		icon={Hash}
		label="Move {title} to a position"
		hint="Move to a position"
		kind="quiet"
		disabled={last <= 1}
		onclick={open}
	/>
	<IconButton
		id="{id}-remove"
		icon={X}
		label="Remove {title}"
		hint="Remove"
		kind="quiet"
		onclick={onremove}
	/>
</div>
<Dialog title="Move {title}" bind:open={moving} returnFocus={() => document.getElementById(mover)}>
	<form
		aria-label="Move {title}"
		onsubmit={(event) => {
			event.preventDefault();
			if (wanted === null) return;
			moving = false;
			if (wanted !== position) onmove(wanted, mover);
		}}
	>
		<Stack>
			<TextField
				label="Position, 1 to {last}"
				name="position"
				type="number"
				min={1}
				max={last}
				step={1}
				required
				bind:value={wanted}
			/>
			<div><Button type="submit" kind="primary">Move</Button></div>
		</Stack>
	</form>
</Dialog>

<style>
	.controls {
		display: flex;
		flex-wrap: wrap;
	}

	@media (max-width: 40rem) {
		.controls {
			display: grid;
			flex: 1;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			margin-inline: calc(-1 * var(--card-padding) + 1px);
		}

		.controls :global(.icon-button) {
			inline-size: 100%;
		}
	}
</style>
