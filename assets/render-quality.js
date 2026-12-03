// Rendering only: never changes scientific calculations, particle counts or export timing.
export class RenderBudget {
  constructor(mode = 'auto') { this.setMode(mode); }
  setMode(mode) {
    this.mode = ['auto', 'smooth', 'full'].includes(mode) ? mode : 'auto';
    this.level = this.mode === 'auto' ? 'balanced' : this.mode;
    this.reset();
  }
  reset() { this.last = null; this.elapsed = 0; this.slow = 0; this.count = 0; }
  sample(now) {
    const dt = this.last === null ? 0 : now - this.last;
    this.last = now;
    if (dt <= 0 || dt > 2000) { this.elapsed = this.slow = this.count = 0; return false; }
    if (this.mode !== 'auto' || this.level === 'smooth') return false;
    this.elapsed += dt;
    // Allow initial shader compilation / first paint to settle.
    if (this.elapsed < 2000) return false;
    this.count++;
    if (dt > 28) this.slow++;
    if (this.elapsed < 5000) return false;
    const lower = this.count > 0 && this.slow / this.count > 0.6;
    this.reset();
    if (lower) this.level = 'smooth';
    return lower;
  }
  // ui: the interface scale from ui-scale.css (--ui, 2 on a 4K screen). Big screens get a bigger pixel budget (times ui²)
  // in auto and full, so a 4K screen still draws close to one pixel per CSS pixel instead of half; smooth stays small
  // because it is the fallback for slow graphics cards.
  pixelRatio(w, h, device = 1, fullCap = 1.5, ui = 1) {
    const full = this.level === 'full', smooth = this.level === 'smooth';
    const cap = full ? fullCap : smooth ? 1 : 1.25;
    const pixels = (full ? 3.4e6 : smooth ? 1.2e6 : 2e6) * (smooth ? 1 : Math.max(1, ui) ** 2);
    return Math.min(device || 1, cap, Math.sqrt(pixels / Math.max(1, w * h)));
  }
}

export class FramePacer {
  constructor() { this.next = null; }
  ready(now) {
    const interval = 1000 / 60;
    if (this.next === null) this.next = now;
    if (now < this.next - 0.5) return false;
    this.next += interval;
    if (this.next < now) this.next = now + interval;
    return true;
  }
}

// The interface scale --ui set by ui-scale.css (1 when the page does not load it).
export function uiScale() {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui'));
  return v > 1 ? v : 1;
}

// 元素在畫面上實際的 CSS zoom(連祖先一起算):畫布多畫幾倍像素、滑鼠座標除回來都用它。有 currentCSSZoom 的瀏覽器直接用,
// 沒有的(較舊的 Safari)把每一層算出來的 zoom 乘起來。2026-12-02 起資訊卡(控制面板、譜、元件標籤)照 --ui-info 放大,
// 和 --ui 不一定相同,所以不能再拿 uiScale() 代替
// 資訊卡的倍數 --ui-info(見 ui-scale.css;手機與錄影時等於 --ui);畫在畫布上的標籤用。沒有載入 ui-scale.css 時是 1
export function infoScale() {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-info'));
  return v > 0 ? v : 1;
}

export function cssZoom(el) {
  if (el && typeof el.currentCSSZoom === 'number') return el.currentCSSZoom;
  let z = 1;
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    const v = parseFloat(getComputedStyle(e).zoom);
    if (v > 0) z *= v;
  }
  return z;
}

// 中英切換(assets/i18n.js,2026-11-06);沒有載入 i18n.js 時(測試)一律中文
const zhEn = globalThis.zhEn ?? ((zh) => zh);

export function createQualityControls({ host, onChange }) {
  let saved;
  try { saved = localStorage.getItem('instrument-render-quality'); } catch { /* optional */ }
  const budget = new RenderBudget(saved);
  const pacer = new FramePacer();
  const label = document.createElement('label');
  label.className = 'quality-control';
  const caption = document.createElement('span'); caption.textContent = zhEn('畫質', 'Quality');
  const select = document.createElement('select'); select.setAttribute('aria-label', zhEn('3D 畫質', '3D quality'));
  for (const [value, text] of [['auto', zhEn('自動', 'Auto')], ['smooth', zhEn('流暢', 'Smooth')], ['full', zhEn('完整', 'Full')]]) {
    const option = document.createElement('option'); option.value = value; option.textContent = text; select.append(option);
  }
  select.value = budget.mode;
  select.disabled = true;
  label.append(caption, select);
  document.querySelector(host).append(label);
  const sync = () => {
    select.options[0].textContent = budget.level === 'smooth' && budget.mode === 'auto' ? zhEn('自動・流暢', 'Auto · smooth') : zhEn('自動', 'Auto');
    label.title = zhEn('自動會依播放狀況降低特效；流暢優先保留旋轉與動畫；完整保留陰影與後製。', 'Auto turns effects down when playback struggles; Smooth keeps rotation and motion fluid; Full keeps shadows and post-processing.');
  };
  select.addEventListener('change', () => {
    budget.setMode(select.value);
    try { localStorage.setItem('instrument-render-quality', budget.mode); } catch { /* optional */ }
    sync(); onChange();
  });
  sync();
  // Explicit, local-only diagnostic view. No telemetry or hardware data is sent.
  const diagnostic = new URLSearchParams(location.search).has('perf');
  const output = diagnostic ? document.createElement('output') : null;
  if (output) { output.id = 'render-performance'; document.body.append(output); }
  let rendererRef, diagnosticAt = 0, diagnosticFrames = 0, gpu = '';
  document.addEventListener('visibilitychange', () => {
    budget.reset(); pacer.next = null; diagnosticAt = 0; diagnosticFrames = 0;
  });
  return {
    budget,
    shouldRender: now => pacer.ready(now),
    pixelRatio: (w, h, cap) => budget.pixelRatio(w, h, devicePixelRatio, cap, uiScale()),
    configure(renderer, composer, bloom, { recording = false, ao = null } = {}) {
      const full = recording || budget.level === 'full';
      rendererRef = renderer;
      select.disabled = recording;
      renderer.shadowMap.enabled = full;
      renderer.shadowMap.needsUpdate = true;
      bloom.enabled = full || budget.level !== 'smooth';
      if (ao) ao.enabled = full;
      for (const target of [composer.renderTarget1, composer.renderTarget2]) {
        const samples = full ? 4 : 0;
        if (target.samples !== samples) { target.samples = samples; target.dispose(); }
      }
      if (output && !gpu) {
        const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
        gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      }
    },
    observe(now) {
      if (budget.sample(now)) { sync(); onChange(); }
      if (!output || !rendererRef) return;
      if (!diagnosticAt) diagnosticAt = now;
      diagnosticFrames++;
      if (now - diagnosticAt >= 1000) {
        const fps = Math.round(diagnosticFrames * 1000 / (now - diagnosticAt));
        output.textContent = `${fps} FPS · ${budget.level} · DPR ${rendererRef.getPixelRatio().toFixed(2)} · ${gpu}`;
        diagnosticAt = now; diagnosticFrames = 0;
      }
    },
  };
}
