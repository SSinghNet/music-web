import type { MusicBrainzReference } from '#lib/api/admin.ts';

export const lookupWaiting =
	'Looking it up in MusicBrainz. This can take 30 seconds. Stay on this page.';

export const busyMessage = 'MusicBrainz could not be asked. It is often busy. Try again.';

export const referenceFields = {
	musicbrainz: 'The MusicBrainz release',
	'musicbrainz.release_group_id': 'Release group ID',
	'musicbrainz.edition_id': 'Edition ID',
	'musicbrainz.recording_id': 'Recording ID'
};

export function emptyReference(): MusicBrainzReference {
	return { release_group_id: '', edition_id: '', recording_id: '' };
}
