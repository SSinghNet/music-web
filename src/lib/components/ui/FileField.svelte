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

<Cluster>
	<label for={id}>{label}</label>
	<input {...rest} {id} {name} type="file" bind:files />
</Cluster>
