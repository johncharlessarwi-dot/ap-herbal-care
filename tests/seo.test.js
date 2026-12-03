const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const origin = 'https://johncharlessarwi-dot-ap-herbal-care.vercel.app';
const pages = ['index.html', 'about.html', 'services.html', 'products.html', 'contact.html'];

test('every public page declares its canonical URL', () => {
  for (const pageName of pages) {
    const html = fs.readFileSync(path.join(root, pageName), 'utf8');
    const canonicalPath = pageName === 'index.html' ? '/' : '/' + pageName;
    assert.match(
      html,
      new RegExp('<link rel="canonical" href="' + origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + canonicalPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"')
    );
  }
});

test('XML sitemap lists every public page exactly once', () => {
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const expected = pages.map(pageName => origin + (pageName === 'index.html' ? '/' : '/' + pageName));
  assert.deepEqual(locations, expected);
  assert.equal(new Set(locations).size, expected.length);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
});

test('robots file allows public crawling and advertises the sitemap', () => {
  const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
  assert.match(robots, /User-agent: \*/);
  assert.ok(robots.includes('Allow: /'));
  assert.match(robots, new RegExp('Sitemap: ' + origin + '/sitemap\\.xml'));
});
