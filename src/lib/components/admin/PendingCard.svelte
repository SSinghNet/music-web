<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		dismissPending,
		restorePending,
		retryPending,
		type PendingItem
	} from '#lib/api/admin-pending.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { Cluster, Stack } from '#lib/components/ui/index.ts';
	import { nextRowFocus, rowId } from './next-row.ts';
	import { formatMoment } from '#lib/format.ts';
	import {
		isDismissed,
		isOpen,
		kindLabel,
		pendingArtists,
		pendingTitle,
		statusLabel
	} from './pending.ts';

	type Props = { item: PendingItem; onchange: () => Promise<void> };

	let { item, onchange }: Props = $props();

	const title = $derived(pendingTitle(item));
	const artists = $derived(pendingArtists(item));

	async function change(work: (id: string) => Promise<unknown>) {
		const focusNext = nextRowFocus(item.id);
		await work(item.id);
		await onchange();
		await focusNext();
	}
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
		<div id={rowId(item.id)}>
			<Cluster>
				<ActionButton label="Retry {title}" action={() => change(retryPending)}>Retry</ActionButton>
				<ActionButton
					label="Dismiss {title}"
					question="Dismiss {title}? You can restore it later."
					action={() => change(dismissPending)}
				>
					Dismiss
				</ActionButton>
			</Cluster>
		</div>
	{:else if isDismissed(item)}
		<div id={rowId(item.id)}>
			<ActionButton label="Restore {title}" action={() => change(restorePending)}>
				Restore
			</ActionButton>
		</div>
	{/if}
</Stack>
