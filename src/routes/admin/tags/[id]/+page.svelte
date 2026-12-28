<script lang="ts">
	import { TagEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}<TagEditor id={params.id} />{/key}
