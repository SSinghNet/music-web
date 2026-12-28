<script lang="ts">
	import { PendingEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}<PendingEditor id={params.id} />{/key}
