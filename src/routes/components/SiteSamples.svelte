<script lang="ts">
	import { SiteFooter, SiteHeader } from '#lib/components/site/index.ts';
	import Sample from './Sample.svelte';

	const folder = 'site';
</script>

<Sample {folder} name="SiteHeader"><SiteHeader /></Sample>

<Sample {folder} name="SiteFooter"><SiteFooter /></Sample>
