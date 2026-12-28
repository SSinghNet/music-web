import { expect, it } from 'vitest';
import type { Medium } from '#lib/api/catalog.ts';
import { lengthChange, lengthPattern, mediaChanges, mediaDraft } from './tracks.ts';

const medium = (position: number, durations: string[]): Medium => ({
	position,
	format: 'CD',
	title: '',
	tracks: durations.map((duration, index) => ({
		position: index + 1,
		number: `A${index + 1}`,
		title: `Track ${index + 1}`,
		duration,
		artist_credits: [],
		recording_id: ''
	}))
});

const media = [medium(1, ['185.400s', '60s']), medium(2, []), medium(3, ['30s'])];

it('sends nothing when nothing changed, so exact lengths are kept', () => {
	expect(mediaChanges(media, mediaDraft(media))).toEqual([]);
});

it('lists every track of a changed medium by its present position', () => {
	const draft = mediaDraft(media);
	draft[0].tracks.reverse();
	draft[0].tracks[0].title = 'Now first';
	draft[0].tracks[1].length = '';
	expect(mediaChanges(media, draft)).toEqual([
		{
			position: 1,
			tracks: [
				{ position: 2, title: 'Now first' },
				{ position: 1, duration: '0s' }
			]
		}
	]);
});

it.each([
	['3:05', '185s'],
	['75:30', '4530s'],
	['1:02:03', '3723s'],
	['', '0s'],
	['1:00', undefined]
])('reads the length %j', (text, sent) => {
	expect(lengthChange('60s', text)).toBe(sent);
});

it('accepts only minutes and seconds, with or without hours', () => {
	const accepts = (text: string) => new RegExp(`^(?:${lengthPattern})$`).test(text);
	expect(['3:05', '75:30', '1:02:03'].every(accepts)).toBe(true);
	expect(['3', '3:5', '3:60', '1:60:00', '-1:00', 'long'].some(accepts)).toBe(false);
});
