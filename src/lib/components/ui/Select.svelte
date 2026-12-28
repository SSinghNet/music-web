<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import Cluster from './Cluster.svelte';
	import type { Option } from './options.ts';

	type Props = Omit<HTMLSelectAttributes, 'value' | 'name' | 'multiple' | 'children'> & {
		label: string;
		name: string;
		value: string;
		options: Option[];
	};

	const uid = $props.id();

	let { label, name, value = $bindable(), options, id = uid, ...rest }: Props = $props();
</script>

<Cluster>
	<label for={id}>{label}</label>
	<select {...rest} {id} {name} bind:value>
		{#each options as option (option.value)}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>
</Cluster>
