import { error } from '@sveltejs/kit';
import { queueKind } from '#lib/components/admin/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const kind = queueKind(params.queue);
	if (!kind) error(404, 'Not Found');
	return { kind };
};
