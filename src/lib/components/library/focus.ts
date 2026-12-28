import { tick } from 'svelte';

const enabledControl = 'button:enabled, input:enabled';

export async function restoreFocus(ids: string[], fallback?: HTMLElement) {
	await tick();
	const active = document.activeElement;
	if (active && active !== document.body && !active.matches(':disabled')) return;
	for (const id of ids) {
		const element = document.getElementById(id);
		const target = element?.matches(enabledControl)
			? element
			: element?.querySelector<HTMLElement>(enabledControl);
		if (target) return target.focus();
	}
	fallback?.focus({ preventScroll: true });
}

export function neighbours<T extends { id: string }>(items: T[], id: string): string[] {
	const index = items.findIndex((item) => item.id === id);
	return [items[index + 1], items[index - 1]].flatMap((item) => (item ? [item.id] : []));
}
