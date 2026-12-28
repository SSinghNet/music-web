<script lang="ts">
	import { Combobox } from 'bits-ui';
	import Cluster from './Cluster.svelte';
	import type { Option } from './options.ts';

	type Props = {
		label: string;
		name?: string;
		value: string;
		options: Option[];
		required?: boolean;
		disabled?: boolean;
		id?: string;
		message?: string;
		onsearch?: (text: string) => void;
		onend?: () => void;
		onchange?: () => void;
	};

	const uid = $props.id();

	let {
		label,
		name,
		value = $bindable(),
		options,
		required = false,
		disabled = false,
		id = uid,
		message = '',
		onsearch,
		onend,
		onchange
	}: Props = $props();

	let input = $state<HTMLInputElement | null>(null);
	let wanted = $state(false);
	let typing = $state(false);
	let picked = $state.raw<Option>();

	const chosenLabel = $derived(
		(
			options.find((option) => option.value === value) ??
			(picked?.value === value ? picked : undefined)
		)?.label ?? ''
	);
	let text = $derived(chosenLabel);

	const offered = $derived(
		typing && !onsearch
			? options.filter((option) => option.label.toLowerCase().includes(text.trim().toLowerCase()))
			: options
	);
	const status = $derived(
		message || (typing && !onsearch && offered.length === 0 ? 'Nothing found.' : '')
	);

	$effect(() => {
		const missing = text !== chosenLabel || (required && value === '');
		input?.setCustomValidity(missing ? 'Choose one from the list.' : '');
	});

	function choose(next: string) {
		picked = options.find((option) => option.value === next);
		value = next;
		onchange?.();
	}

	function search(typed: string) {
		text = typed;
		typing = true;
		wanted = true;
		onsearch?.(typed);
	}

	function setOpen(open: boolean) {
		wanted = open;
		if (!open) settle();
	}

	function settle() {
		wanted = false;
		if (typing && text.trim() === '' && value !== '' && !options.some((it) => it.value === '')) {
			choose('');
		}
		typing = false;
		text = chosenLabel;
	}

	function showAll() {
		if (typing) return;
		input?.select();
		wanted = true;
	}

	function loadMoreAtEnd({ currentTarget: list }: { currentTarget: HTMLElement }) {
		if (list.scrollTop + list.clientHeight >= list.scrollHeight - 1) onend?.();
	}
</script>

<Cluster class="field">
	<label class="field-label" for={id}>{label}</label>
	<Combobox.Root
		type="single"
		{name}
		{disabled}
		allowDeselect={false}
		bind:value={() => value, choose}
		bind:open={() => wanted && offered.length > 0, setOpen}
	>
		<Combobox.Input
			{id}
			class="field-control combobox"
			autocomplete="off"
			aria-required={required}
			oninput={(event) => search(event.currentTarget.value)}
			onfocus={() => input?.select()}
			onclick={showAll}
			onblur={settle}
		>
			{#snippet child({ props })}<input {...props} value={text} bind:this={input} />{/snippet}
		</Combobox.Input>
		<Combobox.Trigger class="combobox-trigger" tabindex={-1} aria-label="Show options for {label}">
			<span class="select-mark" aria-hidden="true"></span>
		</Combobox.Trigger>
		<Combobox.Portal>
			<Combobox.Content
				class="popup"
				aria-label={label}
				onmousedown={(event) => event.preventDefault()}
			>
				<Combobox.Viewport class="popup-list" onscroll={loadMoreAtEnd}>
					{#each offered as option, index (option.value)}
						<Combobox.Item
							class="option"
							{...option}
							onHighlight={() => {
								if (index === offered.length - 1) onend?.();
							}}
						>
							{option.label}
						</Combobox.Item>
					{/each}
				</Combobox.Viewport>
			</Combobox.Content>
		</Combobox.Portal>
	</Combobox.Root>
	<span class="field-status" role="status">{status}</span>
</Cluster>
