<script lang="ts">
	import { Checkbox } from 'bits-ui';

	type Props = {
		label: string;
		name: string;
		value?: string;
		checked: boolean;
		required?: boolean;
		disabled?: boolean;
		id?: string;
		onchange?: () => void;
	};

	const uid = $props.id();

	let { label, checked = $bindable(), id = uid, onchange, ...rest }: Props = $props();
</script>

<span class="checkbox-field">
	<Checkbox.Root {...rest} class="checkbox" {id} bind:checked onCheckedChange={() => onchange?.()}>
		<span class="checkbox-mark" aria-hidden="true"></span>
	</Checkbox.Root>
	<label class="checkbox-label" for={id}>{label}</label>
</span>
