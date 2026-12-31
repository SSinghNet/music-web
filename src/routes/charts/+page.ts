import { chartChoices } from '#lib/components/library/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({ choices: chartChoices(url.searchParams) });
