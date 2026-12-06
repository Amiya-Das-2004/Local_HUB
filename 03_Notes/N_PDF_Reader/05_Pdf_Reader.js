/**
 * 03_Notes/N_PDF_Reader/05_Pdf_Reader.js
 * The in-app PDF reader (PDF.js): used by the docked side panel and the floating window
 * (J_Paper_PDFs/08_PDF_Viewer.js). Fast on big papers:
 *   - pages are empty boxes until they come near the screen (IntersectionObserver), then drawn one
 *     at a time, nearest first; pages far away are freed again;
 *   - zoom stretches the current pictures at once and redraws them sharp a moment later;
 *   - text is read in PDF.js's background worker.
 * Each drawn page has: the picture (canvas), a highlight layer (lasting colours + the link target),
 * and PDF.js's invisible text layer (select / copy / find). Selection links, snips and the
 * highlight menu are added by 06_Pdf_Reader_Tools.js.
 */

import { LoadPdfJs, OpenPdfDocument } from './02_PdfJs_Loader.js';
import { PdfAnnotationsForKey, PDF_HIGHLIGHT_COLORS } from './04_Pdf_Annotations.js';
import { Icon } from '../04_Icons.js';

const PR_CSS_UNITS = 96 / 72;          // 100 % zoom = a PDF point drawn as 1.333 screen pixels
const PR_ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4];
const PR_RENDER_MARGIN = '900px 0px';  // start drawing a page this far before it is on screen
const PR_KEEP_PAGES = 6;               // drawn pages kept this many pages away from the view
const PR_MAX_CANVAS_PIXELS = 16e6;

function ensurePdfReaderStyles() {
  if (typeof document === 'undefined' || document.getElementById('pdf-reader-styles')) return;
  const st = document.createElement('style');
  st.id = 'pdf-reader-styles';
  st.textContent = `
    .pr-root { display: flex; flex-direction: column; height: 100%; min-height: 0; position: relative; }
    .pr-bar { display: flex; align-items: center; gap: 4px; padding: 5px 8px; flex-wrap: wrap; flex-shrink: 0;
      border-bottom: 1px solid var(--border, #2a2e40); background: var(--surface, #181b27); font: 12px/1.2 system-ui, sans-serif; }
    .pr-btn { height: 26px; min-width: 26px; padding: 0 6px; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      border-radius: 6px; border: 1px solid transparent; background: transparent; color: var(--text, #e8eaf2); cursor: pointer; font: inherit; }
    .pr-btn:hover { background: rgba(127,127,127,.16); border-color: var(--border, #2a2e40); }
    .pr-btn.is-on { background: rgba(139,92,246,.18); border-color: #8b5cf6; color: #c4b5fd; }
    .pr-btn:disabled { opacity: .45; cursor: default; }
    .pr-input { height: 24px; border-radius: 6px; border: 1px solid var(--border, #2a2e40); background: var(--card, #1c1f2e);
      color: var(--text, #e8eaf2); font: inherit; padding: 0 6px; outline: none; }
    .pr-input:focus { border-color: #8b5cf6; }
    .pr-page-input { width: 42px; text-align: center; }
    .pr-find-input { width: 120px; }
    .pr-dim { color: var(--text-dim, #8b90a5); white-space: nowrap; }
    .pr-sep { width: 1px; height: 18px; background: var(--border, #2a2e40); margin: 0 2px; }
    .pr-grow { flex: 1; }
    .pr-scroll { flex: 1; min-height: 0; overflow: auto; position: relative; background: #565b66; overscroll-behavior: contain; }
    .pr-pages { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 12px 10px 40px;
      width: max-content; min-width: 100%; box-sizing: border-box; }
    .pr-page { position: relative; flex: none; background: #fff; box-shadow: 0 1px 5px rgba(0,0,0,.35); }
    .pr-page > canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .pr-page-num { position: absolute; left: -2px; bottom: -16px; font: 10px/1 system-ui, sans-serif; color: #e5e7eb; opacity: .7; }
    .pr-hl { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
    .pr-hl-box { position: absolute; border-radius: 2px; mix-blend-mode: multiply; }
    .pr-hl-target { outline: 2px solid #7c3aed; outline-offset: 1px; background: rgba(124,58,237,.14); border-radius: 3px;
      mix-blend-mode: normal; animation: prPulse 1.1s ease-in-out 3; }
    @keyframes prPulse { 0%, 100% { outline-color: #7c3aed; } 50% { outline-color: #f59e0b; box-shadow: 0 0 0 4px rgba(245,158,11,.35); } }
    .pr-msg { padding: 24px 16px; color: #f1f5f9; font: 13px/1.5 system-ui, sans-serif; text-align: center; }
    .pr-page .textLayer { z-index: 2; }
    .pr-page .textLayer .pr-find-hit { background: rgba(249,115,22,.45); border-radius: 2px; }
    .pr-page .textLayer .pr-find-hit.is-current { background: rgba(234,88,12,.75); }
    /* PDF.js text layer (pdfjs-dist 4.10 web/pdf_viewer.css) */
    .textLayer { position: absolute; text-align: initial; inset: 0; overflow: clip; opacity: 1; line-height: 1;
      -webkit-text-size-adjust: none; text-size-adjust: none; forced-color-adjust: none; transform-origin: 0 0; caret-color: CanvasText; }
    .textLayer :is(span, br) { color: transparent; position: absolute; white-space: pre; cursor: text; transform-origin: 0% 0%; }
    .textLayer > :not(.markedContent), .textLayer .markedContent span:not(.markedContent) { z-index: 1; }
    .textLayer span.markedContent { top: 0; height: 0; }
    .textLayer span[role="img"] { user-select: none; cursor: default; }
    .textLayer ::selection { background: rgba(0, 90, 255, 0.28); }
    .textLayer br::selection { background: transparent; }
    .textLayer .endOfContent { display: block; position: absolute; inset: 100% 0 0; z-index: 0; cursor: default; user-select: none; }
    .textLayer.selecting .endOfContent { top: 0; }
  `;
  document.head.appendChild(st);
}

function prSetPageSize(p, scale) {
  p.div.style.width = `${Math.floor(p.w1 * scale)}px`;
  p.div.style.height = `${Math.floor(p.h1 * scale)}px`;
  p.div.style.setProperty('--scale-factor', String(scale));
  p.div.style.setProperty('--total-scale-factor', String(scale));
  p.div.style.setProperty('--user-unit', '1');
  p.div.style.setProperty('--scale-round-x', '1px');
  p.div.style.setProperty('--scale-round-y', '1px');
}

/**
 * Builds the reader inside `host` and opens the PDF from `bytes`.
 * options: entry (library entry; its key selects the highlights), onReady(reader), onError(err).
 * Returns the reader at once; `reader.ready` resolves when the first page can be drawn.
 */
export function CreatePdfReader(host, { entry = null, bytes, onReady = null, onError = null } = {}) {
  ensurePdfReaderStyles();
  const root = document.createElement('div');
  root.className = 'pr-root';
  root.innerHTML = `
    <div class="pr-bar">
      <button type="button" class="pr-btn" data-pr="prev" title="Previous page">${Icon('chevron-down', { size: 14, cls: 'rotate-180' })}</button>
      <input class="pr-input pr-page-input" value="1" title="Page — type a number and press Enter" />
      <span class="pr-dim pr-page-count">/ …</span>
      <button type="button" class="pr-btn" data-pr="next" title="Next page">${Icon('chevron-down', { size: 14 })}</button>
      <span class="pr-sep"></span>
      <button type="button" class="pr-btn" data-pr="zoom-out" title="Zoom out (Ctrl + scroll)">−</button>
      <button type="button" class="pr-btn pr-zoom-label" data-pr="fit" title="Fit to width">100%</button>
      <button type="button" class="pr-btn" data-pr="zoom-in" title="Zoom in (Ctrl + scroll)">+</button>
      <span class="pr-sep"></span>
      <input class="pr-input pr-find-input" placeholder="Find…" title="Find in the PDF — Enter: next, Shift+Enter: previous" />
      <span class="pr-dim pr-find-count"></span>
      <span class="pr-grow"></span>
      <span class="pr-bar-tools" style="display:inline-flex;gap:4px;align-items:center"></span>
    </div>
    <div class="pr-scroll" tabindex="-1"><div class="pr-msg">Opening the PDF…</div></div>`;
  host.innerHTML = '';
  host.appendChild(root);

  const scrollEl = root.querySelector('.pr-scroll');
  const pageInput = root.querySelector('.pr-page-input');
  const pageCount = root.querySelector('.pr-page-count');
  const zoomLabel = root.querySelector('.pr-zoom-label');
  const findInput = root.querySelector('.pr-find-input');
  const findCount = root.querySelector('.pr-find-count');
  const pagesEl = document.createElement('div');
  pagesEl.className = 'pr-pages';

  let lib = null;
  let doc = null;
  let destroyed = false;
  let scale = 1;
  let fitMode = true;
  const pages = [];
  const visible = new Set();
  let io = null;
  let queueBusy = false;
  let zoomTimer = null;
  let target = null; // { annId, rects } — the link target outlined until the user clicks elsewhere
  const textCache = new Map(); // page → plain text (for Find)
  let find = { query: '', matches: [], i: -1 };
  const renderedHooks = [];

  const reader = {
    el: root,
    entry,
    get doc() { return doc; },
    get lib() { return lib; },
    get scale() { return scale; },
    pages,
    scrollEl,
    pagesEl,
    barTools: root.querySelector('.pr-bar-tools'),
    ready: null,
    onPageRendered(fn) { renderedHooks.push(fn); },
    pageAt(n) { return pages[n - 1] || null; },
    currentPage,
    goTo,
    setScale,
    refreshHighlights,
    clearTarget() { target = null; refreshHighlights(); },
    renderRegion,
    destroy
  };

  function currentPage() {
    const y = scrollEl.scrollTop + scrollEl.clientHeight * 0.3;
    let cur = 1;
    for (const p of pages) {
      if (p.div.offsetTop <= y) cur = p.n; else break;
    }
    return cur;
  }

  function fitScale() {
    const p = pages[0];
    if (!p) return 1;
    const avail = Math.max(120, scrollEl.clientWidth - 24);
    return Math.min(4 * PR_CSS_UNITS, Math.max(0.25 * PR_CSS_UNITS, avail / p.w1));
  }

  function updateZoomLabel() {
    zoomLabel.textContent = `${Math.round((scale / PR_CSS_UNITS) * 100)}%`;
  }

  // ---------- drawing ----------
  // Returns 'ok', 'stale' (zoom changed or cancelled — draw again) or 'error'.
  async function renderPage(p) {
    if (destroyed || !doc || (p.rendered === scale && p.canvas)) return 'ok';
    const s = scale;
    try {
      if (!p.pageObj) p.pageObj = await doc.getPage(p.n);
      const page = p.pageObj;
      const vp1 = page.getViewport({ scale: 1 });
      if (Math.abs(vp1.width - p.w1) > 0.5 || Math.abs(vp1.height - p.h1) > 0.5) {
        p.w1 = vp1.width; p.h1 = vp1.height;
        prSetPageSize(p, s);
      }
      const vp = page.getViewport({ scale: s });
      let ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (vp.width * vp.height * ratio * ratio > PR_MAX_CANVAS_PIXELS) ratio = Math.sqrt(PR_MAX_CANVAS_PIXELS / (vp.width * vp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(vp.width * ratio);
      canvas.height = Math.floor(vp.height * ratio);
      const task = page.render({
        canvasContext: canvas.getContext('2d', { alpha: false }),
        viewport: vp,
        transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : null
      });
      p.task = task;
      await task.promise;
      p.task = null;
      if (destroyed || s !== scale) return 'stale'; // zoom changed meanwhile: a newer draw follows
      if (p.canvas) p.canvas.remove();
      p.div.insertBefore(canvas, p.div.firstChild);
      p.canvas = canvas;

      const textDiv = document.createElement('div');
      textDiv.className = 'textLayer';
      const tl = new lib.TextLayer({ textContentSource: page.streamTextContent(), container: textDiv, viewport: vp });
      await tl.render();
      if (destroyed || s !== scale) return 'stale';
      if (p.textDiv) p.textDiv.remove();
      p.div.appendChild(textDiv);
      p.textDiv = textDiv;
      p.rendered = s;
      drawHighlights(p);
      markFindHits(p);
      renderedHooks.forEach(fn => { try { fn(p); } catch (_) { /* a hook never stops drawing */ } });
      return 'ok';
    } catch (err) {
      p.task = null;
      if (err && err.name === 'RenderingCancelledException') return 'stale';
      console.warn('[PDF reader] page', p.n, err);
      return 'error';
    }
  }

  function freePage(p) {
    if (p.task) { try { p.task.cancel(); } catch (_) { } p.task = null; }
    if (p.canvas) { p.canvas.width = 0; p.canvas.height = 0; p.canvas.remove(); p.canvas = null; }
    if (p.textDiv) { p.textDiv.remove(); p.textDiv = null; }
    p.rendered = 0;
  }

  async function pumpQueue() {
    if (queueBusy || destroyed) return;
    queueBusy = true;
    try {
      for (;;) {
        if (destroyed) break;
        const cur = currentPage();
        const next = Array.from(visible)
          .map(n => pages[n - 1])
          .filter(p => p && (p.rendered !== scale || !p.canvas))
          .sort((a, b) => Math.abs(a.n - cur) - Math.abs(b.n - cur))[0];
        if (!next) break;
        const res = await renderPage(next);
        if (res === 'error') { visible.delete(next.n); next.failed = true; } // do not loop on a broken page
      }
    } finally {
      queueBusy = false;
    }
  }

  function onIntersect(entries) {
    entries.forEach((e) => {
      const n = Number(e.target.dataset.page);
      if (e.isIntersecting) visible.add(n); else visible.delete(n);
    });
    const cur = currentPage();
    pages.forEach((p) => {
      if ((p.canvas || p.task) && !visible.has(p.n) && Math.abs(p.n - cur) > PR_KEEP_PAGES) freePage(p);
    });
    pumpQueue();
  }

  // ---------- highlights ----------
  function drawHighlights(p) {
    if (!p || !p.div) return;
    let layer = p.hlDiv;
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'pr-hl';
      p.div.appendChild(layer);
      p.hlDiv = layer;
    }
    layer.innerHTML = '';
    const anns = entry ? PdfAnnotationsForKey(entry.key) : [];
    const box = (r, cls, fill) => {
      const d = document.createElement('div');
      d.className = cls;
      d.style.left = `${r.x * 100}%`;
      d.style.top = `${r.y * 100}%`;
      d.style.width = `${r.w * 100}%`;
      d.style.height = `${r.h * 100}%`;
      if (fill) d.style.background = fill;
      layer.appendChild(d);
    };
    anns.forEach((a) => {
      const c = a.color && PDF_HIGHLIGHT_COLORS[a.color];
      if (!c) return;
      (a.rects || []).filter(r => r.p === p.n).forEach(r => box(r, 'pr-hl-box', c.fill));
    });
    if (target) (target.rects || []).filter(r => r.p === p.n).forEach(r => box(r, 'pr-hl-box pr-hl-target', ''));
  }

  function refreshHighlights() {
    pages.forEach(p => { if (p.hlDiv || p.canvas) drawHighlights(p); });
  }

  // ---------- zoom / navigation ----------
  function setScale(next, { keepFit = false } = {}) {
    if (!pages.length) return;
    if (next === 'fit') { fitMode = true; next = fitScale(); } else if (!keepFit) fitMode = false;
    next = Math.min(4 * PR_CSS_UNITS, Math.max(0.25 * PR_CSS_UNITS, next));
    if (Math.abs(next - scale) < 1e-3) { updateZoomLabel(); return; }
    // Keep the same spot of the same page in view
    const cur = currentPage();
    const p = pages[cur - 1];
    const within = p ? (scrollEl.scrollTop - p.div.offsetTop) / Math.max(1, p.div.offsetHeight) : 0;
    const xFrac = scrollEl.scrollWidth > scrollEl.clientWidth ? (scrollEl.scrollLeft + scrollEl.clientWidth / 2) / scrollEl.scrollWidth : 0.5;
    scale = next;
    pages.forEach((q) => {
      if (q.task) { try { q.task.cancel(); } catch (_) { } q.task = null; }
      prSetPageSize(q, scale);
    });
    if (p) scrollEl.scrollTop = p.div.offsetTop + within * p.div.offsetHeight;
    if (scrollEl.scrollWidth > scrollEl.clientWidth) scrollEl.scrollLeft = xFrac * scrollEl.scrollWidth - scrollEl.clientWidth / 2;
    updateZoomLabel();
    // The stretched pictures stay until the sharp ones are ready
    clearTimeout(zoomTimer);
    zoomTimer = setTimeout(() => { pumpQueue(); }, 160);
  }

  function zoomStep(dir) {
    const z = scale / PR_CSS_UNITS;
    const steps = dir > 0 ? PR_ZOOM_STEPS.filter(s => s > z + 0.001) : PR_ZOOM_STEPS.filter(s => s < z - 0.001).reverse();
    if (steps.length) setScale(steps[0] * PR_CSS_UNITS);
  }

  /**
   * Shows a place in the PDF: { page, rects?, annId? }. With rects the boxes are outlined (link
   * target) until the user clicks in the PDF; the first box is placed in the upper third of the view.
   */
  async function goTo(where = {}) {
    if (reader.ready) await reader.ready;
    if (destroyed || !pages.length) return;
    const rects = Array.isArray(where.rects) ? where.rects : [];
    const n = Math.min(pages.length, Math.max(1, parseInt(where.page || (rects[0] && rects[0].p) || 1, 10)));
    const p = pages[n - 1];
    target = rects.length ? { annId: where.annId || '', rects } : null;
    const first = rects.filter(r => r.p === n).sort((a, b) => a.y - b.y)[0];
    const y = p.div.offsetTop + (first ? first.y * p.div.offsetHeight : 0) - (first ? scrollEl.clientHeight * 0.3 : 8);
    scrollEl.scrollTop = Math.max(0, y);
    if (first && scrollEl.scrollWidth > scrollEl.clientWidth) {
      const x = p.div.offsetLeft + (first.x + first.w / 2) * p.div.offsetWidth;
      scrollEl.scrollLeft = Math.max(0, x - scrollEl.clientWidth / 2);
    }
    pageInput.value = String(n);
    refreshHighlights();
    visible.add(n);
    pumpQueue();
  }

  // ---------- find ----------
  async function pageText(n) {
    if (textCache.has(n)) return textCache.get(n);
    const page = pages[n - 1].pageObj || (pages[n - 1].pageObj = await doc.getPage(n));
    const tc = await page.getTextContent();
    const text = tc.items.map(it => it.str || '').join('');
    textCache.set(n, text);
    return text;
  }

  async function runFind(query, dir = 1) {
    const q = String(query || '').trim().toLowerCase();
    if (!q || !doc) {
      find = { query: '', matches: [], i: -1 };
      findCount.textContent = '';
      pages.forEach(markFindHits);
      return;
    }
    if (find.query !== q) {
      findCount.textContent = '…';
      const matches = [];
      for (let n = 1; n <= pages.length; n++) {
        const t = (await pageText(n)).toLowerCase();
        let occ = 0;
        for (let i = t.indexOf(q); i >= 0; i = t.indexOf(q, i + q.length)) matches.push({ page: n, occ: occ++ });
        if (findInput.value.trim().toLowerCase() !== q) return; // typing went on
      }
      const cur = currentPage();
      find = { query: q, matches, i: -1 };
      const startIdx = matches.findIndex(m => m.page >= cur);
      find.i = dir > 0 ? (startIdx >= 0 ? startIdx : 0) - 1 : (startIdx >= 0 ? startIdx : matches.length);
    }
    if (!find.matches.length) {
      findCount.textContent = 'no match';
      pages.forEach(markFindHits);
      return;
    }
    find.i = (find.i + dir + find.matches.length) % find.matches.length;
    findCount.textContent = `${find.i + 1} / ${find.matches.length}`;
    const m = find.matches[find.i];
    pages.forEach(markFindHits);
    const p = pages[m.page - 1];
    const hit = p.textDiv && p.textDiv.querySelector('.pr-find-hit.is-current');
    if (hit) {
      const top = p.div.offsetTop + hit.offsetTop;
      if (top < scrollEl.scrollTop || top > scrollEl.scrollTop + scrollEl.clientHeight - 40) scrollEl.scrollTop = top - scrollEl.clientHeight * 0.3;
    } else {
      scrollEl.scrollTop = p.div.offsetTop - 8;
    }
  }

  // Marks the spans that hold the matches of this page (after its text layer is drawn).
  function markFindHits(p) {
    if (!p || !p.textDiv) return;
    p.textDiv.querySelectorAll('.pr-find-hit').forEach(s => s.classList.remove('pr-find-hit', 'is-current'));
    if (!find.query) return;
    const pageMatches = find.matches.filter(m => m.page === p.n);
    if (!pageMatches.length) return;
    const spans = Array.from(p.textDiv.querySelectorAll('span')).filter(s => !s.classList.contains('markedContent') && !s.querySelector('span'));
    const starts = [];
    let all = '';
    spans.forEach((s) => { starts.push(all.length); all += s.textContent; });
    const low = all.toLowerCase();
    const q = find.query;
    let occ = 0;
    for (let i = low.indexOf(q); i >= 0; i = low.indexOf(q, i + q.length), occ++) {
      const isCur = find.matches[find.i] && find.matches[find.i].page === p.n && find.matches[find.i].occ === occ;
      if (!pageMatches.some(m => m.occ === occ)) continue;
      const end = i + q.length;
      spans.forEach((s, k) => {
        const a = starts[k];
        const b = a + s.textContent.length;
        if (a < end && b > i) {
          s.classList.add('pr-find-hit');
          if (isCur) s.classList.add('is-current');
        }
      });
    }
  }

  // ---------- snip support ----------
  /**
   * A sharp picture of part of a page: frac = { x, y, w, h } (0–1). The page is drawn again at a
   * scale that gives about `targetWidth` pixels for the part (between 1× and 4× of 100 %).
   * Returns a data URL (WebP, PNG fallback).
   */
  async function renderRegion(n, frac, targetWidth = 1600) {
    const page = pages[n - 1].pageObj || (pages[n - 1].pageObj = await doc.getPage(n));
    const vp1 = page.getViewport({ scale: 1 });
    let s = targetWidth / Math.max(1, frac.w * vp1.width);
    s = Math.min(4 * PR_CSS_UNITS, Math.max(PR_CSS_UNITS, s));
    while (vp1.width * vp1.height * s * s > PR_MAX_CANVAS_PIXELS && s > 1) s *= 0.85;
    const vp = page.getViewport({ scale: s });
    const full = document.createElement('canvas');
    full.width = Math.floor(vp.width);
    full.height = Math.floor(vp.height);
    await page.render({ canvasContext: full.getContext('2d', { alpha: false }), viewport: vp }).promise;
    const sx = Math.round(frac.x * full.width), sy = Math.round(frac.y * full.height);
    const sw = Math.max(1, Math.round(frac.w * full.width)), sh = Math.max(1, Math.round(frac.h * full.height));
    const out = document.createElement('canvas');
    out.width = sw; out.height = sh;
    out.getContext('2d').drawImage(full, sx, sy, sw, sh, 0, 0, sw, sh);
    full.width = 0; full.height = 0;
    let url = out.toDataURL('image/webp', 0.92);
    if (!url.startsWith('data:image/webp')) url = out.toDataURL('image/png');
    return url;
  }

  function destroy() {
    destroyed = true;
    if (io) io.disconnect();
    clearTimeout(zoomTimer);
    pages.forEach(freePage);
    if (doc) { try { doc.destroy(); } catch (_) { } }
    root.remove();
  }

  // ---------- events ----------
  root.querySelector('.pr-bar').addEventListener('click', (e) => {
    const act = e.target.closest('[data-pr]')?.getAttribute('data-pr');
    if (!act) return;
    if (act === 'prev') goTo({ page: currentPage() - 1 });
    else if (act === 'next') goTo({ page: currentPage() + 1 });
    else if (act === 'zoom-in') zoomStep(1);
    else if (act === 'zoom-out') zoomStep(-1);
    else if (act === 'fit') setScale('fit');
  });
  pageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); goTo({ page: parseInt(pageInput.value, 10) || 1 }); }
  });
  findInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); runFind(findInput.value, e.shiftKey ? -1 : 1); }
    if (e.key === 'Escape') { findInput.value = ''; runFind(''); }
  });
  findInput.addEventListener('input', () => { if (!findInput.value.trim()) runFind(''); });
  scrollEl.addEventListener('wheel', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    zoomStep(e.deltaY < 0 ? 1 : -1);
  }, { passive: false });
  let scrollRaf = 0;
  scrollEl.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      if (document.activeElement !== pageInput) pageInput.value = String(currentPage());
    });
  }, { passive: true });
  // A click inside the PDF ends the link-target outline
  scrollEl.addEventListener('mousedown', (e) => {
    if (target && e.button === 0 && !e.target.closest('.pr-float')) { target = null; refreshHighlights(); }
  });
  // Width changes (panel resized): stay fitted to the width
  const ro = new ResizeObserver(() => { if (fitMode && pages.length) setScale(fitScale(), { keepFit: true }); });
  ro.observe(scrollEl);
  const origDestroy = destroy;
  reader.destroy = () => { ro.disconnect(); origDestroy(); };

  // ---------- open ----------
  reader.ready = (async () => {
    lib = await LoadPdfJs();
    doc = await OpenPdfDocument(bytes);
    if (destroyed) return reader;
    const first = await doc.getPage(1);
    const vp1 = first.getViewport({ scale: 1 });
    scrollEl.innerHTML = '';
    scrollEl.appendChild(pagesEl);
    for (let n = 1; n <= doc.numPages; n++) {
      const div = document.createElement('div');
      div.className = 'pr-page';
      div.dataset.page = String(n);
      const num = document.createElement('span');
      num.className = 'pr-page-num';
      num.textContent = String(n);
      div.appendChild(num);
      const p = { n, div, w1: vp1.width, h1: vp1.height, pageObj: n === 1 ? first : null, canvas: null, textDiv: null, hlDiv: null, rendered: 0, task: null };
      pages.push(p);
      pagesEl.appendChild(div);
    }
    pageCount.textContent = `/ ${doc.numPages}`;
    scale = fitScale();
    pages.forEach(p => prSetPageSize(p, scale));
    updateZoomLabel();
    io = new IntersectionObserver(onIntersect, { root: scrollEl, rootMargin: PR_RENDER_MARGIN });
    pages.forEach(p => io.observe(p.div));
    if (onReady) onReady(reader);
    return reader;
  })();
  reader.ready.catch((err) => {
    if (destroyed) return;
    scrollEl.innerHTML = `<div class="pr-msg"><strong>This PDF could not be opened.</strong><br>${String((err && err.message) || err).replace(/</g, '&lt;')}</div>`;
    if (onError) onError(err);
  });
  return reader;
}
