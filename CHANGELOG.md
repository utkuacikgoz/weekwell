# Weekwell changelog

## 1.0.3 (not yet released)

- Same app as 1.0.2, with no changes you would see. It adds the dependency fixes made after the last 1.0.2 build (the node-forge security advisory and in-range package updates).
- The rating prompt is limited to once per app version, so a tester who saw it on 1.0.2 can see it once more on 1.0.3.

## 1.0.2 (not yet released)

- Built on Expo SDK 58 (React Native 0.88, React 19.3), with dependency updates across the app, API and domain packages.
- After you mark two dinners cooked in a week, the app may show Apple's rating prompt, at most once per app version.
- Keeps the 1.0.1 Location Services fix (below). It was missing from `main` and is restored here.

## 1.0.1 (live on the App Store)

- Works with Location Services turned off: if the permission request or the location lookup fails, the store finder falls back to picking a store by hand instead of failing. Addresses App Review guideline 5.1.5.
- The paywall opens even if the subscription check fails.
- TestFlight builds revoke the build machine's development certificate after each run, so Apple's certificate limit isn't reached.

## 1.0.0 (October 2026)

- First release: five weeknight dinners and one grocery list for your store (Trader Joe's or Walmart), with a weekly budget, estimated prices, shopping reminders and a RevenueCat paywall.
