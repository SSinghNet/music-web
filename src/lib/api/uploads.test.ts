import { beforeEach, expect, it, vi } from 'vitest';
import { client } from './client.ts';
import { uploadImage } from './uploads.ts';

const url = 'https://storage.example.com/uploads/1?signature=x';
const headers = { 'Content-Type': 'image/png' };
const storage = vi.fn();
const create = vi.spyOn(client, 'POST');

const image = (type = 'image/png', size = 3) => {
	const file = new File(['abc'], 'picture', { type });
	Object.defineProperty(file, 'size', { value: size });
	return file;
};

beforeEach(() => {
	vi.stubGlobal('fetch', storage.mockReset());
	create.mockReset().mockResolvedValue({
		data: { upload_id: 'upload-1', upload_url: url, headers },
		response: new Response()
	} as never);
});

it('stores the file with only the headers it was given', async () => {
	storage.mockResolvedValue(new Response());
	const file = image();
	await expect(uploadImage(file)).resolves.toBe('upload-1');
	expect(create).toHaveBeenCalledWith('/v1/uploads', {
		body: { content_type: 'image/png', size_bytes: 3 }
	});
	expect(storage.mock.calls).toEqual([
		[url, { method: 'PUT', headers, body: file, credentials: 'omit' }]
	]);
});

it.each([
	['no file', undefined, 'Choose a file.'],
	['another type', image('image/svg+xml'), 'The file must be a JPEG, PNG, WebP or GIF image.'],
	['an empty file', image('image/png', 0), 'The file is empty.'],
	['a large file', image('image/png', 20 * 1024 * 1024 + 1), 'The file must be at most 20 MB.']
])('refuses %s without asking the server', async (_, file, message) => {
	await expect(uploadImage(file)).rejects.toMatchObject({ message });
	expect(create).not.toHaveBeenCalled();
});

it('accepts a file of exactly 20 MB', async () => {
	storage.mockResolvedValue(new Response());
	await expect(uploadImage(image('image/png', 20 * 1024 * 1024))).resolves.toBe('upload-1');
});

it('explains a refused upload', async () => {
	storage.mockResolvedValue(new Response(null, { status: 403 }));
	await expect(uploadImage(image())).rejects.toMatchObject({
		status: 403,
		message: 'The file could not be uploaded. Try again.'
	});
});

it('explains unreachable storage', async () => {
	storage.mockRejectedValue(new TypeError('fetch failed'));
	await expect(uploadImage(image())).rejects.toMatchObject({
		message: 'The server could not be reached.'
	});
});
