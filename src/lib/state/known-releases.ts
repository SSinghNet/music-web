import type { NewMusicMention, Release, ReleaseSummary } from '#lib/api/catalog.ts';

const most = 300;
const known = new Map<string, Release>();

export function rememberRelease(release: ReleaseSummary, mentions: NewMusicMention[] = []) {
	const new_music = mentions.length > 0 ? mentions : (known.get(release.id)?.new_music ?? []);
	known.delete(release.id);
	known.set(release.id, {
		...release,
		tags: release.tags ?? [],
		secondary_types: [],
		record_labels: [],
		links: [],
		media: [],
		other_editions: [],
		new_music
	});
	if (known.size > most) known.delete([...known.keys()][0]);
}

export function knownRelease(id: string): Release | undefined {
	return known.get(id);
}
