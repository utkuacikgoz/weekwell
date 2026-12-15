# Weekwell Changelog

## Version 1.0.1 (December 2026)

### 🐛 Bug Fixes
- **Location Services**: App now works fully without Location Services enabled. Users can manually select their store and use all features without enabling location permissions. Fixes Apple App Review guideline 5.1.5.
- **Nearby Store Finder**: Added robust error handling for when Location Services are disabled at the OS level. The feature gracefully degrades to manual store selection instead of crashing.

### ✨ Improvements
- **Website Analytics**: Added Vercel Web Analytics to weekwell.pro to track user engagement, page views, and performance metrics.
- **CI/CD Reliability**: TestFlight builds now automatically revoke build-machine development certificates before and after signing, preventing certificate limit errors (Apple caps certificates per account).
- **Workflow**: Disabled automatic daily TestFlight builds; now manual trigger only for better control.

### 🔧 Technical
- Updated package dependencies across mobile, API, and domain packages
- Improved error handling in nearby store service
- Added `ignoreDeprecations` flag to TypeScript config to suppress deprecation warnings

### 📱 Tested Features
- App functions completely without Location Services enabled
- Manual store selection works seamlessly
- Shopping reminders and all features available without location
- TestFlight builds pass all CI checks

---

## Version 1.0 (October 2026)

### Initial Release
- Five-dinner meal planning with grocery list
- Store selection (Trader Joe's or Walmart)
- Shopping reminders
- Budget tracking
- RevenueCat paywall integration
- TestFlight beta testing
