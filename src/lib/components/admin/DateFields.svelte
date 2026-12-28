<script lang="ts">
	import { Cluster, TextField } from '#lib/components/ui/index.ts';
	import type { DateDraft } from './dates.ts';

	type Props = { legend: string; name: string; date: DateDraft };

	let { legend, name, date = $bindable() }: Props = $props();
</script>

<fieldset>
	<legend>{legend}</legend>
	<Cluster>
		<TextField
			label="Year"
			name="{name}_year"
			type="number"
			min={1}
			max={9999}
			step={1}
			bind:value={date.year}
		/>
		<TextField
			label="Month"
			name="{name}_month"
			type="number"
			min={1}
			max={12}
			step={1}
			bind:value={date.month}
		/>
		<TextField
			label="Day"
			name="{name}_day"
			type="number"
			min={1}
			max={31}
			step={1}
			bind:value={date.day}
		/>
	</Cluster>
</fieldset>
