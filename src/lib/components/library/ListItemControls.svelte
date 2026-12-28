<script lang="ts">
	import { Button, Cluster, TextField } from '#lib/components/ui/index.ts';

	type Props = {
		id: string;
		title: string;
		position: number;
		last: number;
		onmove: (position: number, control: string) => void;
		onremove: () => void;
	};

	let { id, title, position, last, onmove, onremove }: Props = $props();

	let wanted = $derived<number | null>(position);
</script>

<div {id}>
	<Cluster>
		<Button
			id="{id}-up"
			aria-label="Move {title} up"
			disabled={position <= 1}
			onclick={() => onmove(position - 1, `${id}-up`)}
		>
			Up
		</Button>
		<Button
			id="{id}-down"
			aria-label="Move {title} down"
			disabled={position >= last}
			onclick={() => onmove(position + 1, `${id}-down`)}
		>
			Down
		</Button>
		<Button id="{id}-remove" aria-label="Remove {title}" onclick={onremove}>Remove</Button>
	</Cluster>
	<form
		aria-label="Move {title}"
		onsubmit={(event) => {
			event.preventDefault();
			if (wanted !== null) onmove(wanted, `${id}-position`);
		}}
	>
		<Cluster>
			<TextField
				id="{id}-position"
				label="Move to position"
				name="position"
				type="number"
				min={1}
				max={last}
				step={1}
				required
				bind:value={wanted}
			/>
			<Button type="submit" aria-label="Move {title} to this position">Move</Button>
		</Cluster>
	</form>
</div>
