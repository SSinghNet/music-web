import type { PartialDate } from '#lib/api/catalog.ts';

export type DateDraft = { year: number | null; month: number | null; day: number | null };

export function dateDraft(date: PartialDate | undefined): DateDraft {
	return { year: date?.year || null, month: date?.month || null, day: date?.day || null };
}

export function dateFrom(draft: DateDraft): PartialDate {
	return { year: draft.year ?? 0, month: draft.month ?? 0, day: draft.day ?? 0 };
}
