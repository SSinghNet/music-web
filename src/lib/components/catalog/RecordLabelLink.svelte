<script lang="ts">
	import { resolve } from '$app/paths';

	let { label }: { label: { id: string; name: string } } = $props();
</script>

<a href={resolve('/labels/[id]', { id: label.id })}>{label.name}</a>
