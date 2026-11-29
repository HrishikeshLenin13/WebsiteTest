import { normalizeHex, CONTRAST_TARGETS } from './contrast.mjs';
const isTarget = (target) => typeof target === 'string' && Object.hasOwn(CONTRAST_TARGETS, target);

export function colorHash(colors, target) {
  const values = new URLSearchParams({
    fg: normalizeHex(colors.foreground),
    bg: normalizeHex(colors.background),
  });
  if (isTarget(target)) values.set('target', target);
  return '#' + values.toString();
}
export function parseColorHash(hash) {
  if (typeof hash !== 'string' || hash.length > 512) return null;
  try {
    const values = new URLSearchParams(hash.replace(/^#/, ''));
    if (values.getAll('fg').length !== 1 || values.getAll('bg').length !== 1) return null;
    const fg = values.get('fg'), bg = values.get('bg');
    if (fg == null || bg == null || fg === '' || bg === '') return null;
    const pair = { foreground: normalizeHex(fg), background: normalizeHex(bg) };
    const targets = values.getAll('target');
    if (targets.length === 1 && isTarget(targets[0])) pair.target = targets[0];
    return pair;
  } catch { return null; }
}
