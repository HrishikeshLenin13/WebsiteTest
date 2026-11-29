export const DEFAULT_COLORS = Object.freeze({ foreground: '#193c47', background: '#f2f7f5' });
const KEY = 'website-test.colors.v1';
const valid = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
const canonical = value => value.toLowerCase();
export function loadColors(storage) {
  try {
    const raw = storage?.getItem(KEY);
    if (raw == null) return { ...DEFAULT_COLORS };
    const saved = JSON.parse(raw);
    if (saved && valid(saved.foreground) && valid(saved.background)) {
      return { foreground: canonical(saved.foreground), background: canonical(saved.background) };
    }
  } catch { /* A blocked or corrupt store leaves the workbench usable. */ }
  return { ...DEFAULT_COLORS };
}
export function saveColors(storage, colors) {
  if (!colors || !valid(colors.foreground) || !valid(colors.background)) return false;
  const pair = { foreground: canonical(colors.foreground), background: canonical(colors.background) };
  try { storage.setItem(KEY, JSON.stringify(pair)); return true; } catch { return false; }
}
export function resetColors(storage) {
  try { storage.removeItem(KEY); } catch { /* Storage is optional. */ }
  return { ...DEFAULT_COLORS };
}

export function swapColors(colors) {
  if (!colors || !valid(colors.foreground) || !valid(colors.background)) throw new TypeError('Use two six-digit colors.');
  return { foreground: canonical(colors.background), background: canonical(colors.foreground) };
}
