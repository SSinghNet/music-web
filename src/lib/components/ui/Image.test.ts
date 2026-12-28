import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import { Image } from './index.ts';

test('renders a lazy image', () => {
	render(Image, { src: '/a.jpg', alt: 'Cover' });
	const image = screen.getByRole('img', { name: 'Cover' });
	expect(image.getAttribute('src')).toBe('/a.jpg');
	expect(image.getAttribute('loading')).toBe('lazy');
	expect(screen.queryByText('No image')).toBeNull();
});

test('shows the placeholder without a source and recovers', async () => {
	const { rerender } = render(Image, { src: '', alt: 'Cover' });
	expect(screen.getByText('No image')).toBeTruthy();
	expect(screen.queryByRole('img')).toBeNull();

	await rerender({ src: '/a.jpg' });
	expect(screen.getByRole('img')).toBeTruthy();
});

test('shows the placeholder after a failure and retries when the source changes', async () => {
	const { rerender } = render(Image, { src: '/a.jpg', alt: 'Cover' });
	await fireEvent.error(screen.getByRole('img'));
	expect(screen.getByText('No image')).toBeTruthy();

	await rerender({ src: '/b.jpg' });
	expect(screen.getByRole('img').getAttribute('src')).toBe('/b.jpg');

	await rerender({ src: '/a.jpg' });
	expect(screen.getByRole('img').getAttribute('src')).toBe('/a.jpg');
});
