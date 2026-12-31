<script lang="ts">
	import { AdminToggle, SiteFooter, SiteHeader } from '#lib/components/site/index.ts';
	import Sample from './Sample.svelte';

	const folder = 'site';

	let on = $state(true);
</script>

<Sample {folder} name="AdminToggle"><AdminToggle bind:on /></Sample>

<Sample {folder} name="SiteHeader"><SiteHeader /></Sample>

<Sample {folder} name="SiteFooter"><SiteFooter /></Sample>
