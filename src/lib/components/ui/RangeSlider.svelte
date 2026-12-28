<script lang="ts">
	import { Slider } from 'bits-ui';

	type Props = {
		label: string;
		fromLabel: string;
		toLabel: string;
		min: number;
		max: number;
		from: number;
		to: number;
		onchange?: () => void;
	};

	let {
		label,
		fromLabel,
		toLabel,
		min,
		max,
		from = $bindable(),
		to = $bindable(),
		onchange
	}: Props = $props();

	const uid = $props.id();

	function change([start, end]: number[]) {
		from = start;
		to = end;
	}
</script>

<div class="range" role="group" aria-labelledby={uid}>
	<div class="range-top">
		<span class="field-label" id={uid}>{label}</span>
		<span class="range-values">{from === to ? from : `${from} – ${to}`}</span>
	</div>
	<Slider.Root
		type="multiple"
		class="slider"
		{min}
		{max}
		step={1}
		bind:value={() => [from, to], change}
		onValueCommit={() => onchange?.()}
	>
		<span class="slider-track"><Slider.Range class="slider-range" /></span>
		<Slider.Thumb index={0} class="slider-thumb" aria-label={fromLabel} />
		<Slider.Thumb index={1} class="slider-thumb" aria-label={toLabel} />
	</Slider.Root>
</div>
