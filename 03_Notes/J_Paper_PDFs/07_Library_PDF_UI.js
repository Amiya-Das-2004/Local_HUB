/**
 * 03_Notes/J_Paper_PDFs/07_Library_PDF_UI.js
 * PDF features in the BibTeX library (via RegisterLibraryExtension) and the cite popup
 * (via RegisterCitePreviewExtension):
 *   bar     : Paper folders · Find PDFs · Export .bib · Export cited .bib · [x] add file = links
 *   entry   : status chip (Drive / Local / Missing / None) · one main button (Open PDF / Add PDF /
 *             Open DOI) · PDF items in the ⋯ menu (Change, Upload, Unlink) — icons are SVG (04_Icons.js) ·
 *             Link PDF / Change PDF · Upload PDF · Unlink   (Drive buttons only while Drive is active)
 *   dialogs : paper folders (Drive folders + labels, local folder), upload target, find PDFs
 *   popup   : Open PDF when the entry has a PDF
 * Offline / signed out / file:// — links and badges still show; Drive actions are hidden.
 */

import { SaveNotesState } from '../00_State.js';
import { escapeHtml } from '../02_Utils.js';
import { RegisterLibraryExtension, GetLibraryEntries, OpenLibraryMenu } from '../03_Library.js';
import { Icon } from '../04_Icons.js';
import { RegisterCitePreviewExtension } from '../B_Editor_View/01_Blocks/Text_Block/Cite_Preview.js';
import { PickFromDrive } from '../H_Google_Drive/06_Drive_Picker.js';
import { HasDrivePickerConfig } from '../H_Google_Drive/01_Drive_Config.js';
import { PaperFileName } from './01_Paper_Name.js';
import {
  GetDrivePaperFolders, AddDrivePaperFolder, RenameDrivePaperFolder, RemoveDrivePaperFolder,
  GetLocalPaperFolderState, ConnectLocalPaperFolder, DisconnectLocalPaperFolder
} from './02_Paper_Folders.js';
import { GetLocalPdfIndex, FindLocalPdfCandidates, ForgetLocalPdfIndex, PeekLocalPdf } from './03_Local_PDF_Folder.js';
import {
  LinkPdfWithPicker, UnlinkEntryPdf, PickDriveSubfolder, UploadPdfToDrive, CheckDrivePdf, KnownDrivePdfStatus,
  HasDriveSearchPermission, FindDrivePdfCandidates, GetDrivePdfIndex, SetEntryDrivePdf
} from './04_Drive_PDF_Link.js';
import { OpenEntryPaper, DescribePaperTarget, IsDriveActive, EntryDoiUrl, EntryWebLink } from './05_PDF_Open.js';
import { BibEntryDoi } from '../Writing_Engine/BibTeX_Parser.js';
import { LibraryToBibtex, CitedEntriesOfNote, CurrentRouteNote, DownloadBibtex } from './06_Bib_Export.js';
import { PdfViewMenuItems, CanViewEntryPdf, OpenPdfViewer } from './08_PDF_Viewer.js';

const PP_FILE_LINKS_KEY = 'tixidian-bib-export-file-links';
let ppLocal = { supported: false, connected: false, name: '', permission: '' };

if (typeof document !== 'undefined' && !document.getElementById('paper-pdf-styles')) {
  const style = document.createElement('style');
  style.id = 'paper-pdf-styles';
  style.textContent = `
    .pp-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 7px 14px; border-bottom: 1px solid var(--border, #2a2e40);
      background: var(--surface, #181b27); font-size: 11.5px; color: var(--text-secondary, #a0a4b8); }
    .pp-btn { height: 26px; padding: 0 10px; border-radius: 7px; border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text, #e8eaf2);
      font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
    .pp-btn:hover { border-color: var(--accent, #8b6dff); color: var(--accent, #8b6dff); }
    .pp-check { display: inline-flex; align-items: center; gap: 5px; cursor: pointer; white-space: nowrap; }
    .pp-status { margin-left: auto; white-space: nowrap; }
    .pp-ico { width: 28px; height: 28px; border-radius: 7px; border: 0; background: transparent; cursor: pointer; font-size: 15px; line-height: 1; }
    .pp-ico:hover { background: var(--accent-soft, rgba(139,109,255,0.12)); }
    .pp-act { height: 24px; padding: 0 7px; border-radius: 6px; border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text-secondary, #a0a4b8);
      font: inherit; font-size: 10.5px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .pp-act:hover { color: var(--accent, #8b6dff); border-color: var(--accent, #8b6dff); }
    .pp-badge { font-size: 10px; padding: 1px 6px; border-radius: 5px; border: 1px solid; }
    .pp-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 10.5px; font-weight: 600; padding: 1px 7px; border-radius: 999px; border: 1px solid; white-space: nowrap; }
    .pp-chip.drive { color: #059669; background: rgba(16,185,129,.12); border-color: rgba(16,185,129,.45); }
    .pp-chip.local { color: #0284c7; background: rgba(14,165,233,.12); border-color: rgba(14,165,233,.45); }
    .pp-chip.missing { color: #dc2626; background: rgba(239,68,68,.12); border-color: rgba(239,68,68,.5); }
    .pp-chip.none { color: var(--text-dim, #6b7088); background: transparent; border-color: var(--border, #2a2e40); }
    :root:not([data-theme="light"]) .pp-chip.drive { color: #34d399; } :root:not([data-theme="light"]) .pp-chip.local { color: #38bdf8; }
    :root:not([data-theme="light"]) .pp-chip.missing { color: #f87171; }
    .pp-main { height: 28px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text, #e8eaf2);
      font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
    .pp-main:hover { border-color: var(--accent, #8b6dff); color: var(--accent, #8b6dff); }
    .pp-main.is-open { background: var(--accent, #8b6dff); border-color: transparent; color: #fff; }
    .pp-main.is-open:hover { filter: brightness(1.1); color: #fff; }
    .pp-main:disabled, .pp-btn:disabled { opacity: .45; cursor: not-allowed; }
    .pp-cite-pdf { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 8px; }
    .pp-cite-pdf-label { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: #10b981; margin-right: 2px; }
    .pp-cv { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 7px; border-radius: 6px; border: 1px solid var(--border, #2a2e40);
      background: transparent; color: var(--text-secondary, #a0a4b8); font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; }
    .pp-cv:hover { color: var(--accent, #8b6dff); border-color: var(--accent, #8b6dff); }
    .pp-badge.ok { color: #34d399; border-color: rgba(52,211,153,0.4); }
    .pp-badge.local { color: #38bdf8; border-color: rgba(56,189,248,0.4); }
    .pp-badge.missing { color: #f87171; border-color: rgba(248,113,113,0.45); }
    .pp-overlay { position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; padding: 16px; }
    .pp-dialog { width: 100%; max-width: 560px; max-height: calc(100vh - 32px); overflow-y: auto; border-radius: 16px; padding: 16px 18px;
      border: 1px solid var(--border, #2a2e40); background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); box-shadow: 0 24px 60px rgba(0,0,0,0.5); font-size: 12.5px; }
    .pp-dialog h3 { margin: 0 0 4px; font-size: 15px; font-weight: 700; }
    .pp-note { color: var(--text-dim, #6b7088); font-size: 11.5px; line-height: 1.45; margin: 4px 0 8px; }
    .pp-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--border, #2a2e40); }
    .pp-row input[type=text] { flex: 1; min-width: 0; padding: 5px 8px; border-radius: 7px; border: 1px solid var(--border, #2a2e40); background: var(--bg, #0e1018); color: inherit; font: inherit; }
    .pp-sec { margin: 12px 0 4px; font-size: 10.5px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--text-dim, #6b7088); }
    .pp-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
    .pp-primary { background: var(--accent, #8b6dff) !important; border-color: transparent !important; color: #fff !important; }
    .pp-error { color: #f87171; font-size: 12px; margin-top: 6px; }
    .pp-cand { display: flex; align-items: flex-start; gap: 6px; padding: 3px 0 3px 22px; font-size: 11.5px; word-break: break-all; }
    .pp-entry { padding: 8px 0; border-bottom: 1px solid var(--border, #2a2e40); }
    .pp-entry > label { display: flex; gap: 6px; font-weight: 600; cursor: pointer; }
  `;
  document.head.appendChild(style);
}

function ppToast(msg, kind = 'info', ms = 3600) {
  if (typeof window.ShowDataFileToast === 'function') window.ShowDataFileToast(msg, kind, ms);
  else console.info(msg);
}

function readFileLinksPref() {
  try { return localStorage.getItem(PP_FILE_LINKS_KEY) !== '0'; } catch (_) { return true; }
}

function ppDialog(title, html, wire) {
  document.querySelectorAll('.pp-overlay').forEach(o => o.remove());
  const overlay = document.createElement('div');
  overlay.className = 'pp-overlay';
  overlay.innerHTML = `<div class="pp-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}"><h3>${escapeHtml(title)}</h3>${html}<div class="pp-error"></div></div>`;
  const close = () => overlay.remove();
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.body.appendChild(overlay);
  const dialog = overlay.querySelector('.pp-dialog');
  wire(dialog, close, (msg) => { dialog.querySelector('.pp-error').textContent = msg || ''; }, overlay);
  return overlay;
}

// ---- library extension ------------------------------------------------------

function barHTML() {
  const note = CurrentRouteNote();
  const drive = IsDriveActive() ? 'Drive: on' : 'Drive: off';
  const local = ppLocal.connected ? `Local: ${escapeHtml(ppLocal.name)}` : 'Local: —';
  return `<div class="pp-bar">
    <button type="button" class="pp-btn" data-pp-bar="folders" title="Drive paper folders and the local PDF folder">${Icon('folder', { size: 14 })} Paper folders</button>
    <button type="button" class="pp-btn" data-pp-bar="find" title="Suggest PDFs for entries without one">${Icon('search', { size: 14 })} Find PDFs</button>
    <button type="button" class="pp-btn" data-pp-bar="export" title="Download the whole library as .bib">${Icon('download', { size: 14 })} Export .bib</button>
    ${note ? `<button type="button" class="pp-btn" data-pp-bar="export-cited" title="Only the entries cited in “${escapeHtml(note.title || '')}”">${Icon('download', { size: 14 })} Export cited .bib</button>` : ''}
    <label class="pp-check" title="Adds file = {Drive link} to entries with a linked PDF"><input type="checkbox" data-pp-bar="file-links" ${readFileLinksPref() ? 'checked' : ''} /> add file = links</label>
    <span class="pp-status">${Icon('cloud', { size: 13 })} ${drive} · ${Icon('laptop', { size: 13 })} ${local}</span>
  </div>`;
}

// Status next to the key — colour AND text: Drive / Local / Missing / None.
function entryStatusHTML(entry) {
  const chips = [];
  if (entry.pdf && entry.pdf.driveId) {
    chips.push(KnownDrivePdfStatus(entry) === 'missing'
      ? `<span class="pp-chip missing" title="The linked Drive file was deleted or is in the trash">${Icon('alert-triangle', { size: 12 })} Missing</span>`
      : `<span class="pp-chip drive" title="${escapeHtml(`${entry.pdf.name || ''}${entry.pdf.folderLabel ? ` · ${entry.pdf.folderLabel}` : ''}`)}">${Icon('cloud', { size: 12 })} Drive</span>`);
  }
  const local = ppLocal.connected ? PeekLocalPdf(entry) : null;
  if (local) chips.push(`<span class="pp-chip local" title="${escapeHtml(local.path)}">${Icon('laptop', { size: 12 })} Local</span>`);
  if (!chips.length) chips.push(`<span class="pp-chip none" title="No PDF linked or found">${Icon('file', { size: 12 })} None</span>`);
  return chips.join('');
}

// One main button: Open PDF (linked or found) · Add PDF (Drive active) · Open link (DOI/URL only).
function entryPrimaryHTML(entry) {
  const id = escapeHtml(entry.id);
  const target = DescribePaperTarget(entry, { localFolderConnected: ppLocal.connected });
  if (target.kind === 'drive' || target.kind === 'local') {
    return `<button type="button" class="pp-main is-open" data-pp-act="view" data-entry-id="${id}" title="${escapeHtml(target.label)} — beside the note, floating window, new tab or download">${Icon('file', { size: 14 })} Open PDF ${Icon('chevron-down', { size: 12 })}</button>`;
  }
  if (IsDriveActive()) {
    return `<button type="button" class="pp-main" data-pp-act="add" data-entry-id="${id}" title="Link a PDF from your paper folders or upload one">${Icon('plus', { size: 14 })} Add PDF ${Icon('chevron-down', { size: 12 })}</button>`;
  }
  if (target.kind) {
    return `<button type="button" class="pp-main" data-pp-act="open" data-entry-id="${id}" title="${escapeHtml(target.label)}">${Icon('external', { size: 14 })} ${target.kind === 'doi' ? 'Open DOI' : 'Open link'}</button>`;
  }
  return '';
}

// PDF items of the ⋯ menu (core adds Copy cite / Edit / Delete).
function entryMenuItems(entry, ctx) {
  const items = [];
  // First: Open DOI (doi = {…}) and/or Open link (url / link = {…}) — every entry that has one
  const doiHref = EntryDoiUrl(entry);
  const webHref = EntryWebLink(entry);
  if (doiHref) items.push({ label: `Open DOI (${BibEntryDoi(entry)})`, icon: 'external', run: () => window.open(doiHref, '_blank', 'noopener') });
  if (webHref) items.push({ label: 'Open link', icon: 'link', run: () => window.open(webHref, '_blank', 'noopener') });
  if (!IsDriveActive()) return items;
  if (items.length) items.push('sep');
  const linked = entry.pdf && entry.pdf.driveId;
  if (linked) items.push({ label: 'Change PDF', icon: 'link', run: () => runEntryAction('link', entry, ctx) });
  else items.push({ label: 'Link PDF from Drive', icon: 'link', run: () => runEntryAction('link', entry, ctx) });
  items.push({ label: 'Upload PDF', icon: 'upload', run: () => runEntryAction('upload', entry, ctx) });
  if (linked) items.push({ label: 'Unlink PDF', icon: 'x', run: () => runEntryAction('unlink', entry, ctx) });
  return items;
}

async function runEntryAction(act, entry, ctx) {
  try {
    if (act === 'open') {
      const how = await OpenEntryPaper(entry);
      if (!how) ppToast('No PDF, DOI or link for this entry.', 'error');
      return;
    }
    if (act === 'link') {
      if (!HasDrivePickerConfig()) { ppToast('Add the Google API key first (storage menu → Google Drive setup…).', 'error', 5000); return; }
      const pdf = await LinkPdfWithPicker(entry);
      if (pdf) { ctx.refresh(); ppToast(`Linked ${pdf.name} — Save to keep it`); }
      return;
    }
    if (act === 'unlink') {
      if (!window.confirm(`Remove the PDF link from ${entry.key}? The file stays in your Drive.`)) return;
      UnlinkEntryPdf(entry);
      ctx.refresh();
      return;
    }
    if (act === 'upload') ShowUploadDialog(entry, ctx);
    if (act === 'view-menu') {
      OpenLibraryMenu(ctx.anchor, PdfViewMenuItems(entry));
      return;
    }
    if (act === 'add-menu') {
      OpenLibraryMenu(ctx.anchor, [
        { label: 'Link PDF from Drive', icon: 'link', run: () => runEntryAction('link', entry, ctx) },
        { label: 'Upload PDF', icon: 'upload', run: () => runEntryAction('upload', entry, ctx) }
      ]);
    }
  } catch (e) {
    ppToast(e.message || String(e), 'error', 5000);
  }
}

function wire(ctx) {
  if (ctx.backdrop.__ppWired) return;
  ctx.backdrop.__ppWired = true;
  ctx.backdrop.addEventListener('click', (e) => {
    const bar = e.target.closest('[data-pp-bar]');
    if (bar) {
      const what = bar.getAttribute('data-pp-bar');
      if (what === 'folders') ShowPaperFoldersDialog(ctx);
      else if (what === 'find') ShowFindPdfsDialog(ctx);
      else if (what === 'export' || what === 'export-cited') {
        const withFile = readFileLinksPref();
        const note = CurrentRouteNote();
        const entries = what === 'export' ? GetLibraryEntries() : CitedEntriesOfNote(note);
        if (!entries.length) { ppToast(what === 'export' ? 'The library is empty.' : 'This note cites no library entries.', 'error'); return; }
        const name = what === 'export' ? 'library.bib' : `${String((note && note.title) || 'note').replace(/[\\/:*?"<>|]+/g, '').trim().replace(/\s+/g, '_') || 'note'}.bib`;
        DownloadBibtex(LibraryToBibtex(entries, { withFile }), name);
        ppToast(`Downloaded ${name} (${entries.length} entr${entries.length === 1 ? 'y' : 'ies'})`);
      }
      return;
    }
    const act = e.target.closest('[data-pp-act]');
    if (act) {
      e.stopPropagation();
      const entry = GetLibraryEntries().find(x => x.id === act.getAttribute('data-entry-id'));
      const what = act.getAttribute('data-pp-act');
      const menuAct = what === 'add' ? 'add-menu' : (what === 'view' ? 'view-menu' : what);
      if (entry) runEntryAction(menuAct, entry, (what === 'add' || what === 'view') ? { ...ctx, anchor: act } : ctx);
    }
  });
  ctx.backdrop.addEventListener('change', (e) => {
    if (e.target.matches('[data-pp-bar="file-links"]')) {
      try { localStorage.setItem(PP_FILE_LINKS_KEY, e.target.checked ? '1' : '0'); } catch (_) {}
    }
  });
}

function refreshBar(ctx) {
  const bar = ctx.backdrop.querySelector('#library-ext-bar');
  if (bar) bar.innerHTML = barHTML();
}

// When the library opens: local folder state + its PDF list, and missing checks for Drive links
// (only with a cached token — never a sign-in window, never an error offline).
async function onOpen(ctx) {
  try {
    ppLocal = await GetLocalPaperFolderState();
    if (ppLocal.connected && ppLocal.permission === 'granted') await GetLocalPdfIndex();
  } catch (_) { /* local folder unavailable */ }
  refreshBar(ctx);
  const linked = GetLibraryEntries().filter(e => e.pdf && e.pdf.driveId);
  await Promise.all(linked.map(e => CheckDrivePdf(e, { force: true })));
  if (document.body.contains(ctx.backdrop)) ctx.refresh();
}

RegisterLibraryExtension({ barHTML, entryStatusHTML, entryPrimaryHTML, entryMenuItems, wire, onOpen });

// ---- cite popup --------------------------------------------------------------

RegisterCitePreviewExtension({
  html(entry) {
    if (!entry) return '';
    const missing = entry.pdf && entry.pdf.driveId && KnownDrivePdfStatus(entry) === 'missing';
    if (CanViewEntryPdf(entry, { localFolderConnected: ppLocal.connected })) {
      const b = (v, icon, label) => `<button type="button" data-pp-cite-view="${v}" title="${label}" class="pp-cv">${Icon(icon, { size: 13 })}<span>${label}</span></button>`;
      return `<div class="pp-cite-pdf"><span class="pp-cite-pdf-label">${Icon('file', { size: 13 })} PDF</span>
        ${b('beside', 'panel-right', 'Beside note')}${b('window', 'window', 'Floating')}${b('tab', 'external', 'New tab')}${b('download', 'download', 'Download')}</div>`;
    }
    if (missing) return `<div class="mt-2 text-[11px] text-red-400">${Icon('alert-triangle', { size: 12 })} The linked PDF is missing from Google Drive.</div>`;
    return '';
  },
  onClick(e, entry) {
    const b = e.target.closest('[data-pp-cite-view]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    OpenPdfViewer(entry, b.getAttribute('data-pp-cite-view'));
  }
});

// ---- dialogs -----------------------------------------------------------------

export async function ShowPaperFoldersDialog(ctx) {
  ppLocal = await GetLocalPaperFolderState().catch(() => ppLocal);
  const folders = GetDrivePaperFolders();
  const driveRows = folders.length
    ? folders.map(f => `<div class="pp-row" data-fid="${escapeHtml(f.id)}"><span>${Icon('cloud', { size: 14 })}</span><input type="text" value="${escapeHtml(f.label)}" title="Label" />
        <button type="button" class="pp-act" data-act="remove">Remove</button></div>`).join('')
    : '<p class="pp-note">No Drive paper folders yet.</p>';
  const localState = !ppLocal.supported ? '<p class="pp-note">This browser cannot open local folders (Chrome/Edge, or Brave with the File System Access flag).</p>'
    : ppLocal.connected
      ? `<div class="pp-row"><span>${Icon('laptop', { size: 14 })}</span><span style="flex:1">${escapeHtml(ppLocal.name)}${ppLocal.permission === 'granted' ? '' : ' — needs one click to allow'}</span>
          ${ppLocal.permission === 'granted' ? '<button type="button" class="pp-act" data-act="rescan">Rescan</button>' : '<button type="button" class="pp-act" data-act="allow">Allow</button>'}
          <button type="button" class="pp-act" data-act="local-change">Change…</button><button type="button" class="pp-act" data-act="local-off">Disconnect</button></div>`
      : `<button type="button" class="pp-btn" data-act="local-connect">${Icon('laptop', { size: 14 })} Choose local PDF folder…</button>`;
  ppDialog('Paper folders', `
    <div class="pp-sec">Google Drive (saved in your notes file)</div>
    <p class="pp-note">Add your main papers folder (sub-folders are included) or several folders, each with a label. Labels can be edited here; Save keeps them.</p>
    ${driveRows}
    ${IsDriveActive() ? `<button type="button" class="pp-btn" data-act="add" style="margin-top:8px">${Icon('cloud', { size: 14 })} Add Drive folder…</button>` : '<p class="pp-note">Open TeXidian through localhost with Google Drive set up to add Drive folders.</p>'}
    <div class="pp-sec">Local PDF folder (this computer only)</div>
    <p class="pp-note">PDFs here are found by name, e.g. <code>(Shekhar_&amp;_Pillai_et_al)_Level_Setbased_Topology_….pdf</code>, in the folder and all its sub-folders. Works offline.</p>
    ${localState}
    <div class="pp-actions"><button type="button" class="pp-btn pp-primary" data-act="done">Done</button></div>`,
  (dialog, close, showError) => {
    dialog.addEventListener('change', (e) => {
      const row = e.target.closest('[data-fid]');
      if (row && e.target.matches('input[type=text]')) { RenameDrivePaperFolder(row.getAttribute('data-fid'), e.target.value); }
    });
    dialog.addEventListener('click', async (e) => {
      const act = e.target.closest('[data-act]')?.getAttribute('data-act');
      if (!act) return;
      try {
        if (act === 'done') { close(); if (ctx) { refreshBar(ctx); ctx.refresh(); } return; }
        if (act === 'remove') { const row = e.target.closest('[data-fid]'); RemoveDrivePaperFolder(row.getAttribute('data-fid')); close(); ShowPaperFoldersDialog(ctx); return; }
        if (act === 'add') {
          if (!HasDrivePickerConfig()) { showError('Add the Google API key first (storage menu → Google Drive setup…).'); return; }
          dialog.closest('.pp-overlay').style.display = 'none';
          const picked = await PickFromDrive('folder', { title: 'Choose a paper folder' }).finally(() => { dialog.closest('.pp-overlay').style.display = ''; });
          if (picked) { AddDrivePaperFolder(picked, picked.name); close(); ShowPaperFoldersDialog(ctx); }
          return;
        }
        if (act === 'local-connect' || act === 'local-change') { await ConnectLocalPaperFolder(); ForgetLocalPdfIndex(); await GetLocalPdfIndex({ request: true }); close(); ShowPaperFoldersDialog(ctx); return; }
        if (act === 'allow' || act === 'rescan') { ForgetLocalPdfIndex(); const idx = await GetLocalPdfIndex({ request: true, rescan: true }); close(); ShowPaperFoldersDialog(ctx); if (idx) ppToast(`${idx.length} PDF${idx.length === 1 ? '' : 's'} in the local folder`); return; }
        if (act === 'local-off') { await DisconnectLocalPaperFolder(); ForgetLocalPdfIndex(); close(); ShowPaperFoldersDialog(ctx); }
      } catch (err) { if (err && err.name !== 'AbortError') showError(err.message || String(err)); }
    });
  });
}

/** Upload: choose a local PDF, then the Drive folder (paper folder or a sub-folder). */
export function ShowUploadDialog(entry, ctx) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/pdf,.pdf';
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const folders = GetDrivePaperFolders();
    const choices = folders.length
      ? folders.map((f, i) => `<label class="pp-row" style="cursor:pointer"><input type="radio" name="pp-up" value="${escapeHtml(f.id)}" ${i === 0 ? 'checked' : ''} /> ${Icon('cloud', { size: 13 })} ${escapeHtml(f.label)}</label>`).join('')
      : `<label class="pp-row"><input type="radio" name="pp-up" value="" checked /> ${Icon('cloud', { size: 13 })} My Drive (no paper folders yet)</label>`;
    ppDialog('Upload PDF to Google Drive', `
      <p class="pp-note"><strong>${escapeHtml(file.name)}</strong> will be uploaded as<br><code>${escapeHtml(PaperFileName(entry))}</code><br>and linked to <strong>${escapeHtml(entry.key)}</strong>.</p>
      <div class="pp-sec">Folder</div>
      ${choices}
      ${folders.length ? `<button type="button" class="pp-btn" data-act="sub" style="margin-top:8px">${Icon('folder-open', { size: 14 })} Choose a sub-folder…</button> <span class="pp-note" data-sub></span>` : ''}
      <div class="pp-actions"><button type="button" class="pp-btn" data-act="cancel">Cancel</button><button type="button" class="pp-btn pp-primary" data-act="go">Upload</button></div>`,
    (dialog, close, showError, overlay) => {
      let sub = null;
      dialog.addEventListener('click', async (e) => {
        const act = e.target.closest('[data-act]')?.getAttribute('data-act');
        if (!act) return;
        if (act === 'cancel') { close(); return; }
        try {
          if (act === 'sub') {
            overlay.style.display = 'none';
            const picked = await PickDriveSubfolder(entry).finally(() => { overlay.style.display = ''; });
            if (picked) { sub = { id: picked.id, label: picked.name }; dialog.querySelector('[data-sub]').textContent = `→ ${picked.name}`; dialog.querySelectorAll('input[name=pp-up]').forEach(r => { r.checked = false; }); }
            return;
          }
          if (act === 'go') {
            const radio = dialog.querySelector('input[name=pp-up]:checked');
            const folder = sub || (radio ? { id: radio.value, label: (folders.find(f => f.id === radio.value) || {}).label || '' } : null);
            e.target.disabled = true;
            e.target.textContent = 'Uploading…';
            const pdf = await UploadPdfToDrive(entry, file, folder);
            close();
            if (ctx) ctx.refresh();
            ppToast(`Uploaded and linked ${pdf.name} — Save to keep the link`, 'ok', 4200);
          }
        } catch (err) {
          showError(err.message || String(err));
          const go = dialog.querySelector('[data-act="go"]'); go.disabled = false; go.textContent = 'Upload';
        }
      });
    });
  });
  input.click();
}

/**
 * Find PDFs: suggestions for entries without a Drive link (Drive needs the extra file-names
 * permission, asked here) and entries whose local PDF is not certain. Nothing is linked until
 * the user ticks and confirms.
 */
export async function ShowFindPdfsDialog(ctx, { searchDrive = false } = {}) {
  const entries = GetLibraryEntries();
  ppLocal = await GetLocalPaperFolderState().catch(() => ppLocal);
  let driveError = '';
  if (searchDrive) {
    try { await GetDrivePdfIndex({ interactive: true, rescan: true }); } catch (e) { driveError = e.message || String(e); }
  }
  const canDrive = IsDriveActive() && GetDrivePaperFolders().length > 0;
  const haveDrive = canDrive && HasDriveSearchPermission();
  const rows = [];
  for (const entry of entries) {
    const cands = [];
    if (haveDrive && !(entry.pdf && entry.pdf.driveId && KnownDrivePdfStatus(entry) !== 'missing')) {
      try { (await FindDrivePdfCandidates(entry)).forEach(c => cands.push({ kind: 'drive', ...c })); } catch (e) { driveError = driveError || e.message; }
    }
    if (ppLocal.connected && ppLocal.permission === 'granted' && !(entry.localPdf && entry.localPdf.path)) {
      try { (await FindLocalPdfCandidates(entry)).forEach(c => cands.push({ kind: 'local', ...c })); } catch (_) {}
    }
    if (cands.length) rows.push({ entry, cands });
  }
  const list = rows.length ? rows.map(({ entry, cands }, i) => `
    <div class="pp-entry" data-row="${i}">
      <label><input type="checkbox" data-pick="${i}" /> <code>${escapeHtml(entry.key)}</code> <span style="font-weight:400;color:var(--text-secondary)">${escapeHtml((entry.title || '').slice(0, 70))}</span></label>
      ${cands.map((c, j) => `<label class="pp-cand"><input type="radio" name="pp-c${i}" value="${j}" ${j === 0 ? 'checked' : ''} />
        <span>${c.kind === 'drive' ? Icon('cloud', { size: 13 }) : Icon('laptop', { size: 13 })} ${escapeHtml(c.kind === 'drive' ? c.name : c.path)}${c.kind === 'drive' && c.folderLabel ? ` <em style="color:var(--text-dim)">(${escapeHtml(c.folderLabel)})</em>` : ''}${c.score === 3 ? ` <span title="Exact name match" style="color:#10b981">${Icon('check', { size: 13 })}</span>` : ''}</span></label>`).join('')}
    </div>`).join('')
    : '<p class="pp-note">No suggestions. Entries already linked, or no file name matched.</p>';
  ppDialog('Find PDFs', `
    <p class="pp-note">Tick the entries to link, check the file, then confirm. A check mark means the name matches your naming scheme exactly. Nothing is linked without your confirmation; Save keeps the links.</p>
    ${!canDrive ? '<p class="pp-note">Google Drive is not searched (open through localhost with Drive set up and at least one Drive paper folder).</p>'
      : (haveDrive ? '' : `<button type="button" class="pp-btn" data-act="drive" style="margin-bottom:6px">${Icon('cloud', { size: 14 })} Search Google Drive too</button><p class="pp-note">Google asks once for permission to see your Drive <em>file names</em> (not contents).</p>`)}
    ${!ppLocal.connected ? '<p class="pp-note">No local PDF folder (Paper folders → Choose local PDF folder…).</p>' : (ppLocal.permission === 'granted' ? '' : '<p class="pp-note">The local folder needs one click: Paper folders → Allow.</p>')}
    ${driveError ? `<p class="pp-error">${escapeHtml(driveError)}</p>` : ''}
    ${list}
    <div class="pp-actions"><button type="button" class="pp-btn" data-act="cancel">Cancel</button><button type="button" class="pp-btn pp-primary" data-act="link" disabled title="Tick at least one suggestion">Link ticked</button></div>`,
  (dialog, close) => {
    // "Link ticked" only while something is ticked
    const linkBtn = dialog.querySelector('[data-act="link"]');
    dialog.addEventListener('change', () => { linkBtn.disabled = !dialog.querySelector('[data-pick]:checked'); });
    dialog.addEventListener('click', async (e) => {
      const act = e.target.closest('[data-act]')?.getAttribute('data-act');
      if (act === 'cancel') { close(); return; }
      if (act === 'drive') { close(); ShowFindPdfsDialog(ctx, { searchDrive: true }); return; }
      if (act !== 'link') return;
      let n = 0;
      dialog.querySelectorAll('[data-pick]:checked').forEach((cb) => {
        const i = Number(cb.getAttribute('data-pick'));
        const { entry, cands } = rows[i];
        const j = Number((dialog.querySelector(`input[name="pp-c${i}"]:checked`) || {}).value || 0);
        const c = cands[j];
        if (!c) return;
        if (c.kind === 'drive') SetEntryDrivePdf(entry, { id: c.id, name: c.name, parentId: c.folderId, folderLabel: c.folderLabel });
        else { entry.localPdf = { name: c.name, path: c.path }; }
        n++;
      });
      if (n) SaveNotesState();
      close();
      if (ctx) ctx.refresh();
      ppToast(n ? `Linked ${n} PDF${n === 1 ? '' : 's'} — Save to keep them` : 'Nothing ticked.', n ? 'ok' : 'info');
    });
  });
}
