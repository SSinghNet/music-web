import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const year = url.searchParams.get('year') ?? '';
	return { year: /^[1-9]\d{3}$/.test(year) ? Number(year) : undefined };
};
