import assert from 'node:assert/strict';
import { test } from 'node:test';
import { colorHash, parseColorHash } from '../color-hash.mjs';
import { CONTRAST_TARGETS } from '../contrast.mjs';

const colors = { foreground: '#444444', background: '#eeeeee' };

test('a shared link preserves each supported contrast target', () => {
  for (const target of Object.keys(CONTRAST_TARGETS)) {
    const hash = colorHash(colors, target);
    assert.equal(new URLSearchParams(hash.slice(1)).get('target'), target);
    assert.deepEqual(parseColorHash(hash), { ...colors, target });
  }
});

test('legacy links and links with invalid or ambiguous targets preserve their colors', () => {
  const legacy = colorHash(colors);
  for (const suffix of ['', '&target=bogus', '&target=toString', '&target=normalAA&target=largeAA']) {
    assert.deepEqual(parseColorHash(legacy + suffix), colors);
  }
  assert.equal(colorHash(colors, 'constructor'), legacy);
});
