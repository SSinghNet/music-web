import type { MediumEdit } from '#lib/api/admin-releases.ts';
import type { Medium } from '#lib/api/catalog.ts';
import { formatDuration } from '#lib/format.ts';

export type TrackDraft = { position: number; title: string; length: string };
export type MediumDraft = { position: number; tracks: TrackDraft[] };

export const lengthPattern = '([0-9]+:[0-5][0-9]|[0-9]+):[0-5][0-9]';

export function mediaDraft(media: Medium[]): MediumDraft[] {
	return media
		.filter(({ tracks }) => tracks.length > 0)
		.map(({ position, tracks }) => ({
			position,
			tracks: tracks.map((track) => ({
				position: track.position,
				title: track.title,
				length: formatDuration(track.duration)
			}))
		}));
}

export function lengthChange(stored: string | undefined, text: string): string | undefined {
	const length = text.trim();
	if (length === formatDuration(stored)) return undefined;
	const seconds = length.split(':').reduce((total, part) => total * 60 + Number(part), 0);
	return `${seconds}s`;
}

export function mediaChanges(media: Medium[], drafts: MediumDraft[]): MediumEdit[] {
	return drafts.flatMap((draft) => {
		const stored = media.find(({ position }) => position === draft.position)?.tracks ?? [];
		const tracks = draft.tracks.map(({ position, title, length }) => {
			const before = stored.find((track) => track.position === position);
			const duration = lengthChange(before?.duration, length);
			return {
				position,
				...(title === before?.title ? {} : { title }),
				...(duration === undefined ? {} : { duration })
			};
		});
		const changed = tracks.some(
			(track, index) => Object.keys(track).length > 1 || track.position !== stored[index]?.position
		);
		return changed ? [{ position: draft.position, tracks }] : [];
	});
}
