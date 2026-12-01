const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, '..', 'products.html'), 'utf8');

test('products page offers a keyboard skip link to primary content', () => {
  assert.match(page, /<a href="#main-content" class="skip-link">/);
  assert.match(page, /\.skip-link:focus/);
});

test('products page exposes a named navigation landmark and expanded menu state', () => {
  assert.match(page, /<nav class="nav" id="navbar" aria-label="Urambazaji mkuu">/);
  assert.match(page, /aria-controls="navLinks" aria-expanded="false"/);
});

test('products page wraps its primary content in a focusable main landmark', () => {
  assert.match(page, /<main id="main-content" tabindex="-1">[\s\S]*<\/main>/);
});
