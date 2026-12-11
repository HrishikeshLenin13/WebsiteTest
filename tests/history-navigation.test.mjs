import assert from 'node:assert/strict';
import test from 'node:test';
import { colorHash, parseColorHash } from '../color-hash.mjs';

test('shared URL navigation does not replace the unshared workspace', async (t) => {
  function element() {
    const handlers = new Map();
    return {
      style: {},
      addEventListener(type, handler) { handlers.set(type, handler); },
      dispatch(type) { return handlers.get(type)(); },
      get selectedOptions() { return [{ text: this.value }]; },
    };
  }

  const elements = new Map();
  function select(selector) {
    if (!elements.has(selector)) elements.set(selector, element());
    return elements.get(selector);
  }

  const ownColors = { foreground: '#113355', background: '#ffeedd' };
  const sharedColors = { foreground: '#000000', background: '#ffffff' };
  let stored = JSON.stringify(ownColors);
  const win = element();
  win.localStorage = {
    getItem() { return stored; },
    setItem(_key, value) { stored = value; },
  };
  const loc = { hash: '', href: 'https://example.com/workbench' };
  let copied;
  const globals = {
    document: { querySelector: select },
    history: { replaceState(_state, _title, hash) { loc.hash = hash; } },
    location: loc,
    navigator: { clipboard: { async writeText(link) { copied = link; } } },
    window: win,
  };
  for (const [key, value] of Object.entries(globals)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    });
  }

  await import('../app.mjs');
  select('#target').value = 'largeAA';
  select('#target').dispatch('change');

  const palette = () => ({
    foreground: select('#foreground').value,
    background: select('#background').value,
  });
  await select('#copy-link').dispatch('click');
  assert.equal(loc.hash, '');
  assert.deepEqual(parseColorHash(new URL(copied).hash), { ...ownColors, target: 'largeAA' });
  assert.equal(select('#share-status').textContent, 'Share link copied.');

  loc.hash = colorHash(sharedColors, 'normalAAA');
  win.dispatch('hashchange');
  assert.deepEqual(palette(), sharedColors);
  assert.equal(select('#target').value, 'normalAAA');
  assert.deepEqual(JSON.parse(stored), ownColors);

  select('#foreground').value = '#223344';
  select('#foreground').dispatch('input');
  assert.equal(palette().foreground, '#223344');
  assert.equal(parseColorHash(loc.hash).foreground, '#223344');
  assert.deepEqual(JSON.parse(stored), ownColors);

  loc.hash = '';
  win.dispatch('hashchange');
  assert.deepEqual(palette(), ownColors);
  assert.equal(select('#target').value, 'largeAA');

  loc.hash = colorHash(sharedColors);
  win.dispatch('hashchange');
  assert.deepEqual(palette(), sharedColors);
  assert.equal(select('#target').value, 'normalAA');
});
