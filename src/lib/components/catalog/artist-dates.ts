import type { Artist } from '#lib/api/catalog.ts';
import { formatDate } from '#lib/format.ts';

type Words = { began: string; ended: string };

const life: Words = { began: 'Born', ended: 'Died' };
const time: Words = { began: 'Formed', ended: 'Disbanded' };
const either: Words = { began: 'Born or formed', ended: 'Died or disbanded' };

const words: Partial<Record<Artist['type'], Words>> = {
	ARTIST_TYPE_PERSON: life,
	ARTIST_TYPE_GROUP: time,
	ARTIST_TYPE_ORCHESTRA: time,
	ARTIST_TYPE_CHOIR: time
};

export function artistDates(artist: Pick<Artist, 'type' | 'begin_date' | 'end_date'>): string[] {
	const { began, ended } = words[artist.type] ?? either;
	const from = formatDate(artist.begin_date);
	const to = formatDate(artist.end_date);
	return [from && `${began} ${from}`, to && `${ended} ${to}`].filter(Boolean);
}
