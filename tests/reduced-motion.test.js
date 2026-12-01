const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('global styles honor reduced-motion preferences', () => {
  assert.match(styles, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(styles, /html\s*\{\s*scroll-behavior:\s*auto;/);
  assert.match(styles, /animation-duration:\s*0\.01ms\s*!important/);
  assert.match(styles, /animation-iteration-count:\s*1\s*!important/);
  assert.match(styles, /transition-duration:\s*0\.01ms\s*!important/);
  assert.match(styles, /\.fade-in\s*\{\s*opacity:\s*1;\s*transform:\s*none;/);
});
