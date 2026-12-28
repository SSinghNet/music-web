<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import Cluster from './Cluster.svelte';

	type Props = Omit<HTMLTextareaAttributes, 'value' | 'name'> & {
		label: string;
		name: string;
		value: string;
	};

	const uid = $props.id();

	let { label, name, value = $bindable(), id = uid, ...rest }: Props = $props();
</script>

<Cluster class="field">
	<label class="field-label" for={id}>{label}</label>
	<textarea {...rest} class={['field-control', rest.class]} {id} {name} bind:value></textarea>
</Cluster>
