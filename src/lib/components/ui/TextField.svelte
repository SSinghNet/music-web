<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Cluster from './Cluster.svelte';

	type TextValue = { type?: 'text' | 'search' | 'password' | 'url'; value: string };
	type NumberValue = { type: 'number'; value: number | null };
	type Props = Omit<HTMLInputAttributes, 'type' | 'value' | 'name'> & {
		label: string;
		name: string;
	} & (TextValue | NumberValue);

	const uid = $props.id();

	let { label, name, value = $bindable(), type = 'text', id = uid, ...rest }: Props = $props();
</script>

<Cluster class="field">
	<label class="field-label" for={id}>{label}</label>
	<input {...rest} class={['field-control', rest.class]} {id} {name} {type} bind:value />
</Cluster>
