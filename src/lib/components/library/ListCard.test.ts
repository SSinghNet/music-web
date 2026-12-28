import { render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import ListCard from './ListCard.svelte';

const list = (cover_urls: string[]) => ({
	id: 'list-1',
	name: 'Winter',
	description: '',
	item_count: cover_urls.length,
	cover_urls
});

it('shows the covers, even the same one twice, without naming them', () => {
	const { container } = render(ListCard, { list: list(['/a.jpg', '/b.jpg', '/a.jpg']) });
	const images = [...container.querySelectorAll<HTMLImageElement>('.list-covers img')];
	expect(images.map((image) => image.getAttribute('src'))).toEqual(['/a.jpg', '/b.jpg', '/a.jpg']);
	expect(images.map((image) => image.alt)).toEqual(['', '', '']);
	expect(screen.queryByText('No image')).toBeNull();
});

it('says that a list without covers has no image', () => {
	render(ListCard, { list: list([]) });
	expect(screen.getByText('No image')).toBeInTheDocument();
});
