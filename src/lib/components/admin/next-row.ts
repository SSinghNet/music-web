import { restoreFocus } from '#lib/components/library/focus.ts';

const prefix = 'row-';

export function rowId(id: string): string {
	return prefix + id;
}

export function nextRowFocus(id: string): () => Promise<void> {
	const row = document.getElementById(rowId(id))?.closest('li');
	const region = row?.closest('section') ?? undefined;
	const others = [row?.nextElementSibling, row?.previousElementSibling].flatMap((other) => {
		const found = other?.querySelector(`[id^="${prefix}"]`);
		return found ? [found.id] : [];
	});
	return async () => {
		if (region) region.tabIndex = -1;
		await restoreFocus([rowId(id), ...others], region);
	};
}
