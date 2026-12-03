const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');

function createNavigationHarness() {
  const documentEvents = {};
  const buttonEvents = {};
  const attributes = new Map();
  const menuClasses = new Set();
  let focused = '';
  const firstLink = { focus: () => { focused = 'first-link'; }, addEventListener() {} };
  const hamburger = {
    setAttribute: (key, value) => attributes.set(key, value),
    getAttribute: key => attributes.get(key),
    addEventListener: (type, callback) => { buttonEvents[type] = callback; },
    contains: () => false,
    focus: () => { focused = 'hamburger'; }
  };
  const navLinks = {
    id: 'navLinks',
    classList: {
      toggle: (name, enabled) => enabled ? menuClasses.add(name) : menuClasses.delete(name)
    },
    querySelector: () => firstLink,
    querySelectorAll: () => [firstLink],
    contains: () => false
  };
  const document = {
    body: { style: {} },
    getElementById: id => ({ hamburger, navLinks, navbar: null })[id] || null,
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: (type, callback) => { documentEvents[type] = callback; }
  };
  const window = {
    location: { pathname: '/index.html' },
    scrollY: 0,
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    getComputedStyle: () => ({ display: 'flex' })
  };
  class FakeNode {}
  vm.runInNewContext(source, { document, window, Node: FakeNode });
  return {
    attributes, menuClasses, document, documentEvents, buttonEvents, hamburger,
    get focused() { return focused; },
    outsideTarget: new FakeNode()
  };
}

test('Escape closes the mobile menu and restores focus to the menu button', () => {
  const h = createNavigationHarness();
  h.buttonEvents.click();
  assert.equal(h.attributes.get('aria-expanded'), 'true');
  assert.equal(h.focused, 'first-link');

  h.documentEvents.keydown({ key: 'Escape' });
  assert.equal(h.attributes.get('aria-expanded'), 'false');
  assert.equal(h.menuClasses.has('open'), false);
  assert.equal(h.document.body.style.overflow, '');
  assert.equal(h.focused, 'hamburger');
});

test('pointer interaction outside the open menu closes it without trapping page scroll', () => {
  const h = createNavigationHarness();
  h.buttonEvents.click();
  h.documentEvents.pointerdown({ target: h.outsideTarget });
  assert.equal(h.attributes.get('aria-expanded'), 'false');
  assert.equal(h.document.body.style.overflow, '');
});

test('moving keyboard focus outside the open menu closes it', () => {
  const h = createNavigationHarness();
  h.buttonEvents.click();
  h.documentEvents.focusin({ target: h.outsideTarget });
  assert.equal(h.attributes.get('aria-expanded'), 'false');
  assert.equal(h.document.body.style.overflow, '');
});
