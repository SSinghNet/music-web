<script lang="ts">
	import Checkbox from './Checkbox.svelte';
	import Cluster from './Cluster.svelte';
	import type { Option } from './options.ts';

	type Props = {
		legend: string;
		name: string;
		values: string[];
		options: Option[];
		chips?: boolean;
		onchange?: () => void;
	};

	let { legend, name, values = $bindable(), options, chips = false, onchange }: Props = $props();

	function toggle(value: string, checked: boolean) {
		const others = values.filter((selected) => selected !== value);
		values = checked ? [...others, value] : others;
		onchange?.();
	}
</script>

<fieldset class={['group', { chips }]}>
	<legend class="group-label">{legend}</legend>
	<Cluster>
		{#each options as { value, label, disabled } (value)}
			<Checkbox
				{label}
				{name}
				{value}
				{disabled}
				bind:checked={() => values.includes(value), (checked) => toggle(value, checked)}
			/>
		{/each}
	</Cluster>
</fieldset>
