import { expect, it } from 'vitest';
import { queueKind, queueName, queueSlug } from './queues.ts';

it('finds a queue again from its address', () => {
	expect(queueSlug('BACKGROUND_QUEUE_KIND_SMALL_COVERS')).toBe('small-covers');
	expect(queueKind('small-covers')).toBe('BACKGROUND_QUEUE_KIND_SMALL_COVERS');
	expect(queueName('BACKGROUND_QUEUE_KIND_RELEASE_DETAILS')).toBe('Release details');
});

it('has no address for a queue it does not know', () => {
	expect(queueKind('toString')).toBeUndefined();
	expect(queueSlug('BACKGROUND_QUEUE_KIND_UNSPECIFIED')).toBeUndefined();
	expect(queueName('BACKGROUND_QUEUE_KIND_UNSPECIFIED')).toBe('Other');
});
