import { tick } from 'svelte';

export async function focusList(list: HTMLElement | undefined) {
	await tick();
	if (!list) return;
	list.tabIndex = -1;
	list.focus({ preventScroll: true });
	if (list.getBoundingClientRect().top < 0) list.scrollIntoView();
}
