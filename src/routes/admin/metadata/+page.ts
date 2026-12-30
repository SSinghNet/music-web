import { metadataTypeChoice } from '#lib/components/admin/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({
	query: url.searchParams.get('q')?.trim() ?? '',
	type: metadataTypeChoice(url.searchParams)
});
