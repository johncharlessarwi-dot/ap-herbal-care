const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

const decorativeIcons = [
  ['about.html', 'big-leaf'],
  ['about.html', 'why-icon'],
  ['services.html', 'service-icon'],
  ['contact.html', 'contact-icon'],
];

for (const [page, className] of decorativeIcons) {
  test(`${page} marks ${className} as decorative for assistive technology`, () => {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    const elements = [...html.matchAll(new RegExp(`<(?:div|span)\\b(?=[^>]*class="[^"]*\\b${className}\\b[^"]*")[^>]*>`, 'g'))];
    assert.ok(elements.length > 0, `expected at least one .${className} element`);
    for (const [element] of elements) {
      assert.match(element, /\\baria-hidden="true"/);
    }
  });
}
