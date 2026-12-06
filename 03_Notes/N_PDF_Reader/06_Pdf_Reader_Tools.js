/**
 * 03_Notes/N_PDF_Reader/06_Pdf_Reader_Tools.js
 * What you can do in the PDF reader besides reading:
 *   - Select text → a small bar: Copy link (one of three looks, ▾ to choose) and four colours
 *     (copy the link AND keep a coloured highlight). Paste the link into any note.
 *   - Click a coloured highlight → Copy link / another colour / Remove colour.
 *   - Snip: drag a box over a page → Insert into note (an image block linked to that spot) or
 *     Copy (paste with Ctrl+V in a note, outside a text box).
 *   - ⋯ menu: link look, where links open (floating window / side panel), stored Drive PDFs.
 * The note a snip goes into is the open note; it lands after the block you last clicked there.
 */

import { Icon } from '../04_Icons.js';
import { NotesState } from '../00_State.js';
import { PutAsset } from '../Writing_Engine/Asset_Store.js';
import { createNewBlock } from '../Writing_Engine/Block_Engine.js';
import { InsertApiBlocks } from '../G_Automation/02_Image_Insert.js';
import { SetBlockClipboard, WriteSystemClipboardText } from '../E_Note_Ops/07_Block_Clipboard.js';
import {
  AddPdfAnnotation, SetPdfAnnotationColor, PdfAnnotationsForKey, PdfLinkMarkup, PdfAnnotationCitation,
  GetPdfLinkSettings, SetPdfLinkSettings, PDF_HIGHLIGHT_COLORS, PDF_LINK_STYLES
} from './04_Pdf_Annotations.js';
import { ClearPdfCache, GetPdfCacheStats } from './03_Pdf_Cache.js';

// The block last clicked or typed in, per note — where "Insert into note" puts a snip.
let pdfLastBlock = { noteId: '', blockId: '' };
if (typeof document !== 'undefined') {
  const remember = (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-block-id]') : null;
    if (!el || el.closest('.pv-panel')) return;
    pdfLastBlock = { noteId: CurrentNoteIdFromHash(), blockId: el.dataset.blockId || '' };
  };
  document.addEventListener('mousedown', remember, true);
  document.addEventListener('focusin', remember, true);
}

/** The id of the note open in the editor ('' on the card view). */
export function CurrentNoteIdFromHash() {
  const m = /[?&]id=([^&]+)/.exec(String((typeof window !== 'undefined' && window.location.hash) || ''));
  return m ? decodeURIComponent(m[1]) : '';
}

function ensurePdfToolStyles() {
  if (document.getElementById('pdf-tools-styles')) return;
  const st = document.createElement('style');
  st.id = 'pdf-tools-styles';
  st.textContent = `
    .pr-float { position: absolute; z-index: 20; display: flex; align-items: center; gap: 3px; padding: 4px; border-radius: 9px;
      background: #1e2130; color: #f1f5f9; border: 1px solid rgba(255,255,255,.14); box-shadow: 0 8px 24px rgba(0,0,0,.45);
      font: 12px/1 system-ui, sans-serif; white-space: nowrap; }
    .pr-float button { height: 26px; padding: 0 8px; border-radius: 6px; border: 0; background: transparent; color: inherit;
      font: inherit; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }
    .pr-float button:hover { background: rgba(255,255,255,.12); }
    .pr-float .pr-dot { width: 22px; padding: 0; justify-content: center; }
    .pr-float .pr-dot i { width: 13px; height: 13px; border-radius: 50%; display: block; border: 1px solid rgba(0,0,0,.25); }
    .pr-float .pr-dot.is-on i { outline: 2px solid #fff; outline-offset: 1px; }
    .pr-float .pr-fsep { width: 1px; height: 18px; background: rgba(255,255,255,.18); margin: 0 2px; }
    .pr-menu { position: absolute; z-index: 21; min-width: 230px; padding: 5px; border-radius: 10px; background: #1e2130; color: #f1f5f9;
      border: 1px solid rgba(255,255,255,.14); box-shadow: 0 10px 28px rgba(0,0,0,.5); font: 12.5px/1.3 system-ui, sans-serif; }
    .pr-menu .pr-mh { padding: 6px 8px 3px; font-size: 11px; color: #a5abc0; text-transform: uppercase; letter-spacing: .04em; }
    .pr-menu button { width: 100%; text-align: left; padding: 6px 8px; border-radius: 6px; border: 0; background: transparent; color: inherit;
      font: inherit; cursor: pointer; display: flex; align-items: center; gap: 8px; }
    .pr-menu button:hover { background: rgba(255,255,255,.1); }
    .pr-menu button .pr-check { width: 14px; color: #a78bfa; }
    .pr-menu .pr-mnote { padding: 2px 8px 6px; color: #a5abc0; font-size: 11.5px; }
    .pr-snip-layer { position: absolute; inset: 0; z-index: 15; cursor: crosshair; }
    .pr-snip-box { position: absolute; border: 2px dashed #7c3aed; background: rgba(124,58,237,.12); pointer-events: none; }
    .pr-pages { position: relative; }
  `;
  document.head.appendChild(st);
}

function pdfToast(message, kind = 'info') {
  if (window.ShowStructureToast) window.ShowStructureToast(message, { undo: false, kind, ms: 3500 });
}

/** Clipboard text with a fallback for pages where the async clipboard is refused. */
async function pdfCopyText(text) {
  try { await WriteSystemClipboardText(text); return true; } catch (_) { return false; }
}

// Boxes of the selected text, one per line, in page fractions.
function pdfSelectionRects(reader, range) {
  const boxes = [];
  const walker = document.createTreeWalker(range.commonAncestorContainer, NodeFilter.SHOW_TEXT);
  const nodes = [];
  if (range.commonAncestorContainer.nodeType === Node.TEXT_NODE) nodes.push(range.commonAncestorContainer);
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!range.intersectsNode(node) || !node.parentElement || !node.parentElement.closest('.textLayer')) return;
    const r = document.createRange();
    r.selectNodeContents(node);
    if (node === range.startContainer) r.setStart(node, range.startOffset);
    if (node === range.endContainer) r.setEnd(node, range.endOffset);
    Array.from(r.getClientRects()).forEach((cr) => {
      if (cr.width < 1 || cr.height < 1) return;
      const cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
      const p = reader.pages.find((q) => {
        const b = q.div.getBoundingClientRect();
        return cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom;
      });
      if (!p) return;
      const b = p.div.getBoundingClientRect();
      boxes.push({ p: p.n, x: (cr.left - b.left) / b.width, y: (cr.top - b.top) / b.height, w: cr.width / b.width, h: cr.height / b.height });
    });
  });
  // Merge the pieces of one line into one box
  boxes.sort((a, b) => a.p - b.p || a.y - b.y || a.x - b.x);
  const lines = [];
  boxes.forEach((r) => {
    const last = lines[lines.length - 1];
    if (last && last.p === r.p && Math.abs((last.y + last.h / 2) - (r.y + r.h / 2)) < Math.max(last.h, r.h) * 0.5 && r.x <= last.x + last.w + 0.03) {
      const x1 = Math.min(last.x, r.x), x2 = Math.max(last.x + last.w, r.x + r.w);
      const y1 = Math.min(last.y, r.y), y2 = Math.max(last.y + last.h, r.y + r.h);
      Object.assign(last, { x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
    } else {
      lines.push({ ...r });
    }
  });
  return lines;
}

/** Puts a snip image block into the open note (after the block last clicked there), or returns null. */
function insertSnipIntoNote(block) {
  const noteId = CurrentNoteIdFromHash();
  const note = noteId && (NotesState.notes || []).find(n => n && n.id === noteId);
  if (!note) return null;
  const after = pdfLastBlock.noteId === note.id && (note.blocks || []).some(b => b && b.id === pdfLastBlock.blockId)
    ? { after: pdfLastBlock.blockId } : 'end';
  const res = InsertApiBlocks(note, block, { at: after });
  pdfLastBlock = { noteId: note.id, blockId: block.id };
  setTimeout(() => {
    const el = document.querySelector(`[data-block-id="${CSS.escape(block.id)}"]`);
    if (el && !el.closest('.pv-panel')) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, 120);
  return { note, ...res };
}

/** Adds the selection / highlight / snip tools and the ⋯ menu to a reader (05_Pdf_Reader.js). */
export function AttachPdfReaderTools(reader, { entry }) {
  ensurePdfToolStyles();
  const root = reader.el;
  let floatEl = null;
  let menuEl = null;
  let snipOn = false;
  let snipLayer = null;

  const closeFloat = () => { if (floatEl) { floatEl.remove(); floatEl = null; } };
  const closeMenu = () => { if (menuEl) { menuEl.remove(); menuEl = null; } };
  const placeAt = (el, clientX, clientY, below = true) => {
    const rb = root.getBoundingClientRect();
    root.appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight;
    let left = clientX - rb.left - w / 2;
    let top = below ? clientY - rb.top + 8 : clientY - rb.top - h - 8;
    left = Math.max(6, Math.min(rb.width - w - 6, left));
    if (top + h > rb.height - 6) top = clientY - rb.top - h - 8;
    top = Math.max(40, top);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  };

  // ---------- bar buttons ----------
  reader.barTools.innerHTML = `
    <button type="button" class="pr-btn" data-tool="snip" title="Snip: drag a box over the page to put that part into a note as an image linked to this spot">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/></svg><span>Snip</span></button>
    <button type="button" class="pr-btn" data-tool="menu" title="Link look, where links open, stored PDFs">${Icon('more', { size: 15 })}</button>`;
  const snipBtn = reader.barTools.querySelector('[data-tool="snip"]');
  reader.barTools.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tool]')?.getAttribute('data-tool');
    if (t === 'snip') setSnip(!snipOn);
    if (t === 'menu') { e.stopPropagation(); openSettingsMenu(e.target.closest('button')); }
  });

  // ---------- copy link ----------
  async function copyLink(ann, style) {
    const ok = await pdfCopyText(PdfLinkMarkup(ann, style));
    pdfToast(ok ? `Link copied (${PdfAnnotationCitation(ann)}) — paste it into a note with Ctrl+V` : 'The browser refused the clipboard — try again', ok ? 'info' : 'warn');
  }

  function styleMenu(anchorBtn, onPick) {
    closeMenu();
    const cur = GetPdfLinkSettings().style;
    menuEl = document.createElement('div');
    menuEl.className = 'pr-menu';
    menuEl.innerHTML = `<div class="pr-mh">Copy the link as</div>` + Object.keys(PDF_LINK_STYLES).map(k =>
      `<button type="button" data-style="${k}"><span class="pr-check">${k === cur ? '✓' : ''}</span>${PDF_LINK_STYLES[k].replace(/</g, '&lt;')}</button>`).join('') +
      `<div class="pr-mnote">The one you pick becomes the default.</div>`;
    menuEl.addEventListener('mousedown', e => e.preventDefault()); // keep the text selection
    menuEl.addEventListener('click', (e) => {
      const k = e.target.closest('[data-style]')?.getAttribute('data-style');
      if (!k) return;
      SetPdfLinkSettings({ style: k });
      closeMenu();
      onPick(k);
    });
    const b = anchorBtn.getBoundingClientRect();
    placeAt(menuEl, b.left + b.width / 2, b.bottom);
  }

  const dotsHtml = (current) => Object.keys(PDF_HIGHLIGHT_COLORS).map(c =>
    `<button type="button" class="pr-dot${current === c ? ' is-on' : ''}" data-color="${c}" title="${PDF_HIGHLIGHT_COLORS[c].label} highlight (also copies the link)"><i style="background:${PDF_HIGHLIGHT_COLORS[c].solid}"></i></button>`).join('');

  // ---------- selection bar ----------
  function showSelectionBar(range, clientX, clientY) {
    closeFloat(); closeMenu();
    const rects = pdfSelectionRects(reader, range);
    const text = String(window.getSelection() || '').replace(/\s+/g, ' ').trim();
    if (!rects.length || !text) return;
    let ann = null; // made on the first action, so one selection gives one annotation
    const make = (color) => {
      if (!ann) ann = AddPdfAnnotation({ key: entry.key, kind: 'text', rects, text, color });
      else if (color !== undefined) SetPdfAnnotationColor(ann.id, color);
      reader.refreshHighlights();
      return ann;
    };
    floatEl = document.createElement('div');
    floatEl.className = 'pr-float';
    floatEl.innerHTML = `
      <button type="button" data-act="copy" title="Copy a link to these lines (${PDF_LINK_STYLES[GetPdfLinkSettings().style].replace(/"/g, '&quot;')})">${Icon('link', { size: 13 })}<span>Copy link</span></button>
      <button type="button" data-act="style" title="Choose how the link looks">${Icon('chevron-down', { size: 12 })}</button>
      <span class="pr-fsep"></span>${dotsHtml(null)}
      <span class="pr-fsep"></span>
      <button type="button" data-act="close" title="Close">${Icon('x', { size: 12 })}</button>`;
    floatEl.addEventListener('mousedown', e => e.preventDefault());
    floatEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      const color = btn.getAttribute('data-color');
      const done = () => { closeFloat(); window.getSelection()?.removeAllRanges(); };
      if (act === 'close') { done(); return; }
      if (act === 'copy') { copyLink(make(), GetPdfLinkSettings().style); done(); return; }
      if (act === 'style') { styleMenu(btn, (k) => { copyLink(make(), k); done(); }); return; }
      if (color) { copyLink(make(color), GetPdfLinkSettings().style); done(); }
    });
    placeAt(floatEl, clientX, clientY);
  }

  // ---------- highlight menu ----------
  function highlightAt(clientX, clientY) {
    const p = reader.pages.find((q) => {
      const b = q.div.getBoundingClientRect();
      return clientX >= b.left && clientX <= b.right && clientY >= b.top && clientY <= b.bottom;
    });
    if (!p) return null;
    const b = p.div.getBoundingClientRect();
    const fx = (clientX - b.left) / b.width, fy = (clientY - b.top) / b.height;
    return PdfAnnotationsForKey(entry.key).reverse().find(a => a.color && (a.rects || []).some(r =>
      r.p === p.n && fx >= r.x && fx <= r.x + r.w && fy >= r.y && fy <= r.y + r.h)) || null;
  }

  function showHighlightBar(ann, clientX, clientY) {
    closeFloat(); closeMenu();
    floatEl = document.createElement('div');
    floatEl.className = 'pr-float';
    floatEl.innerHTML = `
      <button type="button" data-act="copy" title="Copy a link to this highlight">${Icon('link', { size: 13 })}<span>Copy link</span></button>
      <button type="button" data-act="style" title="Choose how the link looks">${Icon('chevron-down', { size: 12 })}</button>
      <span class="pr-fsep"></span>${dotsHtml(ann.color)}
      <button type="button" data-act="nocolor" title="Remove the colour (links to it keep working)">${Icon('trash', { size: 13 })}</button>
      <span class="pr-fsep"></span>
      <button type="button" data-act="close" title="Close">${Icon('x', { size: 12 })}</button>`;
    floatEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      const color = btn.getAttribute('data-color');
      if (act === 'close') closeFloat();
      else if (act === 'copy') { copyLink(ann, GetPdfLinkSettings().style); closeFloat(); }
      else if (act === 'style') styleMenu(btn, (k) => { copyLink(ann, k); closeFloat(); });
      else if (act === 'nocolor') { SetPdfAnnotationColor(ann.id, null); reader.refreshHighlights(); closeFloat(); }
      else if (color) { SetPdfAnnotationColor(ann.id, color); reader.refreshHighlights(); closeFloat(); }
    });
    placeAt(floatEl, clientX, clientY);
  }

  reader.scrollEl.addEventListener('mousedown', (e) => {
    if (floatEl && !e.target.closest('.pr-float')) closeFloat();
    if (menuEl && !e.target.closest('.pr-menu')) closeMenu();
    const tl = e.target.closest && e.target.closest('.textLayer');
    if (tl) tl.classList.add('selecting');
  });
  document.addEventListener('mouseup', function onUp(e) {
    if (!root.isConnected) { document.removeEventListener('mouseup', onUp); return; }
    reader.pagesEl.querySelectorAll('.textLayer.selecting').forEach(t => t.classList.remove('selecting'));
    if (snipOn || e.button !== 0) return;
    if (!reader.scrollEl.contains(e.target) || e.target.closest('.pr-float, .pr-menu')) return;
    setTimeout(() => {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.rangeCount) {
        const range = sel.getRangeAt(0);
        if (reader.pagesEl.contains(range.commonAncestorContainer)) showSelectionBar(range, e.clientX, e.clientY);
        return;
      }
      const ann = highlightAt(e.clientX, e.clientY);
      if (ann) showHighlightBar(ann, e.clientX, e.clientY);
    }, 10);
  });

  // ---------- snip ----------
  function setSnip(on) {
    snipOn = on;
    snipBtn.classList.toggle('is-on', on);
    closeFloat(); closeMenu();
    if (snipLayer) { snipLayer.remove(); snipLayer = null; }
    if (!on) return;
    window.getSelection()?.removeAllRanges();
    snipLayer = document.createElement('div');
    snipLayer.className = 'pr-snip-layer';
    snipLayer.title = 'Drag a box over the part you want (Esc: cancel)';
    reader.pagesEl.appendChild(snipLayer);
    let start = null;
    let box = null;
    snipLayer.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      closeFloat();
      const p = reader.pages.find((q) => {
        const b = q.div.getBoundingClientRect();
        return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
      });
      if (!p) return;
      start = { p, x: e.clientX, y: e.clientY };
      if (box) box.remove();
      box = document.createElement('div');
      box.className = 'pr-snip-box';
      snipLayer.appendChild(box);
    });
    const onMove = (e) => {
      if (!start || !box) return;
      const b = start.p.div.getBoundingClientRect();
      const lb = snipLayer.getBoundingClientRect();
      const x1 = Math.max(b.left, Math.min(start.x, e.clientX)), x2 = Math.min(b.right, Math.max(start.x, e.clientX));
      const y1 = Math.max(b.top, Math.min(start.y, e.clientY)), y2 = Math.min(b.bottom, Math.max(start.y, e.clientY));
      Object.assign(box.style, { left: `${x1 - lb.left}px`, top: `${y1 - lb.top}px`, width: `${x2 - x1}px`, height: `${y2 - y1}px` });
      box.dataset.frac = JSON.stringify({ x: (x1 - b.left) / b.width, y: (y1 - b.top) / b.height, w: (x2 - x1) / b.width, h: (y2 - y1) / b.height });
    };
    const onUp = (e) => {
      if (!start || !box) return;
      const p = start.p;
      start = null;
      const frac = box.dataset.frac ? JSON.parse(box.dataset.frac) : null;
      const bb = box.getBoundingClientRect();
      if (!frac || bb.width < 8 || bb.height < 8) { box.remove(); box = null; return; }
      showSnipBar(p, frac, bb.left + bb.width / 2, bb.bottom);
    };
    snipLayer.addEventListener('mousemove', onMove);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    const stopWindow = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    const obs = new MutationObserver(() => { if (!snipLayer || !snipLayer.isConnected) { stopWindow(); obs.disconnect(); } });
    obs.observe(reader.pagesEl, { childList: true });
  }

  async function makeSnipBlock(p, frac) {
    const dataUrl = await reader.renderRegion(p.n, frac, 1600);
    const ref = PutAsset(dataUrl);
    const ann = AddPdfAnnotation({ key: entry.key, kind: 'area', rects: [{ p: p.n, ...frac }], text: '', color: null });
    const block = createNewBlock('image', {
      url: ref,
      caption: PdfAnnotationCitation(ann),
      width: Math.max(25, Math.min(100, Math.round(frac.w * 100)))
    });
    block.content = ref;
    block.pdfLink = { id: ann.id };
    return block;
  }

  function showSnipBar(p, frac, clientX, clientY) {
    closeFloat();
    floatEl = document.createElement('div');
    floatEl.className = 'pr-float';
    const noteOpen = Boolean(CurrentNoteIdFromHash());
    floatEl.innerHTML = `
      <button type="button" data-act="insert" ${noteOpen ? '' : 'disabled style="opacity:.5"'} title="${noteOpen ? 'Put it into the open note (after the block you last clicked)' : 'Open a note first'}">${Icon('plus', { size: 13 })}<span>Insert into note</span></button>
      <button type="button" data-act="copy" title="Copy — then press Ctrl+V in a note (outside a text box)">${Icon('copy', { size: 13 })}<span>Copy</span></button>
      <span class="pr-fsep"></span>
      <button type="button" data-act="close" title="Cancel (Esc)">${Icon('x', { size: 12 })}</button>`;
    floatEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      const act = btn.getAttribute('data-act');
      if (act === 'close') { setSnip(false); return; }
      floatEl.querySelectorAll('button').forEach(b => { b.disabled = true; });
      try {
        const block = await makeSnipBlock(p, frac);
        if (act === 'insert') {
          const res = insertSnipIntoNote(block);
          pdfToast(res ? `Snip added to "${res.note.title || 'the note'}"` : 'Open a note first — the snip was copied instead');
          if (!res) await copySnip(block);
        } else {
          await copySnip(block);
          pdfToast('Snip copied — click in a note (outside a text box) and press Ctrl+V');
        }
      } catch (err) {
        pdfToast(`Snip failed: ${(err && err.message) || err}`, 'warn');
      }
      setSnip(false);
    });
    placeAt(floatEl, clientX, clientY);
  }

  async function copySnip(block) {
    const noteId = CurrentNoteIdFromHash();
    const note = (NotesState.notes || []).find(n => n && n.id === noteId) || null;
    const res = SetBlockClipboard([block], note);
    await pdfCopyText(res.text);
  }

  // ---------- ⋯ settings ----------
  async function openSettingsMenu(anchorBtn) {
    closeMenu(); closeFloat();
    const s = GetPdfLinkSettings();
    const stats = await GetPdfCacheStats().catch(() => ({ count: 0, bytes: 0, limit: 0 }));
    const mb = (n) => (n < 1048576 ? `${Math.max(n ? 1 : 0, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(n < 10485760 ? 1 : 0)} MB`);
    const hl = PdfAnnotationsForKey(entry.key);
    menuEl = document.createElement('div');
    menuEl.className = 'pr-menu';
    menuEl.innerHTML = `
      <div class="pr-mh">Copy links as</div>
      ${Object.keys(PDF_LINK_STYLES).map(k => `<button type="button" data-style="${k}"><span class="pr-check">${k === s.style ? '✓' : ''}</span>${PDF_LINK_STYLES[k].replace(/</g, '&lt;')}</button>`).join('')}
      <div class="pr-mh">Links in notes open in</div>
      <button type="button" data-open="window"><span class="pr-check">${s.openIn === 'window' ? '✓' : ''}</span>A floating window</button>
      <button type="button" data-open="beside"><span class="pr-check">${s.openIn === 'beside' ? '✓' : ''}</span>The side panel</button>
      <div class="pr-mh">This paper</div>
      <div class="pr-mnote">${hl.length} link${hl.length === 1 ? '' : 's'} / highlight${hl.length === 1 ? '' : 's'}, ${hl.filter(a => a.color).length} coloured</div>
      <div class="pr-mh">Drive PDFs stored in this browser</div>
      <div class="pr-mnote">${stats.count} PDF${stats.count === 1 ? '' : 's'}, ${mb(stats.bytes)} of ${mb(stats.limit)} — they open offline; Drive is never changed.</div>
      <button type="button" data-clear="1"><span class="pr-check"></span>Clear stored PDFs</button>`;
    menuEl.addEventListener('click', async (e) => {
      const st = e.target.closest('[data-style]')?.getAttribute('data-style');
      const op = e.target.closest('[data-open]')?.getAttribute('data-open');
      const cl = e.target.closest('[data-clear]');
      if (st) SetPdfLinkSettings({ style: st });
      if (op) SetPdfLinkSettings({ openIn: op });
      if (cl) { await ClearPdfCache(); pdfToast('Stored PDFs cleared — Drive PDFs download again when opened'); }
      if (st || op || cl) closeMenu();
    });
    const b = anchorBtn.getBoundingClientRect();
    placeAt(menuEl, b.left + b.width / 2 - 100, b.bottom);
  }

  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (e.key === 'Escape' && (snipOn || floatEl || menuEl)) {
      e.stopPropagation();
      if (snipOn) setSnip(false);
      closeFloat(); closeMenu();
    }
  };
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('mousedown', function outside(e) {
    if (!root.isConnected) { document.removeEventListener('mousedown', outside); return; }
    if (menuEl && !e.target.closest('.pr-menu') && !e.target.closest('[data-tool="menu"]')) closeMenu();
  });

  return { setSnip, closeFloat };
}
