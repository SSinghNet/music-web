<script lang="ts">
	import { UserEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}<UserEditor id={params.id} />{/key}
