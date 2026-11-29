import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../contrast.mjs';
import * as prefs from '../preferences.mjs';
import * as hash from '../color-hash.mjs';

test('maintenance-quality-batch-01-improvement-01-save-canonicalizes-uppercase', () => {
  const storage = { value: null, setItem(_k, v) { this.value = v; } };
  assert.equal(prefs.saveColors(storage, { foreground: '#AABBCC', background: '#112233' }), true);
  assert.deepEqual(JSON.parse(storage.value), { foreground: '#aabbcc', background: '#112233' });
});

test('maintenance-quality-batch-01-improvement-02-load-canonicalizes-stored-case', () => {
  const storage = { getItem: () => JSON.stringify({ foreground: '#FF00AA', background: '#00AAFF' }) };
  assert.deepEqual(prefs.loadColors(storage), { foreground: '#ff00aa', background: '#00aaff' });
});

test('maintenance-quality-batch-01-improvement-03-swap-returns-lowercase-pair', () => {
  assert.deepEqual(prefs.swapColors({ foreground: '#ABCDEF', background: '#FEDCBA' }), {
    foreground: '#fedcba',
    background: '#abcdef',
  });
});

test('maintenance-quality-batch-01-improvement-04-absent-storage-item-skips-parse', () => {
  const storage = { getItem: () => null };
  assert.deepEqual(prefs.loadColors(storage), prefs.DEFAULT_COLORS);
});

test('maintenance-quality-batch-01-improvement-05-hash-rejects-empty-foreground', () => {
  assert.equal(hash.parseColorHash('#fg=&bg=%23ffffff'), null);
});

test('maintenance-quality-batch-01-improvement-06-hash-rejects-empty-background', () => {
  assert.equal(hash.parseColorHash('#fg=%23000000&bg='), null);
});

test('maintenance-quality-batch-01-improvement-07-hash-rejects-missing-color-fields', () => {
  assert.equal(hash.parseColorHash('#fg=%23000000'), null);
  assert.equal(hash.parseColorHash('#bg=%23ffffff'), null);
});

test('maintenance-quality-batch-01-improvement-08-readable-foreground-maximizes-neutral-contrast', () => {
  const bg = '#5a5a5a';
  const chosen = api.readableForeground(bg);
  const other = chosen === '#000000' ? '#ffffff' : '#000000';
  assert.ok(api.contrastRatio(chosen, bg) >= api.contrastRatio(other, bg));
});

test('maintenance-quality-batch-01-improvement-09-suggest-foreground-defaults-to-normal-aa', () => {
  const bg = '#cccccc';
  const fg = '#bbbbbb';
  assert.equal(api.suggestForeground(fg, bg), api.suggestForeground(fg, bg, 'normalAA'));
});

test('maintenance-quality-batch-01-improvement-10-large-aaa-boundary-is-inclusive', () => {
  assert.equal(api.meetsContrastTarget('#000000', '#ffffff', 'largeAAA'), true);
  assert.equal(api.meetsContrastTarget('#767676', '#ffffff', 'largeAAA'), true);
  assert.equal(api.meetsContrastTarget('#888888', '#ffffff', 'largeAAA'), false);
});

test('maintenance-quality-batch-01-improvement-11-contrast-targets-allowlist-is-frozen', () => {
  assert.throws(() => { api.CONTRAST_TARGETS.normalAA = 0; });
  assert.deepEqual(Object.keys(api.CONTRAST_TARGETS).sort(), ['largeAA', 'largeAAA', 'normalAA', 'normalAAA']);
});

test('maintenance-quality-batch-01-improvement-12-default-colors-are-frozen', () => {
  assert.throws(() => { prefs.DEFAULT_COLORS.foreground = '#000000'; });
});

test('maintenance-quality-batch-01-improvement-13-color-css-rejects-background-injection', () => {
  assert.throws(() => api.colorCss({ foreground: '#ffffff', background: '#000;height:0' }));
});

test('maintenance-quality-batch-01-improvement-14-report-passes-tracks-selected-target', () => {
  const colors = { foreground: '#888888', background: '#ffffff' };
  assert.equal(api.contrastReport(colors, 'normalAA').passes, false);
  assert.equal(api.contrastReport(colors, 'largeAA').passes, true);
});

test('maintenance-quality-batch-01-improvement-15-undefined-storage-loads-defaults', () => {
  assert.deepEqual(prefs.loadColors(undefined), prefs.DEFAULT_COLORS);
});