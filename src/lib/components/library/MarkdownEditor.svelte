<script lang="ts">
	import Bold from '@lucide/svelte/icons/bold';
	import Eye from '@lucide/svelte/icons/eye';
	import Italic from '@lucide/svelte/icons/italic';
	import Link from '@lucide/svelte/icons/link';
	import List from '@lucide/svelte/icons/list';
	import ListOrdered from '@lucide/svelte/icons/list-ordered';
	import Quote from '@lucide/svelte/icons/quote';
	import { IconButton } from '#lib/components/ui/index.ts';
	import { applyStyle, continueLine, type Edit, type Style } from '#lib/markdown-edit.ts';
	import ReviewText from './ReviewText.svelte';

	type Props = { label: string; name: string; value: string };

	let { label, name, value = $bindable() }: Props = $props();

	const uid = $props.id();
	const styles = [
		{ style: 'bold', label: 'Bold', icon: Bold },
		{ style: 'italic', label: 'Italic', icon: Italic },
		{ style: 'link', label: 'Link', icon: Link },
		{ style: 'quote', label: 'Quote', icon: Quote },
		{ style: 'list', label: 'List', icon: List },
		{ style: 'numbers', label: 'Numbered list', icon: ListOrdered }
	] as const;
	const shortcuts: Record<string, Style> = { b: 'bold', i: 'italic', k: 'link' };

	let area = $state<HTMLTextAreaElement>();
	let preview = $state(false);

	function change({ from, to, insert, start, end }: Edit) {
		if (!area) return;
		area.focus();
		area.setSelectionRange(from, to);
		const typed = document.execCommand(insert ? 'insertText' : 'delete', false, insert);
		if (!typed) area.setRangeText(insert, from, to);
		value = area.value;
		area.setSelectionRange(start, end);
	}

	function use(style: Style) {
		if (area) change(applyStyle(area.value, area.selectionStart, area.selectionEnd, style));
	}

	function press(event: KeyboardEvent) {
		if (event.isComposing || event.altKey || event.shiftKey || !area) return;
		if (event.metaKey || event.ctrlKey) {
			const style = shortcuts[event.key.toLowerCase()];
			if (!style) return;
			event.preventDefault();
			use(style);
		} else if (event.key === 'Enter' && area.selectionStart === area.selectionEnd) {
			const edit = continueLine(area.value, area.selectionStart);
			if (!edit) return;
			event.preventDefault();
			change(edit);
		}
	}
</script>

<div class="field">
	<label class="field-label" for={uid}>{label}</label>
	<div class="editor">
		<div class="tools" role="group" aria-label="Formatting">
			{#each styles as { style, label, icon } (style)}
				<IconButton {icon} {label} kind="quiet" disabled={preview} onclick={() => use(style)} />
			{/each}
			<span class="preview-toggle">
				<IconButton
					icon={Eye}
					label="Preview"
					kind="quiet"
					pressed={preview}
					onclick={() => (preview = !preview)}
				/>
			</span>
		</div>
		<textarea bind:this={area} id={uid} {name} hidden={preview} onkeydown={press} bind:value
		></textarea>
		{#if preview}
			<div class="preview" role="region" aria-label="Preview">
				{#if value.trim()}<ReviewText markdown={value} />{:else}<p>Nothing written yet.</p>{/if}
			</div>
		{/if}
	</div>
</div>

<style>
	.field.field {
		max-inline-size: none;
	}

	.editor {
		border: var(--field-border);
		border-radius: var(--card-radius);
		background: var(--field-background);
		overflow: hidden;
	}

	.editor:has(textarea:focus-visible) {
		outline: var(--button-focus-outline);
		outline-offset: 2px;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		border-block-end: var(--row-border);
		padding: var(--editor-tools-padding);
	}

	.preview-toggle {
		margin-inline-start: auto;
	}

	textarea,
	.preview {
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: var(--editor-size);
		padding: var(--space-medium);
		line-height: var(--reading-line-height);
	}

	textarea {
		display: block;
		border: 0;
		background: none;
		color: var(--color-text);
		font: inherit;
		line-height: var(--reading-line-height);
		resize: vertical;
	}

	textarea[hidden] {
		display: none;
	}

	textarea:focus-visible {
		outline: none;
	}

	.preview > :global(:first-child),
	.preview :global(div > :first-child) {
		margin-block-start: 0;
	}
</style>
