import { statisticsYear } from '#lib/components/social/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({ year: statisticsYear(url.searchParams) });
