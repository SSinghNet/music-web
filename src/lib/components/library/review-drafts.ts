export type ReviewDraft = { score: number | null; text: string };

const drafts = new Map<string, ReviewDraft>();

const key = (userId: string, releaseId: string) => `${userId} ${releaseId}`;

export function reviewDraft(userId: string, releaseId: string): ReviewDraft | undefined {
	return drafts.get(key(userId, releaseId));
}

export function keepReviewDraft(userId: string, releaseId: string, draft?: ReviewDraft) {
	if (draft) drafts.set(key(userId, releaseId), draft);
	else drafts.delete(key(userId, releaseId));
}
