<script lang="ts">
	import { deleteList, updateList, type List } from '#lib/api/library.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Heading, Stack, TextArea, TextField } from '#lib/components/ui/index.ts';

	type Props = {
		list: List;
		onupdate: (list: List) => void;
		ondelete: () => Promise<void>;
	};

	let { list, onupdate, ondelete }: Props = $props();

	let name = $derived(list.name);
	let description = $derived(list.description);
</script>

<section>
	<Heading level={2}>Edit list</Heading>
	<Stack>
		<ActionForm
			label="Edit list"
			submitLabel="Save list"
			doneMessage="List saved."
			action={async () => onupdate(await updateList(list.id, name, description))}
			fields={{ name: 'Name', description: 'Description' }}
		>
			<TextField label="Name" name="name" required bind:value={name} />
			<TextArea label="Description (optional)" name="description" bind:value={description} />
		</ActionForm>
		<div>
			<ActionButton
				question="Delete this list?"
				action={async () => {
					await deleteList(list.id);
					await ondelete();
				}}
			>
				Delete list
			</ActionButton>
		</div>
	</Stack>
</section>
