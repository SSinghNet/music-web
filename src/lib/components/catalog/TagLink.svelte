<script lang="ts">
	import { resolve } from '$app/paths';

	let { tag }: { tag: { id: string; name: string } } = $props();
</script>

<a href={resolve('/tags/[id]', { id: tag.id })}>{tag.name}</a>
