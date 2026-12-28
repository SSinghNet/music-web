<script lang="ts">
	import Checkbox from './Checkbox.svelte';
	import Cluster from './Cluster.svelte';
	import type { Option } from './options.ts';

	type Props = {
		legend: string;
		name: string;
		values: string[];
		options: Option[];
		rows?: boolean;
		onchange?: () => void;
	};

	let { legend, name, values = $bindable(), options, rows = false, onchange }: Props = $props();

	function toggle(value: string, checked: boolean) {
		const others = values.filter((selected) => selected !== value);
		values = checked ? [...others, value] : others;
		onchange?.();
	}
</script>

<fieldset class={['group', { rows }]}>
	<legend class="group-label">{legend}</legend>
	<Cluster>
		{#each options as { value, label, disabled, color } (value)}
			<span class={['choice', { colored: color }]} style:--choice-color={color}>
				<Checkbox
					{label}
					{name}
					{value}
					{disabled}
					bind:checked={() => values.includes(value), (checked) => toggle(value, checked)}
				/>
			</span>
		{/each}
	</Cluster>
</fieldset>
