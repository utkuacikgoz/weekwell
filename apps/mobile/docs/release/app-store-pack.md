# App Store submission pack

Everything to paste into App Store Connect for **Weekwell** (app 6815542789, bundle `com.belevate.weekwell`, team 9D78WTZAD8). Updated 2026-09-27 for the pilot build: no Weekwell server (D-039), RevenueCat purchases (D-014), and the site at weekwell.pro (D-042).

The step-by-step order is in [`submission-checklist.md`](submission-checklist.md). Field limits below are Apple's as generally documented; re-check anything App Store Connect rejects.

## App information

| Field | Value |
|---|---|
| Name (≤30) | Weekwell: Budget Meal Planner (29). Live until now: "Weekwell : Dinner Planner", which ranked about #175 for "dinner planner" and outside the top 190 for "meal planner" (iTunes Search API, US, 2026-12-20). |
| Subtitle (≤30) | Weekly dinners & grocery list (29) |
| Primary category | Food & Drink |
| Secondary category | (none: Health & Fitness could read as a health claim) |
| Age rating | 4+ (answer "None" to every content question) |
| Price | Free, with in-app subscriptions |
| Support URL | https://www.weekwell.pro/support |
| Marketing URL | https://www.weekwell.pro |
| Privacy Policy URL | https://www.weekwell.pro/privacy |
| Terms of use (EULA) | https://www.weekwell.pro/terms. Add this link to the end of the description, or set a custom EULA under App Information → License Agreement. |
| Copyright | 2026 Bosphorus Elevate LLC |

## Promotional text (≤170, can change without a new build)

> Plan five dinners and two lunch preps around your store, budget and cooking time, then shop from one grocery list with estimated prices. First week free.

## Availability

**United States only.** Weekwell plans for Trader Joe's and Walmart in the US, with prices in US dollars. In other storefronts it can't plan a week, so people there would download it and leave a 1-star review. App Store Connect → Pricing and Availability → Countries or Regions: select only United States.

## What's New (each version)

Name what changed for the person using the app, one line per change, and nothing generic. Leave out "bug fixes and improvements", "better stability" and the like. Example: "Plan your week even with Location Services turned off."

## Description (≤4000)

> Five dinners. One grocery list. Done.
>
> Tell Weekwell where you shop, what you spend in a week and how long you want to cook. It plans five weeknight dinners and two lunch preps that share ingredients, then builds one grocery list, grouped by aisle, with estimated prices for your store.
>
> PLAN IN ONE SENTENCE
> "I shop at Trader Joe's and spend about $80 a week." Add your goal (high protein, low effort, low carb or family friendly), how long you want to cook, and who's eating.
>
> SEE WHERE THE MONEY GOES
> Every dinner shows its share of the week's estimated total. If the week comes in over your budget, Weekwell shows the priciest dinners and how much a swap would save.
>
> SWAP ANY MEAL
> Not feeling Tuesday? Pick from three alternatives, each with its cooking time and price difference. Only that meal changes, your grocery list updates, and you can undo.
>
> SHOP ONCE
> One list, grouped by aisle, with how much to buy and an estimated price for each item. Tick things off as you go, or share the list.
>
> COOK WITHOUT SCROLLING
> Cooking mode shows every step on one screen, with the current step large enough to read across the counter. Timers keep running while you prep, and the screen stays awake.
>
> LEAVE OUT WHAT YOU DON'T EAT
> Switch off dairy, gluten or nuts, or add any food you don't eat, and those recipes never appear.
>
> YOUR PLAN STAYS YOURS
> No account needed. Your plans, preferences and the foods you leave out stay on your phone. No ads.
>
> SUBSCRIPTION
> Your first week is free. Then $49.99 a year, $9.99 a month or $4.99 a week. Payment is charged to your Apple ID when the free week ends. Subscriptions renew automatically unless cancelled at least 24 hours before the end of the period. Manage or cancel in your App Store account settings.
>
> Prices are estimates and can differ in store. Protein values are estimates from typical ingredient values, not medical or dietary advice. If you have an allergy, always read package labels. Weekwell isn't affiliated with Trader Joe's or Walmart.
>
> Terms of use: https://www.weekwell.pro/terms
> Privacy policy: https://www.weekwell.pro/privacy

## Keywords (≤100, comma-separated, no spaces)

```
plan,prep,lunch,recipe,protein,cheap,family,easy,cook,shopping,menu,ideas,carb,gluten,dairy,store
```

97 characters, 16 words. Apple already indexes every word in the name and subtitle (weekwell, budget, meal, planner, weekly, dinners, grocery, list), so none of them appear here; repeating them wastes space. Single words, because Apple combines them across fields ("lunch" + "prep", "meal" + "plan"). Each one traces to a feature: lunch preps, recipes, the high protein, low carb, family friendly and low effort goals, cooking mode, the shopping list, dairy and gluten exclusions, and the store you shop at. Retailer names stay out on purpose: they're other companies' trademarks.

## Screenshots

Designed slides built from the real app: a bold benefit headline, a tilted iPhone showing the real screen, key UI pieces pulled out and enlarged, and the app's own plate illustrations. Generated by `apps/mobile/e2e/store-shots.spec.ts` (run with `SITE_SHOTS=1`).

| Order | File (in `screenshots/app-store/6.9/`, same names in `6.5/`) | Headline |
|---|---|---|
| 1 | `01-dinner-sorted.png` | Dinner, sorted. |
| 2 | `02-one-sentence.png` | Plan it in one sentence. |
| 3 | `03-every-dinner-priced.png` | See what each dinner costs. |
| 4 | `04-one-list.png` | One list. By aisle. |
| 5 | `05-pick-from-three.png` | Not feeling it? Pick from three. |
| 6 | `06-cook-mode.png` | Every step on one screen. |
| 7 | `07-leave-it-out.png` | Switch off what you skip. |

6.9" is 1320×2868 and 6.5" is 1284×2778. App Store Connect usually asks only for 6.9" and scales it down. iPad isn't supported (`supportsTablet: false`).

## In-app purchases (D-008, D-014)

One subscription group named "Weekwell", with 3 auto-renewable subscriptions. Each has an introductory offer of 1 week free for new subscribers.

| Reference name | Product ID | Duration | Price |
|---|---|---|---|
| Weekly | `com.belevate.weekwell.weekly` | 1 week | $4.99 |
| Monthly | `com.belevate.weekwell.monthly` | 1 month | $9.99 |
| Yearly | `com.belevate.weekwell.yearly` | 1 year | $49.99 |

Each subscription needs a display name, a description (for example, "Plan a new week every week, with swaps and grocery lists") and a review screenshot. A screenshot of the paywall works; use `docs/review` captures or take one on your phone. RevenueCat setup: `revenuecat-setup.md`.

## App Privacy (the "nutrition label")

The pilot has no Weekwell server (D-039). Only the RevenueCat SDK sends data off the phone.

- **Data collected:**
  - **Purchases → Purchase history.** Used for app functionality. Not linked to the user's identity. Not used for tracking.
  - **Identifiers → User ID** (RevenueCat's random app user id). Used for app functionality. Not linked to identity. Not used for tracking.
- **Not collected:** meal plans, preferences and foods left out stay on the device. No analytics leave the phone.
- **Location: not collected (D-047).** "Find my nearest store" asks for When In Use location once. The position is used on the phone for an Apple Maps (MapKit) search, and only the store found is saved on the phone. Weekwell never receives it, so the label stays "Data Not Linked to You: Purchases, Identifiers". If a server or analytics is ever added, revisit this.
- **Notifications:** the shopping-day reminder is a local notification. No push, and no push entitlement.
- **Tracking:** none, so there's no App Tracking Transparency prompt.

Source: `docs/legal/us-legal-review.md` (legal review completed 2026-09-27).

## Export compliance

Answer **"None of the algorithms mentioned above"**: the app only uses the OS's own HTTPS. `app.json` already sets `usesNonExemptEncryption: false`, so TestFlight builds don't ask.

## App Review notes

> Weekwell plans five weeknight dinners and two lunch preps from a built-in recipe catalog, with estimated grocery prices. No account or sign-in is needed.
>
> To test: tap Get started → tap the store blank and choose Trader Joe's → Continue → Continue → Continue → Plan my week. Open any dinner to see the recipe, swap it, or start cooking mode. The grocery list is at the bottom of the week.
>
> Location (optional): on the first setup step, "Find my nearest …" asks for location while using the app, once, and shows the nearest Trader Joe's or Walmart with a Directions link. Setup works without it.
>
> Shopping-day reminder (optional): "When do you shop?" on the week screen schedules one weekly local notification with the list size, estimated total and store.
>
> Subscriptions: the first week is free, then weekly, monthly or yearly. Use a Sandbox Apple ID to test purchases. "Restore purchases" is on the plans screen (Settings → Subscription).
>
> Prices are labelled estimates. Weekwell isn't affiliated with Trader Joe's or Walmart; the store names describe where the user shops.

Demo account: none needed.

## Accessibility evidence

- **Automated:** every control is labelled; touch targets are at least 44 pt; no text clips at 320–430 pt widths or 100–150% text size; text meets WCAG AA contrast, including on every day band (contrast and E2E tests).
- **Manual on a real phone:** VoiceOver, the largest Dynamic Type size and Reduce Motion. These are on the checklist.
