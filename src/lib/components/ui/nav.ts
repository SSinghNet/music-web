export type NavLink = {
	href: string;
	name: string;
	current: boolean | 'section';
	divided?: boolean;
};

export function placeIn(path: string, href: string): NavLink['current'] {
	return path === href || (path.startsWith(`${href}/`) && 'section');
}
