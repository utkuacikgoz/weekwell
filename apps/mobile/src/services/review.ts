/**
 * The App Store rating prompt. iOS decides whether it actually shows (at most three times a
 * year), so this only picks the moment: back on the week after cooking a second dinner.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as StoreReview from 'expo-store-review';
import { shouldAskForReview } from './reviewRule';

const KEY = 'weekwell.review.askedVersion';

export async function maybeAskForReview(cookedThisWeek: number): Promise<void> {
  try {
    const version = Constants.expoConfig?.version ?? 'unknown';
    if (!shouldAskForReview(cookedThisWeek, version, await AsyncStorage.getItem(KEY))) return;
    if (!(await StoreReview.hasAction())) return;
    await AsyncStorage.setItem(KEY, version);
    await StoreReview.requestReview();
  } catch {
    // A rating prompt is never worth an error.
  }
}
