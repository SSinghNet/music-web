import { getUserByUsername } from '#lib/api/library.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = ({ params }) => ({
	profile: new Resource(() => getUserByUsername(params.username))
});
