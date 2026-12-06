/**
 * 03_Notes/J_Paper_PDFs/08_PDF_Viewer.js
 * Read a reference's PDF inside TeXidian, next to the note.
 *   - Source: the linked Drive PDF (downloaded with the Drive sign-in — works where Google's own
 *     preview page is blocked, e.g. Brave) when Drive is active, else the local PDF folder.
 *     A Drive PDF is kept in this browser's storage (N_PDF_Reader/03_Pdf_Cache.js) after the first
 *     download, so it opens offline; a newer Drive version replaces it (checked in the background).
 *   - Shown in TeXidian's own reader (N_PDF_Reader/05 + 06: select → copy link, highlight, snip);
 *     "New tab" keeps the browser's PDF viewer. opts.target = { page, rects, annId } scrolls to a
 *     linked spot and outlines it (N_PDF_Reader/07_Pdf_Links.js).
 *   - Views: "beside" (docked side panel, resizable, the note shrinks and stays editable),
 *     "window" (floating, draggable, resizable — like the [[note]] reader), "tab" (new tab),
 *     "download". Every viewer has New tab / Download / Close.
 *   - If the PDF cannot be loaded (offline, signed out, file gone) the viewer shows a short message
 *     and "Open in new tab" (Drive's page) or the DOI / link — never a blank panel.
 */

import { escapeHtml } from '../02_Utils.js';
import { Icon } from '../04_Icons.js';
import { bibDisplayText } from '../03_Library.js';
import { ReadDriveFileBlob } from '../H_Google_Drive/03_Drive_Files.js';
import { DrivePdfViewUrl, KnownDrivePdfStatus } from './04_Drive_PDF_Link.js';
import { ResolveLocalPdf, ReadLocalPdfFile, PeekLocalPdf } from './03_Local_PDF_Folder.js';
import { GetLocalPaperFolderHandle } from './02_Paper_Folders.js';
import { IsDriveActive, OpenEntryPaper } from './05_PDF_Open.js';
import { PaperFileName } from './01_Paper_Name.js';
import { GetDriveFileInfo } from '../H_Google_Drive/03_Drive_Files.js';
import { PdfCacheGet, PdfCachePut, PdfCacheHas } from '../N_PDF_Reader/03_Pdf_Cache.js';
import { CreatePdfReader } from '../N_PDF_Reader/05_Pdf_Reader.js';
import { AttachPdfReaderTools } from '../N_PDF_Reader/06_Pdf_Reader_Tools.js';

const PDF_PANEL_WIDTH_KEY = 'tixidian-pdf-panel-width';
const pdfBlobCache = new Map(); // entry key → { url, name, kind, blob }

if (typeof document !== 'undefined' && !document.getElementById('pdf-viewer-styles')) {
  const style = document.createElement('style');
  style.id = 'pdf-viewer-styles';
  style.textContent = `
    body.tix-pdf-docked #root { padding-right: var(--tix-pdf-w, 44vw); box-sizing: border-box; transition: padding-right .15s; }
    body.tix-pdf-docked .notes-floating-toolbar { left: calc((100vw - var(--tix-pdf-w, 44vw)) / 2) !important; }
    .pv-panel { position: fixed; z-index: 97; display: flex; flex-direction: column; overflow: hidden;
      border: 1px solid var(--border, #2a2e40); background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); box-shadow: 0 18px 50px rgba(0,0,0,.45); }
    .pv-panel.is-docked { top: var(--notes-header-height, 74px); right: 0; bottom: 0; width: var(--tix-pdf-w, 44vw); border-radius: 12px 0 0 0; border-right: 0; border-bottom: 0; }
    .pv-panel.is-window { top: 90px; right: 40px; width: 620px; height: min(78vh, 760px); border-radius: 14px; resize: both;
      min-width: 340px; min-height: 260px; max-width: calc(100vw - 16px); max-height: calc(100vh - 16px); }
    .pv-head { display: flex; align-items: center; gap: 6px; padding: 7px 8px 7px 12px; border-bottom: 1px solid var(--border, #2a2e40);
      background: var(--surface, #181b27); flex-shrink: 0; user-select: none; }
    .pv-panel.is-window .pv-head { cursor: move; }
    .pv-title { flex: 1; min-width: 0; font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pv-title small { font-weight: 500; color: var(--text-dim, #6b7088); margin-left: 6px; }
    .pv-btn { width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text-secondary, #a0a4b8);
      display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }
    .pv-btn:hover { color: var(--accent, #8b6dff); border-color: var(--accent, #8b6dff); }
    .pv-body { position: relative; flex: 1; min-height: 0; background: #525659; }
    .pv-body iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
    .pv-msg { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 24px;
      text-align: center; background: var(--card, #1c1f2e); color: var(--text-secondary, #a0a4b8); font-size: 13px; line-height: 1.5; }
    .pv-msg strong { color: var(--text, #e8eaf2); }
    .pv-msg .pv-wide { width: auto; padding: 0 12px; gap: 6px; color: var(--text, #e8eaf2); font: inherit; font-size: 12.5px; font-weight: 600; height: 32px; }
    .pv-resize { position: absolute; left: -4px; top: 0; bottom: 0; width: 8px; cursor: col-resize; z-index: 2; }
    .pv-resize:hover, .pv-resize.is-active { background: var(--accent, #8b6dff); opacity: .35; }
    .pv-panel.is-dragging iframe, .pv-panel.is-dragging .pr-root { pointer-events: none; }
  `;
  document.head.appendChild(style);
}

function entryLabel(entry) {
  const who = bibDisplayText(String(entry.author || '').split(/\s+and\s+/i)[0]).split(',')[0].trim().split(/\s+/).pop() || entry.key;
  return `${who}${entry.year ? ` ${entry.year}` : ''}`;
}

/** True when a PDF can be shown in the app (Drive link with Drive active, or a local file). */
export function CanViewEntryPdf(entry, { localFolderConnected = false } = {}) {
  if (!entry) return false;
  if (entry.pdf && entry.pdf.driveId && IsDriveActive() && KnownDrivePdfStatus(entry) !== 'missing') return true;
  if (entry.pdf && entry.pdf.driveId && PdfCacheHas(entry.pdf.driveId)) return true; // stored copy, works offline
  return Boolean(localFolderConnected && (PeekLocalPdf(entry) || (entry.localPdf && entry.localPdf.path)));
}

/**
 * The PDF as a blob: URL. Drive first (when active), then the local folder.
 * Drive PDFs: the copy stored in this browser first (instant, offline), else downloaded and stored.
 * @returns {Promise<{ url, name, kind: 'drive'|'local', blob }>} — throws a readable error
 */
export async function LoadEntryPdf(entry) {
  const cached = pdfBlobCache.get(entry.key);
  if (cached) return cached;
  let driveError = null;
  const driveId = entry.pdf && entry.pdf.driveId;
  const keep = (blob, name, kind) => {
    const pdfBlob = blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
    const out = { url: URL.createObjectURL(pdfBlob), name, kind, blob: pdfBlob };
    pdfBlobCache.set(entry.key, out);
    return out;
  };
  if (driveId) {
    const stored = await PdfCacheGet(driveId);
    if (stored) {
      if (IsDriveActive() && navigator.onLine !== false) refreshStoredDrivePdf(entry, stored.modifiedTime);
      return keep(stored.blob, entry.pdf.name || stored.name || PaperFileName(entry), 'drive');
    }
  }
  if (driveId && IsDriveActive()) {
    try {
      const [blob, info] = await Promise.all([
        ReadDriveFileBlob(driveId, { interactive: true }),
        GetDriveFileInfo(driveId, { interactive: false }).catch(() => null)
      ]);
      const name = entry.pdf.name || PaperFileName(entry);
      const out = keep(blob, name, 'drive');
      PdfCachePut(driveId, out.blob, { name, modifiedTime: (info && info.modifiedTime) || '' });
      return out;
    } catch (e) { driveError = e; }
  }
  if (await GetLocalPaperFolderHandle()) {
    const hit = await ResolveLocalPdf(entry, { request: true }).catch(() => null);
    if (hit) {
      const file = await ReadLocalPdfFile(hit.path, { request: true });
      return keep(file, hit.name, 'local');
    }
  }
  if (driveError) throw driveError;
  throw new Error(navigator.onLine === false ? 'You are offline, and no local copy was found.' : 'No PDF linked or found for this reference.');
}

// A stored Drive copy is replaced when Drive has a newer version (next open shows it).
async function refreshStoredDrivePdf(entry, storedModified) {
  const driveId = entry.pdf.driveId;
  try {
    const info = await GetDriveFileInfo(driveId, { interactive: false });
    if (!info || !info.modifiedTime || info.modifiedTime === storedModified) return;
    const blob = await ReadDriveFileBlob(driveId, { interactive: false });
    await PdfCachePut(driveId, blob, { name: entry.pdf.name || info.name || '', modifiedTime: info.modifiedTime });
    const old = pdfBlobCache.get(entry.key);
    if (old && old.kind === 'drive') { pdfBlobCache.delete(entry.key); setTimeout(() => URL.revokeObjectURL(old.url), 60000); }
  } catch (_) { /* offline / signed out: keep the stored copy */ }
}

function downloadUrl(url, name) {
  const a = document.createElement('a');
  a.href = url; a.download = name || 'paper.pdf';
  document.body.appendChild(a); a.click(); a.remove();
}

function fallbackUrl(entry) {
  if (entry.pdf && entry.pdf.driveId) return DrivePdfViewUrl(entry.pdf.driveId);
  const doi = String(entry.doi || '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
  if (doi) return `https://doi.org/${doi}`;
  return /^https?:\/\//i.test(entry.url || '') ? entry.url : '';
}

// Removes a viewer panel and frees its reader (PDF.js document, canvases).
function removePdfPanel(panel) {
  if (!panel) return;
  try { if (panel._pdfReader) panel._pdfReader.destroy(); } catch (_) {}
  panel._pdfReader = null;
  panel.remove();
  if (!document.querySelector('.pv-panel.is-docked')) document.body.classList.remove('tix-pdf-docked');
}

export function ClosePdfViewer(which = 'all') {
  document.querySelectorAll('.pv-panel').forEach((p) => {
    if (which === 'all' || p.dataset.mode === which) removePdfPanel(p);
  });
  if (!document.querySelector('.pv-panel.is-docked')) document.body.classList.remove('tix-pdf-docked');
}

function makeWindowDraggable(panel, head) {
  head.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    const r = panel.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    panel.classList.add('is-dragging');
    const move = (ev) => {
      panel.style.left = `${Math.max(0, Math.min(window.innerWidth - 60, ev.clientX - dx))}px`;
      panel.style.top = `${Math.max(0, Math.min(window.innerHeight - 40, ev.clientY - dy))}px`;
      panel.style.right = 'auto';
    };
    const up = () => { panel.classList.remove('is-dragging'); document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    e.preventDefault();
  });
}

function makeDockResizable(panel, handle) {
  handle.addEventListener('mousedown', (e) => {
    panel.classList.add('is-dragging'); handle.classList.add('is-active');
    const move = (ev) => {
      const w = Math.max(320, Math.min(window.innerWidth - 360, window.innerWidth - ev.clientX));
      document.body.style.setProperty('--tix-pdf-w', `${w}px`);
    };
    const up = () => {
      panel.classList.remove('is-dragging'); handle.classList.remove('is-active');
      try { localStorage.setItem(PDF_PANEL_WIDTH_KEY, getComputedStyle(document.body).getPropertyValue('--tix-pdf-w').trim()); } catch (_) {}
      document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    e.preventDefault();
  });
}

/**
 * Opens the entry's PDF. view: 'beside' | 'window' | 'tab' | 'download'. Call from a click.
 * Returns 'beside' | 'window' | 'tab' | 'download' | 'fallback' (message shown / DOI opened).
 * opts.target = { page, rects, annId }: scroll there and outline it (a link from a note).
 */
export async function OpenPdfViewer(entry, view = 'beside', { target = null } = {}) {
  if (!entry) return '';
  if (view === 'tab' || view === 'download') {
    const tab = view === 'tab' ? window.open('about:blank', '_blank') : null;
    try {
      const pdf = await LoadEntryPdf(entry);
      if (view === 'download') { downloadUrl(pdf.url, pdf.name); return 'download'; }
      if (tab && !tab.closed) tab.location.href = pdf.url; else window.open(pdf.url, '_blank');
      return 'tab';
    } catch (_) {
      if (tab && !tab.closed) tab.close();
      await OpenEntryPaper(entry); // Drive page / DOI / link in a new tab
      return 'fallback';
    }
  }
  const mode = view === 'window' ? 'window' : 'beside';
  // Same paper already open in this view: just go to the spot (no reload)
  const open = document.querySelector(`.pv-panel[data-mode="${mode}"]`);
  if (open && open.dataset.key === entry.key && open._pdfReader) {
    const r = open._pdfReader;
    if (target) r.ready.then(() => r.goTo(target)).catch(() => {});
    return mode;
  }
  ClosePdfViewer(mode === 'beside' ? 'beside' : 'window');
  const panel = document.createElement('div');
  panel.className = `pv-panel ${mode === 'beside' ? 'is-docked' : 'is-window'}`;
  panel.dataset.mode = mode;
  panel.dataset.key = entry.key;
  panel.innerHTML = `
    ${mode === 'beside' ? '<div class="pv-resize" title="Drag to resize"></div>' : ''}
    <div class="pv-head">
      ${Icon('file', { size: 15 })}
      <div class="pv-title" title="${escapeHtml(bibDisplayText(entry.title) || entry.key)}">${escapeHtml(entryLabel(entry))}<small>${escapeHtml(bibDisplayText(entry.title))}</small></div>
      <button type="button" class="pv-btn" data-pv="swap" title="${mode === 'beside' ? 'Open in a floating window' : 'Dock beside the note'}">${Icon(mode === 'beside' ? 'window' : 'panel-right', { size: 15 })}</button>
      <button type="button" class="pv-btn" data-pv="tab" title="Open in new tab">${Icon('external', { size: 15 })}</button>
      <button type="button" class="pv-btn" data-pv="download" title="Download">${Icon('download', { size: 15 })}</button>
      <button type="button" class="pv-btn" data-pv="close" title="Close (Esc)">${Icon('x', { size: 15 })}</button>
    </div>
    <div class="pv-body"><div class="pv-msg">Loading the PDF…</div></div>`;
  document.body.appendChild(panel);
  if (mode === 'beside') {
    let w = '';
    try { w = localStorage.getItem(PDF_PANEL_WIDTH_KEY) || ''; } catch (_) {}
    if (w) document.body.style.setProperty('--tix-pdf-w', w);
    document.body.classList.add('tix-pdf-docked');
    makeDockResizable(panel, panel.querySelector('.pv-resize'));
  } else {
    makeWindowDraggable(panel, panel.querySelector('.pv-head'));
  }
  const body = panel.querySelector('.pv-body');
  let pdf = null;
  panel.addEventListener('click', (e) => {
    const act = e.target.closest('[data-pv]')?.getAttribute('data-pv');
    if (!act) return;
    if (act === 'close') { removePdfPanel(panel); return; }
    if (act === 'swap') {
      const r = panel._pdfReader;
      const keep = r && r.doc ? { page: r.currentPage(), rects: [], keepView: true } : target;
      removePdfPanel(panel);
      OpenPdfViewer(entry, mode === 'beside' ? 'window' : 'beside', { target: keep });
      return;
    }
    if (act === 'tab') { if (pdf) window.open(pdf.url, '_blank'); else { const u = fallbackUrl(entry); if (u) window.open(u, '_blank', 'noopener'); } return; }
    if (act === 'download' && pdf) downloadUrl(pdf.url, pdf.name);
  });
  try {
    pdf = await LoadEntryPdf(entry);
    if (!document.body.contains(panel)) return mode;
    const bytes = new Uint8Array(await pdf.blob.arrayBuffer());
    if (!document.body.contains(panel)) return mode;
    body.innerHTML = '';
    const reader = CreatePdfReader(body, {
      entry,
      bytes,
      onError: (err) => showPdfFailure(panel, body, entry, err)
    });
    panel._pdfReader = reader;
    AttachPdfReaderTools(reader, { entry });
    reader.ready.then(() => { if (target) reader.goTo(target); }).catch(() => {});
    return mode;
  } catch (e) {
    showPdfFailure(panel, body, entry, e);
    panel.querySelector('[data-pv="download"]').disabled = true;
    return 'fallback';
  }
}

function showPdfFailure(panel, body, entry, e) {
  if (panel._pdfReader) { try { panel._pdfReader.destroy(); } catch (_) {} panel._pdfReader = null; }
  const u = fallbackUrl(entry) || (pdfBlobCache.get(entry.key) || {}).url;
  body.innerHTML = `<div class="pv-msg">
      <div><strong>The PDF could not be shown here.</strong><br>${escapeHtml((e && e.message) || String(e))}</div>
      ${u ? `<button type="button" class="pv-btn pv-wide" data-pv="tab">${Icon('external', { size: 14 })} Open in new tab</button>` : ''}
    </div>`;
}

/** Menu items to choose the view (Library "Open PDF ▾", References). */
export function PdfViewMenuItems(entry) {
  return [
    { label: 'Beside the note', icon: 'panel-right', run: () => { closeLibraryIfOpen(); OpenPdfViewer(entry, 'beside'); } },
    { label: 'Floating window', icon: 'window', run: () => { closeLibraryIfOpen(); OpenPdfViewer(entry, 'window'); } },
    { label: 'New tab', icon: 'external', run: () => OpenPdfViewer(entry, 'tab') },
    { label: 'Download', icon: 'download', run: () => OpenPdfViewer(entry, 'download') }
  ];
}

// The Library modal would cover the viewer; reading means leaving the Library.
function closeLibraryIfOpen() {
  const btn = document.getElementById('library-close-btn'); // the Library's own close (removes its listeners)
  if (btn) btn.click();
}

if (typeof document !== 'undefined' && !window.__TIX_PDF_VIEWER_KEYS__) {
  window.__TIX_PDF_VIEWER_KEYS__ = true;
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !document.querySelector('.pv-panel')) return;
    if (document.querySelector('.pp-overlay, .pdx-overlay, #notes-library-modal-backdrop')) return;
    const top = document.querySelector('.pv-panel.is-window') || document.querySelector('.pv-panel.is-docked');
    if (top) removePdfPanel(top);
  });
}
