import type { Option } from '#lib/components/ui/index.ts';
import { withChosen } from '#lib/filters.ts';

export function sourceColor(source: string): string {
	const name = source.toLowerCase().replace(/[^a-z0-9]+/g, '-');
	return `var(--source-${name}-background, var(--source-other-background))`;
}

export function sourceOptions(offered: string[], chosen: string[]): Option[] {
	return withChosen(offered, chosen).map((option) => ({
		...option,
		color: sourceColor(option.value)
	}));
}
