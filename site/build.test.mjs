// node --test site — builds the site and checks the search metadata that is easy to break.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const here = import.meta.dirname;
execFileSync(process.execPath, [join(here, 'build.mjs')], { stdio: 'pipe' });
const dist = join(here, '_dist');
const read = (f) => readFileSync(join(dist, f), 'utf8');
const pages = ['index.html', 'privacy.html', 'health-data.html', 'terms.html', 'support.html', '404.html'];
const meta = (html, re) => html.match(re)?.[1];
const head = Object.fromEntries(
  pages.map((f) => {
    const html = read(f);
    return [f, {
      html,
      title: meta(html, /<title>([^<]*)<\/title>/),
      description: meta(html, /<meta name="description" content="([^"]*)">/),
      canonical: meta(html, /<link rel="canonical" href="([^"]*)">/),
      ogUrl: meta(html, /<meta property="og:url" content="([^"]*)">/),
    }];
  }),
);
const indexable = pages.filter((f) => f !== '404.html');

test('titles fit in 60 characters and descriptions in 160', () => {
  for (const [f, h] of Object.entries(head)) {
    assert.ok(h.title && h.title.length <= 60, `${f} title: ${h.title}`);
    assert.ok(h.description && h.description.length <= 160, `${f} description: ${h.description}`);
  }
});

test('titles and descriptions are unique per page', () => {
  for (const key of ['title', 'description']) {
    const values = pages.map((f) => head[f][key]);
    assert.equal(new Set(values).size, values.length, `duplicate ${key}`);
  }
});

test('every indexable page has an absolute https canonical that og:url repeats', () => {
  for (const f of indexable) {
    const { canonical, ogUrl } = head[f];
    assert.match(canonical ?? '', /^https:\/\/[^/]+\/[a-z-]*$/, f);
    assert.equal(ogUrl, canonical, f);
  }
  assert.equal(head['404.html'].canonical, undefined);
  assert.match(head['404.html'].html, /<meta name="robots" content="noindex">/);
});

test('the sitemap lists exactly the canonical URLs, each with a date', () => {
  const xml = read('sitemap.xml');
  const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)];
  assert.deepEqual(locs.map((m) => m[1]).sort(), indexable.map((f) => head[f].canonical).sort());
  for (const [, loc, date] of locs) assert.ok(!Number.isNaN(Date.parse(date)) && Date.parse(date) <= Date.now(), `${loc} lastmod ${date}`);
});

test('the homepage JSON-LD parses and matches the visible FAQ and prices', () => {
  const html = head['index.html'].html;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1);
  const graph = JSON.parse(blocks[0][1])['@graph'];
  const byType = Object.fromEntries(graph.map((n) => [n['@type'], n]));
  assert.deepEqual(Object.keys(byType).sort(), ['FAQPage', 'MobileApplication', 'Organization', 'WebSite']);
  const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const visible = [...html.matchAll(/<details><summary>([\s\S]*?)<\/summary>/g)].map((m) => strip(m[1]));
  assert.deepEqual(byType.FAQPage.mainEntity.map((q) => q.name), visible);
  for (const offer of byType.MobileApplication.offers) assert.ok(html.includes(`$${offer.price}<small>`), `${offer.name} $${offer.price} not on the page`);
  assert.equal(JSON.stringify(graph).includes('Rating'), false, 'no ratings or reviews until real ones exist');
  for (const f of indexable.filter((p) => p !== 'index.html')) assert.doesNotMatch(head[f].html, /ld\+json/, f);
});

test('every screenshot ships as WebP in a picture, and only one image is high priority', () => {
  for (const f of indexable) {
    const html = head[f].html;
    const imgs = [...html.matchAll(/<img src="\/img\/[^"]+"[^>]*>/g)];
    const pictures = [...html.matchAll(/<picture><source type="image\/webp" srcset="[^"]*-480\.webp\?v=\w+ 480w, [^"]*-780\.webp\?v=\w+ 780w" sizes="[^"]+"><img [^>]*><\/picture>/g)];
    assert.equal(pictures.length, imgs.length, f);
  }
  assert.equal((head['index.html'].html.match(/fetchpriority="high"/g) ?? []).length, 1);
});

test('Vercel Web Analytics loads from the same origin, which the CSP allows', () => {
  const csp = JSON.parse(readFileSync(join(here, '../vercel.json'), 'utf8')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;
  assert.match(csp, /script-src 'self'(;|$)/);
  // Fonts are self-hosted: no Google host anywhere in the policy or the pages.
  assert.match(csp, /style-src 'self';/);
  assert.match(csp, /font-src 'self';/);
  assert.doesNotMatch(csp, /google|gstatic/);
  for (const f of pages) assert.doesNotMatch(head[f].html, /fonts\.(googleapis|gstatic)\.com/, f);
  // BuildHop shows the landing page in an iframe preview; nobody else may frame it.
  assert.match(csp, /frame-ancestors 'self' https:\/\/buildhop\.io https:\/\/www\.buildhop\.io(;|$)/);
  for (const f of pages) {
    const scripts = [...head[f].html.matchAll(/<script\b[^>]*\bsrc="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['/_vercel/insights/script.js'], f);
  }
});

test('the site sends visitors to the App Store, with a smart banner on every page', () => {
  const { appStoreUrl } = JSON.parse(readFileSync(join(here, 'site.config.json'), 'utf8'));
  const id = appStoreUrl.match(/\/id(\d+)$/)[1];
  for (const f of pages) assert.match(head[f].html, new RegExp(`<meta name="apple-itunes-app" content="app-id=${id}">`), f);
  const html = head['index.html'].html;
  for (const ct of ['site-nav', 'site-hero', 'site-footer']) assert.ok(html.includes(`href="${appStoreUrl}?ct=${ct}"`), ct);
  assert.doesNotMatch(html, /beta/i);
  const app = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find((n) => n['@type'] === 'MobileApplication');
  assert.equal(app.downloadUrl, appStoreUrl);
});

test('the hero receipt adds up', () => {
  const html = head['index.html'].html;
  const receipt = html.match(/<figure class="receipt"[\s\S]*?<\/figure>/)[0];
  const dollars = (re) => [...receipt.matchAll(re)].map((m) => Number(m[1]));
  const lines = dollars(/<span class="amt">\$(\d+)<\/span>/g);
  const [total] = dollars(/class="r-total"><span>[^<]+<\/span><b>\$(\d+)<\/b>/g);
  const [under] = dollars(/class="r-under"><span>[^<]+<\/span><b>\$(\d+)<\/b>/g);
  const [budget] = dollars(/\$(\d+) budget/g);
  assert.equal(lines.length, 7, 'five dinners and two lunch preps');
  assert.equal(lines.reduce((a, b) => a + b, 0), total);
  assert.equal(budget - total, under);
});
