export function statisticsYear(params: URLSearchParams): number | undefined {
	const year = params.get('year') ?? '';
	return /^[1-9]\d{3}$/.test(year) ? Number(year) : undefined;
}
