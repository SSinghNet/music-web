<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Cluster from './Cluster.svelte';

	type Props = Omit<HTMLInputAttributes, 'type' | 'value' | 'files' | 'name'> & {
		label: string;
		name: string;
		files?: FileList;
	};

	const uid = $props.id();

	let { label, name, files = $bindable(), id = uid, ...rest }: Props = $props();
</script>

<Cluster class="field">
	<label class="field-label" for={id}>{label}</label>
	<input {...rest} class={['field-control', rest.class]} {id} {name} type="file" bind:files />
</Cluster>
