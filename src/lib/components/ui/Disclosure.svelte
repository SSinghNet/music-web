<script lang="ts">
	import { Collapsible } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import Heading from './Heading.svelte';

	type Props = {
		title: string;
		level: 2 | 3 | 4;
		open?: boolean;
		children: Snippet;
	};

	let { title, level, open = $bindable(false), children }: Props = $props();
</script>

<Collapsible.Root class="disclosure" bind:open>
	<Heading {level}>
		<Collapsible.Trigger class="disclosure-trigger">
			<span class="disclosure-mark" aria-hidden="true"></span>{title}
		</Collapsible.Trigger>
	</Heading>
	<Collapsible.Content class="disclosure-content" hiddenUntilFound>
		{@render children()}
	</Collapsible.Content>
</Collapsible.Root>
