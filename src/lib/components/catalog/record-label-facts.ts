import type { Link, RecordLabelDetails } from '#lib/api/catalog.ts';
import { formatDate } from '#lib/format.ts';

export function recordLabelDates(
	details: Pick<RecordLabelDetails, 'begin_date' | 'end_date' | 'ended'>
): string[] {
	const from = formatDate(details.begin_date);
	const to = formatDate(details.end_date);
	return [from && `Founded ${from}`, to ? `Closed ${to}` : details.ended && 'Closed'].filter(
		(text): text is string => Boolean(text)
	);
}

export function recordLabelLinks(links: Link[]): Link[] {
	const official = (link: Link) => link.type === 'official site';
	return [
		...links.filter(official),
		...links.filter((link) => !official(link) && link.type !== 'logo')
	];
}
