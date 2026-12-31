const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildSite } = require('../scripts/build-site.js');

const root = path.join(__dirname, '..');
const pages = ['404.html', 'about.html', 'contact.html', 'index.html', 'products.html', 'services.html'];

function tempDirectory(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'herbal-care-publish-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

test('publish output contains only the public pages, resources, and linked images', t => {
  const output = path.join(tempDirectory(t), 'dist');
  buildSite(root, output);

  assert.deepEqual(fs.readdirSync(output).sort(), [...pages, 'christmas-theme', 'images', 'main.js', 'style.css'].sort());
  assert.deepEqual(fs.readdirSync(path.join(output, 'christmas-theme')).sort(), ['christmas-theme.css', 'christmas-theme.js']);
  for (const asset of ['christmas-theme.css', 'christmas-theme.js']) {
    assert.equal(
      fs.readFileSync(path.join(output, 'christmas-theme', asset), 'utf8'),
      fs.readFileSync(path.join(root, 'christmas-theme', asset), 'utf8'),
    );
  }
  const images = new Set();
  for (const page of pages) {
    const html = fs.readFileSync(path.join(output, page), 'utf8');
    for (const [, image] of html.matchAll(/<img\b[^>]*\bsrc="(?:\.\/)?images\/([^"/]+)"/g)) {
      images.add(image);
    }
  }
  assert.ok(images.size > 0);
  assert.deepEqual(fs.readdirSync(path.join(output, 'images')).sort(), [...images].sort());
});

test('publish leaves an existing destination unchanged', t => {
  const output = tempDirectory(t);
  fs.writeFileSync(path.join(output, 'old-file.txt'), 'stale output');

  assert.throws(() => buildSite(root, output), { code: 'EEXIST' });
  assert.deepEqual(fs.readdirSync(output), ['old-file.txt']);
});

test('publish rejects symlinked site files before creating output', t => {
  const directory = tempDirectory(t);
  const output = path.join(directory, 'dist');
  fs.writeFileSync(path.join(directory, 'fixture.html'), '<p>Sample</p>');
  fs.symlinkSync('fixture.html', path.join(directory, 'index.html'));

  assert.throws(() => buildSite(directory, output), /Expected a regular site file, without symlinks: index\.html/);
  assert.equal(fs.existsSync(output), false);
});
