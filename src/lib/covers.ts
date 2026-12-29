export type Covered = { cover_url: string; small_cover_url?: string };

export function smallCover({ cover_url, small_cover_url }: Covered): string {
	return small_cover_url || cover_url;
}

export function smallCovers(list: { cover_urls: string[]; small_cover_urls?: string[] }): string[] {
	return list.cover_urls.map((url, index) => list.small_cover_urls?.[index] || url);
}
