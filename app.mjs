import { contrastRatio, contrastLabel, contrastChecks, readableForeground, meetsContrastTarget, contrastReport, colorCss, suggestForeground } from './contrast.mjs';
import { loadColors, saveColors, resetColors, swapColors } from './preferences.mjs';
import { colorHash, parseColorHash } from './color-hash.mjs';
let storage;
try { storage = window.localStorage; } catch { /* Persistence is optional. */ }
const foreground = document.querySelector('#foreground');
const background = document.querySelector('#background');
const sample = document.querySelector('#sample');
const result = document.querySelector('#result');
const target = document.querySelector('#target');
let localColors = loadColors(storage);
let localTarget = 'normalAA';

function renderLocation() {
  const shared = parseColorHash(location.hash);
  const colors = shared ?? localColors;
  foreground.value = colors.foreground;
  background.value = colors.background;
  target.value = shared ? shared.target ?? 'normalAA' : localTarget;
  render();
}
function render() {
  document.querySelector('#adjust-status').textContent='';
  const ratio = contrastRatio(foreground.value, background.value);
  sample.style.color = foreground.value;
  sample.style.backgroundColor = background.value;
  const checks = contrastChecks(foreground.value, background.value);
  document.querySelector("#css-preview").textContent = colorCss({foreground:foreground.value,background:background.value});
  result.textContent = `${ratio.toFixed(2)}:1 — ${contrastLabel(ratio)}. AAA normal text: ${checks.normalAAA ? "pass" : "below threshold"}. Selected ${target.selectedOptions[0].text}: ${meetsContrastTarget(foreground.value,background.value,target.value) ? "pass" : "below threshold"}.`;
}
function replaceSharedHash() {
  history.replaceState(null, '', colorHash({ foreground: foreground.value, background: background.value }, target.value));
}
function update() {
  render();
  if (parseColorHash(location.hash)) {
    replaceSharedHash();
    return;
  }
  localColors = { foreground: foreground.value, background: background.value };
  saveColors(storage, localColors);
}
foreground.addEventListener('input', update);
background.addEventListener('input', update);
document.querySelector('#share').addEventListener('click', replaceSharedHash);
document.querySelector('#copy-link').addEventListener('click', async () => {
  const link = new URL(location.href);
  link.hash = colorHash({ foreground: foreground.value, background: background.value }, target.value);
  const status = document.querySelector('#share-status');
  try {
    await navigator.clipboard.writeText(link.href);
    status.textContent = 'Share link copied.';
  } catch {
    status.textContent = 'Use Share pair in URL, then copy the address from your browser.';
  }
});
document.querySelector('#swap').addEventListener('click', () => {
  const next = swapColors({ foreground: foreground.value, background: background.value });
  foreground.value = next.foreground; background.value = next.background; update();
});
document.querySelector('#reset').addEventListener('click', () => {
  localColors = resetColors(storage);
  localTarget = target.value;
  history.replaceState(null, "", location.pathname + location.search);
  renderLocation();
});
renderLocation();

// Navigation previews shared colors without overwriting local preferences.
window.addEventListener('hashchange', renderLocation);

document.querySelector('#suggest').addEventListener('click', () => { foreground.value = readableForeground(background.value); update(); });
target.addEventListener('change', () => {
  render();
  if (parseColorHash(location.hash)) replaceSharedHash();
  else localTarget = target.value;
});

document.querySelector('#download').addEventListener('click', () => {
  const report=contrastReport({foreground:foreground.value,background:background.value},target.value);
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='contrast-report.json';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});

document.querySelector('#copy-css').addEventListener('click', async () => {
  const status=document.querySelector('#copy-status');
  try { await navigator.clipboard.writeText(colorCss({foreground:foreground.value,background:background.value})); status.textContent='CSS copied.'; }
  catch { status.textContent='Copy was unavailable. Select the CSS preview to copy it manually.'; }
});

document.querySelector('#adjust-target').addEventListener('click',()=>{
  const next=suggestForeground(foreground.value,background.value,target.value);
  const status=document.querySelector('#adjust-status');
  if(next===null){status.textContent='This target cannot be reached with the current background. Try a different background or target.';return;}
  const changed=next!==foreground.value;
  foreground.value=next;update();
  status.textContent=changed?'Text adjusted to meet the selected target.':'The current text already meets the selected target.';
});
