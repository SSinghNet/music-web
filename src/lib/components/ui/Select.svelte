<script lang="ts">
	import { Select } from 'bits-ui';
	import type { Option } from './options.ts';

	type Props = {
		label: string;
		name: string;
		value: string;
		options: Option[];
		required?: boolean;
		disabled?: boolean;
		inline?: boolean;
		id?: string;
		onchange?: () => void;
	};

	const uid = $props.id();

	let {
		label,
		value = $bindable(),
		options,
		inline = false,
		id = uid,
		onchange,
		...rest
	}: Props = $props();

	const shown = $derived(options.find((option) => option.value === value)?.label ?? value);
</script>

<div class={['field', { inline }]}>
	<label class="field-label" for={id}>{label}</label>
	<Select.Root
		{...rest}
		type="single"
		items={options}
		bind:value
		onValueChange={() => onchange?.()}
	>
		<Select.Trigger {id} class="field-control select">
			{shown}<span class="select-mark" aria-hidden="true"></span>
		</Select.Trigger>
		<Select.Portal>
			<Select.Content class="popup" align="start" collisionPadding={8} aria-label={label}>
				<Select.Viewport class="popup-list">
					{#each options as option (option.value)}
						<Select.Item class="option" {...option}>{option.label}</Select.Item>
					{/each}
				</Select.Viewport>
			</Select.Content>
		</Select.Portal>
	</Select.Root>
</div>
