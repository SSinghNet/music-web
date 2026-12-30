import type { BackgroundQueueKind } from '#lib/api/admin.ts';

const queues: Partial<Record<BackgroundQueueKind, { slug: string; name: string }>> = {
	BACKGROUND_QUEUE_KIND_ARTIST_DETAILS: { slug: 'artist-details', name: 'Artist details' },
	BACKGROUND_QUEUE_KIND_RELEASE_LABELS: { slug: 'release-labels', name: 'Labels of releases' },
	BACKGROUND_QUEUE_KIND_LABEL_DETAILS: { slug: 'label-details', name: 'Label details' },
	BACKGROUND_QUEUE_KIND_COVERS: { slug: 'covers', name: 'Covers' },
	BACKGROUND_QUEUE_KIND_SMALL_COVERS: { slug: 'small-covers', name: 'Small covers' },
	BACKGROUND_QUEUE_KIND_ARTIST_PHOTOS: { slug: 'artist-photos', name: 'Artist photos' },
	BACKGROUND_QUEUE_KIND_RELEASE_DETAILS: { slug: 'release-details', name: 'Release details' }
};

export function queueName(kind: BackgroundQueueKind): string {
	return queues[kind]?.name ?? 'Other';
}

export function queueSlug(kind: BackgroundQueueKind): string | undefined {
	return queues[kind]?.slug;
}

export function queueKind(slug: string): BackgroundQueueKind | undefined {
	return (Object.keys(queues) as BackgroundQueueKind[]).find((kind) => queues[kind]?.slug === slug);
}
