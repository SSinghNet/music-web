<script lang="ts">
	import { Select } from '#lib/components/ui/index.ts';
	import { metadataTypeOptions, releaseMetadataTypeOptions } from './metadata-type.ts';

	type Props = { value: string; name?: string; artists?: boolean; onchange: () => void };

	let { value = $bindable(), name = 'type', artists = false, onchange }: Props = $props();
</script>

<Select
	label="Type"
	{name}
	options={artists ? metadataTypeOptions : releaseMetadataTypeOptions}
	bind:value
	{onchange}
/>
