/** Ask for a rating only after a real success, at most once per app version (ASO item 6). */
export const REVIEW_AFTER_COOKED = 2;

export function shouldAskForReview(cookedThisWeek: number, version: string, lastAskedVersion: string | null): boolean {
  return cookedThisWeek >= REVIEW_AFTER_COOKED && version !== lastAskedVersion;
}
