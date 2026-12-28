<script lang="ts">
	import { Avatar } from 'bits-ui';

	let { src, alt, name }: { src: string; alt: string; name: string } = $props();

	const initial = $derived([...name.trim()][0]?.toUpperCase() ?? '');
</script>

<Avatar.Root class="avatar">
	<Avatar.Image class="avatar-image" src={src || undefined} {alt} />
	<Avatar.Fallback class="avatar-fallback" aria-hidden="true">{initial}</Avatar.Fallback>
</Avatar.Root>
