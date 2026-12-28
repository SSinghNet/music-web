<script lang="ts">
	import { retryEscalated } from '#lib/api/admin-pending.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { CheckboxGroup, Message, Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';

	type Props = { sources: string[]; onretried: () => Promise<void> };

	let { sources, onretried }: Props = $props();

	let chosen = $state<string[]>([]);
	let retried = $state<number>();

	async function retry() {
		retried = undefined;
		retried = await retryEscalated(chosen);
		await onretried();
	}
</script>

<Stack>
	<ActionForm
		label="Retry escalated releases"
		submitLabel={chosen.length > 0 ? 'Retry all from the chosen sources' : 'Retry all'}
		action={retry}
	>
		<p>
			This tries every escalated unmatched release again, whatever the filters above say. Choose
			sources to retry only those.
		</p>
		<CheckboxGroup
			legend="Only from"
			name="retry_source"
			options={sources.map((value) => ({ value, label: value }))}
			bind:values={chosen}
		/>
	</ActionForm>
	<Message>
		{retried === undefined ? '' : `Releases to be tried again: ${formatNumber(retried)}`}
	</Message>
</Stack>
