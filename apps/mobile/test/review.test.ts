import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REVIEW_AFTER_COOKED, shouldAskForReview } from '../src/services/reviewRule.ts';

test('not before the second cooked dinner', () => {
  assert.equal(REVIEW_AFTER_COOKED, 2);
  assert.equal(shouldAskForReview(0, '1.0.2', null), false);
  assert.equal(shouldAskForReview(1, '1.0.2', null), false);
  assert.equal(shouldAskForReview(2, '1.0.2', null), true);
});

test('at most once per app version', () => {
  assert.equal(shouldAskForReview(3, '1.0.2', '1.0.2'), false);
  assert.equal(shouldAskForReview(2, '1.0.3', '1.0.2'), true);
});
