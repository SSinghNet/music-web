import { afterEach, expect, it, vi } from 'vitest';
import { download } from './download.ts';

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

it('downloads the content under its name, then frees it', async () => {
	vi.useFakeTimers();
	const create = vi.fn((_: Blob) => 'blob:made');
	const revoke = vi.fn();
	Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
	const clicked: string[][] = [];
	vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
		this: HTMLAnchorElement
	) {
		clicked.push([this.download, this.href]);
	});

	download('reviews.csv', 'text/csv; charset=utf-8', 'title\nHüsker\n');

	expect(clicked).toEqual([['reviews.csv', 'blob:made']]);
	const [blob] = create.mock.calls[0];
	expect(blob.type).toBe('text/csv; charset=utf-8');
	expect(blob.size).toBe(new TextEncoder().encode('title\nHüsker\n').length);
	expect(revoke).not.toHaveBeenCalled();
	vi.runAllTimers();
	expect(revoke).toHaveBeenCalledWith('blob:made');
});
