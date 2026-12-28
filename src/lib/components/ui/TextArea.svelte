<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	type Props = Omit<HTMLTextareaAttributes, 'value' | 'name'> & {
		label: string;
		name: string;
		value: string;
	};

	const uid = $props.id();

	let { label, name, value = $bindable(), id = uid, ...rest }: Props = $props();
</script>

<div class="field">
	<label class="field-label" for={id}>{label}</label>
	<textarea {...rest} class={['field-control', rest.class]} {id} {name} bind:value></textarea>
</div>

<style>
	textarea {
		min-block-size: var(--text-area-size);
		resize: vertical;
	}
</style>
