import { pendingChoices } from '#lib/components/admin/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({ choices: pendingChoices(url.searchParams) });
