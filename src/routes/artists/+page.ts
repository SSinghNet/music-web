import { listArtists } from '#lib/api/catalog.ts';
import { keep } from '#lib/state/kept.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = () => ({ artists: keep('artists', () => new Pager(listArtists)) });
