const names: Record<string, string> = {
	'allmusic.com': 'AllMusic',
	'bandcamp.com': 'Bandcamp',
	'discogs.com': 'Discogs',
	'en.wikipedia.org': 'Wikipedia',
	'facebook.com': 'Facebook',
	'genius.com': 'Genius',
	'imdb.com': 'IMDb',
	'instagram.com': 'Instagram',
	'last.fm': 'Last.fm',
	'musicbrainz.org': 'MusicBrainz',
	'music.apple.com': 'Apple Music',
	'musik-sammler.de': 'Musik-Sammler',
	'offiziellecharts.de': 'Offizielle Charts',
	'open.spotify.com': 'Spotify',
	'progarchives.com': 'Prog Archives',
	'rateyourmusic.com': 'Rate Your Music',
	'soundcloud.com': 'SoundCloud',
	'spirit-of-rock.com': 'Spirit of Rock',
	'wikidata.org': 'Wikidata',
	'youtube.com': 'YouTube'
};

export function siteName({ type, url }: { type: string; url: string }): string {
	if (type === 'official homepage' || type === 'official site') return 'Official site';
	const host = URL.parse(url)?.hostname.replace(/^www\./, '') || url;
	return names[host] ?? (host.endsWith('.bandcamp.com') ? 'Bandcamp' : host);
}
