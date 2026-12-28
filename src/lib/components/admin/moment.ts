const format = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export function formatMoment(timestamp: string | undefined): string {
	return timestamp ? format.format(new Date(timestamp)) : '';
}
