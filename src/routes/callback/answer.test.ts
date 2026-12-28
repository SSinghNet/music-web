import { expect, it } from 'vitest';
import { readAnswer } from './answer.ts';

const read = (query: string) => readAnswer(new URLSearchParams(query));

it('reads the code and state', () => {
	expect(read('code=a&state=b')).toEqual({ code: 'a', state: 'b' });
});

it('says when the user refused or Spotify failed, even if a code is there', () => {
	expect(read('error=access_denied&state=b')).toMatchObject({
		problem: expect.stringContaining('did not allow')
	});
	expect(read('error=server_error&code=a&state=b')).toMatchObject({
		problem: 'Spotify could not complete the link.'
	});
});

it.each(['', 'code=a', 'state=b', 'code=&state=b'])('needs both values: "%s"', (query) => {
	expect(read(query)).toHaveProperty('problem');
});
