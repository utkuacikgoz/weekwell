#!/usr/bin/env node
/**
 * CI dependency audit: production dependencies, high and critical only, with a short list of
 * advisories we accept on purpose. Each entry says why and must be re-checked when a fix ships.
 *
 *   node scripts/audit.mjs
 */
import { execFileSync } from 'node:child_process';

/** Advisory URL → why it doesn't reach users. */
const ACCEPTED = {
  // node-forge (every version, no fix yet): only reached through expo → @expo/cli →
  // @expo/code-signing-certificates, the build tooling that signs update manifests. It runs on the
  // build machine and is not in the app bundle; Weekwell doesn't use signed EAS Updates. Added 2026-10-02.
  'https://github.com/advisories/GHSA-86w9-cpqp-85rv': 'node-forge in Expo build tooling only',
  // decode-uri-component <=0.5.0 (quadratic-time decoding of percent-encoded runs): reached through
  // expo-router 57 → query-string 7, which parses the app's own route and deep-link URLs on the
  // phone. A crafted link can at worst slow that one device; nothing server-side uses it. The only
  // fixed version is ESM-only and query-string 7 require()s it, so the fix is expo-router 58.
  // Remove this entry with the Expo SDK 58 upgrade. Added 2026-12-20.
  'https://github.com/advisories/GHSA-qr28-fpjm-wq7f': 'decode-uri-component in expo-router 57 on-device URL parsing; fixed by SDK 58',
  // plist <5.0.1 (recursion in the binary plist parser): only reached through Expo's config plugins →
  // xcode → simple-plist, which read the iOS project's own plist files on the build machine. Not in
  // the app bundle. No fix in Expo SDK 58 either (xcode 4 / simple-plist 1.3.1 still want plist 3).
  // Added 2026-12-22.
  'https://github.com/advisories/GHSA-rwwr-mcmf-whxp': 'plist in Expo build tooling only',
  // domutils <=4.0.2 (CPU use on deeply nested or wide documents): reached through react-native-svg →
  // css-select 5, which only runs when SvgXml/SvgCss parse SVG markup from a string. The app draws
  // SVGs as components and never parses markup, so this code doesn't run. The fixed domutils needs
  // css-select 7, which react-native-svg doesn't use yet. Added 2026-12-22.
  'https://github.com/advisories/GHSA-42h4-gpjh-8xhf': 'domutils in react-native-svg CSS parsing, unused by the app',
  'https://github.com/advisories/GHSA-67qx-9g9r-35qr': 'domutils in react-native-svg CSS parsing, unused by the app',
};

let raw;
try {
  raw = execFileSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
} catch (e) {
  // npm audit exits non-zero when it finds anything; the JSON is still on stdout.
  raw = e.stdout;
}
const report = JSON.parse(raw);
const blocking = [];
const accepted = [];
for (const [name, v] of Object.entries(report.vulnerabilities ?? {})) {
  for (const via of v.via) {
    if (typeof via !== 'object') continue; // inherited from another package; judged there
    if (via.severity !== 'high' && via.severity !== 'critical') continue;
    (ACCEPTED[via.url] ? accepted : blocking).push(`${via.severity} ${name}: ${via.title} (${via.url})`);
  }
}
for (const line of new Set(accepted)) console.log(`accepted  ${line} — ${ACCEPTED[line.match(/\((https:[^()]*)\)$/)[1]]}`);
if (blocking.length) {
  for (const line of new Set(blocking)) console.error(`BLOCKING  ${line}`);
  process.exit(1);
}
console.log('No unaccepted high or critical advisories in production dependencies.');
