export function sourceColor(source: string): string {
	const name = source.toLowerCase().replace(/[^a-z0-9]+/g, '-');
	return `var(--source-${name}-background, var(--source-other-background))`;
}
