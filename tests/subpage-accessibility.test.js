const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const styles = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const pages = ['about.html', 'services.html', 'products.html', 'contact.html'];

for (const filename of pages) {
  const page = fs.readFileSync(path.join(root, filename), 'utf8');

  test(filename + ' offers keyboard skip navigation and a focusable main landmark', () => {
    assert.match(page, /<a href="#main-content" class="skip-link">/);
    assert.match(page, /<main id="main-content" tabindex="-1">[\s\S]*<\/main>/);
    assert.match(styles, /\.skip-link:focus/);
  });

  test(filename + ' exposes a named navigation landmark and controlled menu state', () => {
    assert.match(page, /<nav class="nav" id="navbar" aria-label="Urambazaji mkuu">/);
    assert.match(page, /aria-controls="navLinks" aria-expanded="false"/);
  });
}
