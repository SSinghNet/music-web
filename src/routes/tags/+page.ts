import { listTags } from '#lib/api/catalog.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = () => ({ tags: new Pager(listTags) });
