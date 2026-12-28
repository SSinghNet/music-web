<script lang="ts">
	import { resolve } from '$app/paths';
	import { dismissPending, retryPending, type PendingItem } from '#lib/api/admin-pending.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { Cluster, Stack } from '#lib/components/ui/index.ts';
	import { formatMoment } from './moment.ts';
	import { isOpen, kindLabel, pendingArtists, pendingTitle, statusLabel } from './pending.ts';

	type Props = { item: PendingItem; onchange: () => Promise<void> };

	let { item, onchange }: Props = $props();

	const title = $derived(pendingTitle(item));
	const artists = $derived(pendingArtists(item));
</script>

<Stack as="article">
	<div>
		<div><a href={resolve('/admin/pending/[id]', { id: item.id })}>{title}</a></div>
		{#if artists}<div>{artists}</div>{/if}
		<div>{kindLabel(item.kind)}, {statusLabel(item.status).toLowerCase()}</div>
		{#if item.source}<div>{item.source}</div>{/if}
		<div>Tries: {item.retry_count}</div>
		{#if item.next_retry_at}<div>Next try: {formatMoment(item.next_retry_at)}</div>{/if}
		<div>Created {formatMoment(item.created_at)}</div>
	</div>
	{#if isOpen(item)}
		<Cluster>
			<ActionButton
				label="Retry {title}"
				action={async () => {
					await retryPending(item.id);
					await onchange();
				}}
			>
				Retry
			</ActionButton>
			<ActionButton
				label="Dismiss {title}"
				question="Dismiss {title}? This cannot be undone."
				action={async () => {
					await dismissPending(item.id);
					await onchange();
				}}
			>
				Dismiss
			</ActionButton>
		</Cluster>
	{/if}
</Stack>
