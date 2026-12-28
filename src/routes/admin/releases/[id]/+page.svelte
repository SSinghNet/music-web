<script lang="ts">
	import { ReleaseEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}<ReleaseEditor id={params.id} />{/key}
