<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { createList, deleteList, updateList, type List } from '#lib/api/library.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Dialog, IconButton, TextArea, TextField } from '#lib/components/ui/index.ts';

	type Props = {
		list?: List;
		message?: string;
		onsave: (list: List) => unknown;
		ondelete?: () => Promise<void>;
	};

	let { list, message = $bindable(''), onsave, ondelete }: Props = $props();

	const uid = $props.id();

	let open = $state(false);
	let name = $derived(list?.name ?? '');
	let description = $derived(list?.description ?? '');

	const label = $derived(list ? 'Edit list' : 'New list');

	async function save() {
		const saved = list
			? await updateList(list.id, name, description)
			: await createList(name, description);
		await onsave(saved);
		if (!list) {
			name = '';
			description = '';
		}
		message = list ? 'List saved.' : 'List created.';
		open = false;
	}

	async function remove() {
		if (!list) return;
		await deleteList(list.id);
		await ondelete?.();
	}
</script>

<IconButton
	id={uid}
	icon={list ? Pencil : Plus}
	{label}
	text={list ? 'Edit' : 'New list'}
	onclick={() => {
		message = '';
		open = true;
	}}
/>
<Dialog title={label} bind:open returnFocus={() => document.getElementById(uid)}>
	<ActionForm
		{label}
		submitLabel={list ? 'Save list' : 'Create list'}
		action={save}
		fields={{ name: 'Name', description: 'Description' }}
	>
		<TextField label="Name" name="name" required bind:value={name} />
		<TextArea label="Description (optional)" name="description" bind:value={description} />
		{#snippet actions()}
			{#if list && ondelete}
				<ActionButton
					icon={Trash2}
					label="Delete list"
					kind="quiet"
					question="Delete this list?"
					action={remove}
				/>
			{/if}
		{/snippet}
	</ActionForm>
</Dialog>
