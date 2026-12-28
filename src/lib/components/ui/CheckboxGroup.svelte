<script lang="ts">
	import Cluster from './Cluster.svelte';
	import type { Option } from './options.ts';

	type Props = {
		legend: string;
		name: string;
		values: string[];
		options: Option[];
		onchange?: () => void;
	};

	let { legend, name, values = $bindable(), options, onchange }: Props = $props();

	function toggle(value: string, checked: boolean) {
		const others = values.filter((selected) => selected !== value);
		values = checked ? [...others, value] : others;
		onchange?.();
	}
</script>

<fieldset>
	<legend>{legend}</legend>
	<Cluster>
		{#each options as option (option.value)}
			<label>
				<input
					type="checkbox"
					{name}
					value={option.value}
					checked={values.includes(option.value)}
					onchange={(event) => toggle(option.value, event.currentTarget.checked)}
				/>
				{option.label}
			</label>
		{/each}
	</Cluster>
</fieldset>
