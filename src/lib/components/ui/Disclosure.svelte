<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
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
			<ChevronRight size="1.125rem" aria-hidden="true" />{title}
		</Collapsible.Trigger>
	</Heading>
	<Collapsible.Content class="disclosure-content" hiddenUntilFound>
		{@render children()}
	</Collapsible.Content>
</Collapsible.Root>
