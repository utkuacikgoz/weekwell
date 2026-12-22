import { expect, type Page } from '@playwright/test';

/** Hidden stack screens stay mounted on web; only match what the user can see. */
export const $ = (page: Page, id: string) => page.getByTestId(id).filter({ visible: true });

export async function onboard(
  page: Page,
  opts: { store?: 'trader_joes' | 'walmart'; budget?: number; time?: '20' | '30' | 'batch'; household?: '1' | '2' | '3_4'; exclusions?: string[]; query?: string } = {},
) {
  await page.goto(`/onboarding${opts.query ? `?${opts.query}` : ''}`);
  await $(page, 'start').click();
  // Step 1: store and budget
  await pickStore(page, opts.store ?? 'trader_joes');
  if (opts.budget) {
    await $(page, 'budget-pick').click();
    if ([60, 80, 100].includes(opts.budget)) await $(page, `budget-${opts.budget}`).click();
    else {
      await $(page, 'budget-custom').click();
      const input = $(page, 'budget-input');
      await input.fill(String(opts.budget));
      await input.blur();
    }
    await $(page, 'budget-done').click();
  }
  await next(page, 'week');
  // Step 2: goal (default High protein), time, people
  if (opts.time) await $(page, `time-${opts.time}`).click();
  if (opts.household) await $(page, `household-${opts.household}`).click();
  await next(page, 'exclusions');
  // Step 3: foods to leave out
  for (const e of opts.exclusions ?? []) await $(page, `exclusion-${e}`).click();
  await next(page, 'review');
  await expect($(page, 'generate')).toBeVisible();
}

/**
 * Tap Continue and wait for the next step. On web the outgoing screen stays visible for a frame or
 * two after the push (expo-router 58), so a tap right away can land on its Continue, which then hides.
 */
export async function next(page: Page, step: 'week' | 'exclusions' | 'review') {
  await $(page, 'continue').click();
  await expect(page).toHaveURL(new RegExp(`/onboarding/${step}(\\?|$)`));
}

/** Open the grocery list from the week and wait for it (see `next` for why). */
export async function openGrocery(page: Page) {
  await $(page, 'open-grocery').click();
  await expect(page).toHaveURL(/\/grocery(\?|$)/);
}

/** Setup 1 is a sentence (D-040 SB3): tap the store blank, then pick in the sheet, which closes on choice. */
export async function pickStore(page: Page, store: 'trader_joes' | 'walmart' = 'trader_joes') {
  await $(page, 'store-pick').click();
  await $(page, `store-${store}`).click();
  await expect($(page, 'store-sheet')).toHaveCount(0);
}

export async function buildWeek(page: Page, opts: Parameters<typeof onboard>[1] = {}) {
  await onboard(page, opts);
  await $(page, 'generate').click();
  await expect($(page, 'tonight-card')).toBeVisible({ timeout: 15_000 });
  await closeShoppingPrompt(page);
}

/** The one-time "When do you shop?" sheet (D-047 NU3) shows after the first plan; "Not now" closes it for good. */
export async function closeShoppingPrompt(page: Page) {
  await $(page, 'shopping-later').click();
  await expect($(page, 'shopping-sheet')).toHaveCount(0);
}

export async function visibleText(page: Page): Promise<string> {
  return page.evaluate(() => document.body.innerText);
}

/** In cooking mode, go to the first step that offers a timer. */
export async function findTimerStep(page: Page) {
  while ((await $(page, 'cook-prev').getAttribute('aria-disabled')) !== 'true') await $(page, 'cook-prev').click();
  for (let i = 0; i < 12 && (await $(page, 'cook-timer-start').count()) === 0; i++) {
    if ((await $(page, 'cook-next').innerText()) === 'Done') throw new Error('no step in this recipe has a timer');
    await $(page, 'cook-next').click();
  }
}

/** Add custom foods to leave out (on a screen showing the exclusions editor). */
export async function addFoods(page: Page, foods: string[]) {
  for (const f of foods) {
    await $(page, 'exclusion-input').fill(f);
    await $(page, 'exclusion-add').click();
  }
}

/** Leaves no full week at 20 minutes with dairy, gluten and nuts off (3 dinners fit). */
export const CONFLICT_FOODS = ['egg', 'soy', 'meat', 'seafood'];
