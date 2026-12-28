import { expect, it } from 'vitest';
import { photoCredit } from './photo-credit.ts';

const credit = { author: 'Ann', license: 'CC BY 4.0', license_url: '', source_url: '' };

it('names the author and the license', () => {
	expect(photoCredit(credit)).toBe('Ann, CC BY 4.0');
	expect(photoCredit({ ...credit, license: '' })).toBe('Ann');
	expect(photoCredit({ ...credit, author: '' })).toBe('Unknown author, CC BY 4.0');
	expect(photoCredit(undefined)).toBe('Unknown author');
});
