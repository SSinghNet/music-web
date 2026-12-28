import type { ImageCredit } from '#lib/api/catalog.ts';

export function photoCredit(credit: ImageCredit | undefined): string {
	return [credit?.author || 'Unknown author', credit?.license].filter(Boolean).join(', ');
}
