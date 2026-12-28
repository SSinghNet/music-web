<script lang="ts">
	import { ArtistEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}<ArtistEditor id={params.id} />{/key}
