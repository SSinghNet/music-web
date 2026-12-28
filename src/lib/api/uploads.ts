import { client, read } from './client.ts';
import { ApiError, errorFor } from './errors.ts';

export const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const mostMegabytes = 20;

export async function uploadImage(file: File | undefined): Promise<string> {
	const image = usable(file);
	const upload = await read(
		client.POST('/v1/uploads', { body: { content_type: image.type, size_bytes: image.size } })
	);
	await store(image, upload.upload_url, upload.headers);
	return upload.upload_id;
}

function usable(file: File | undefined): File {
	if (!file) throw new ApiError(400, 'Choose a file.');
	if (!imageTypes.includes(file.type)) {
		throw new ApiError(400, 'The file must be a JPEG, PNG, WebP or GIF image.');
	}
	if (file.size === 0) throw new ApiError(400, 'The file is empty.');
	if (file.size > mostMegabytes * 1024 * 1024) {
		throw new ApiError(400, `The file must be at most ${mostMegabytes} MB.`);
	}
	return file;
}

async function store(file: File, url: string, headers: Record<string, string>): Promise<void> {
	let response: Response;
	try {
		response = await fetch(url, { method: 'PUT', headers, body: file, credentials: 'omit' });
	} catch {
		throw errorFor(0);
	}
	if (!response.ok) {
		throw new ApiError(response.status, 'The file could not be uploaded. Try again.');
	}
}
