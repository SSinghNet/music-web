import { getUserByUsername } from '#lib/api/library.ts';
import { keep } from '#lib/state/kept.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = ({ params }) => ({
	profile: keep(
		`user ${params.username}`,
		() => new Resource(() => getUserByUsername(params.username))
	)
});
