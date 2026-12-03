/**
 * 03_Notes/D_Data_File/04_Data_File_UI.js
 * UI for the data-file mode: header chip + menu, reconnect dialog, toasts, and the
 * single save entry point used by the Save button and Ctrl+S (HandleNotesSave).
 */

import { escapeHtml } from '../02_Utils.js';
import { HasEmbeddedNotes, IsAppOnlyHtml } from './01_Data_Payload.js';
import { ExportEverythingAsHtml } from '../F_Share/03_Share_Export.js';
import {
  GetDataFileState, OnDataFileStateChange, InitDataFileMode, ReconnectDataFile, OpenDataFile,
  CreateDataFile, ChooseBackupFolder, DisconnectDataFile, SaveNotesSmart
} from './03_Data_File_Mode.js';
import { GetImageInboxState, GetImageInboxMenuItems } from '../G_Automation/01_Image_Inbox.js';
import { GetDriveMenuItems } from '../H_Google_Drive/05_Drive_UI.js';
import { Icon } from '../04_Icons.js';

// A data file kept in Google Drive (H_Google_Drive/04_Drive_Handle.js) rather than on this computer.
const isDriveFile = (state) => Boolean(state && state.handle && state.handle.storage === 'google-drive');

const DATA_FILE_SLOT_ID = 'notes-data-file-slot';

if (typeof document !== 'undefined' && !document.getElementById('data-file-ui-styles')) {
  const style = document.createElement('style');
  style.id = 'data-file-ui-styles';
  style.textContent = `
    .df-chip { display: inline-flex; align-items: center; gap: 6px; height: 34px; max-width: 210px; padding: 0 10px;
      border-radius: 9px; border: 1px solid var(--border, #2a2e40); background: var(--surface, #181b27);
      color: var(--text-secondary, #a0a4b8); font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .df-chip:hover { color: var(--text, #e8eaf2); border-color: var(--accent, #8b6dff); }
    .df-chip .df-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; background: #6b7088; }
    .df-chip.is-connected .df-dot { background: #22c55e; }
    .df-chip.is-attention { color: #f59e0b; border-color: rgba(245,158,11,0.5); }
    .df-chip.is-attention .df-dot { background: #f59e0b; }
    .df-chip .df-name { overflow: hidden; text-overflow: ellipsis; }
    .df-menu { position: fixed; z-index: 150; min-width: 260px; max-width: 320px; padding: 6px; border-radius: 12px;
      border: 1px solid var(--border, #2a2e40); background: var(--card, #1c1f2e); color: var(--text, #e8eaf2);
      box-shadow: 0 18px 48px rgba(0,0,0,0.45); font-size: 12.5px; }
    .df-menu .df-menu-head { padding: 6px 8px 8px; font-size: 11px; color: var(--text-dim, #6b7088); line-height: 1.45;
      border-bottom: 1px solid var(--border, #2a2e40); margin-bottom: 4px; }
    .df-menu .df-menu-head strong { color: var(--text, #e8eaf2); }
    .df-menu button { display: block; width: 100%; text-align: left; padding: 7px 8px; border-radius: 7px; border: 0;
      background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .df-menu button:hover { background: var(--accent-soft, rgba(139,109,255,0.1)); color: var(--accent, #8b6dff); }
    .df-menu .df-sep { height: 1px; background: var(--border, #2a2e40); margin: 4px 2px; }
    .df-overlay { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,0.6); display: flex;
      align-items: center; justify-content: center; padding: 16px; }
    .df-dialog { width: 100%; max-width: 420px; border-radius: 16px; border: 1px solid var(--border, #2a2e40);
      background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); padding: 20px; box-shadow: 0 24px 64px rgba(0,0,0,0.6);
      max-height: calc(100vh - 32px); overflow-y: auto; }
    /* the sticky "move to a data file" offer stays under dialogs (z 200); short toasts stay on top (400) */
    .df-toast.df-move-offer { z-index: 150; }
    .df-dialog h3 { margin: 0 0 6px; font-size: 16px; font-weight: 700; }
    .df-dialog p { margin: 0 0 14px; font-size: 13px; line-height: 1.5; color: var(--text-secondary, #a0a4b8); }
    .df-dialog .df-actions { display: flex; flex-direction: column; gap: 8px; }
    .df-dialog .df-btn { height: 36px; border-radius: 9px; border: 1px solid var(--border, #2a2e40); background: var(--surface, #181b27);
      color: var(--text, #e8eaf2); font-weight: 600; font-size: 13px; cursor: pointer; }
    .df-dialog .df-btn.df-primary { background: var(--accent, #8b6dff); border-color: var(--accent, #8b6dff); color: #fff; }
    .df-dialog .df-error { color: #f87171; font-size: 12px; margin-top: 10px; min-height: 1em; }
    .df-toast { position: fixed; left: 50%; bottom: 96px; transform: translateX(-50%); z-index: 400; padding: 9px 14px;
      border-radius: 10px; font-size: 12.5px; font-weight: 600; color: #fff; background: #16a34a;
      box-shadow: 0 10px 30px rgba(0,0,0,0.35); max-width: min(92vw, 520px); }
    .df-toast.is-error { background: #dc2626; }
    .df-toast.is-info { background: #374151; }
  `;
  document.head.appendChild(style);
}

/** Header slot (placed before the Save button by 01_Header.js). */
export function GetDataFileSlotHTML() {
  return `<span id="${DATA_FILE_SLOT_ID}" class="inline-flex"></span>`;
}

export function ShowDataFileToast(message, kind = 'ok', ms = 2600) {
  const t = document.createElement('div');
  t.className = `df-toast${kind === 'error' ? ' is-error' : kind === 'info' ? ' is-info' : ''}`;
  t.setAttribute('role', 'status');
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

function describeDataFileError(e) {
  if (e && e.name === 'AbortError') return null; // user closed the picker
  return (e && e.message) ? e.message : String(e);
}

// Runs a user-gesture action with toast feedback.
async function runDataFileAction(fn, okMessage) {
  try {
    const result = await fn();
    if (result !== false && okMessage) ShowDataFileToast(typeof okMessage === 'function' ? okMessage() : okMessage);
    return result;
  } catch (e) {
    const msg = describeDataFileError(e);
    if (msg) ShowDataFileToast(msg, 'error', 4200);
    return false;
  }
}

function closeDataFileMenu() {
  document.querySelectorAll('.df-menu').forEach(m => m.remove());
  document.removeEventListener('mousedown', onDocMouseDownForMenu, true);
}
function onDocMouseDownForMenu(e) {
  if (!e.target.closest('.df-menu') && !e.target.closest('.df-chip')) closeDataFileMenu();
}

function buildDataFileMenuItems(state, inboxState = null) {
  const items = [];
  if (state.status === 'connected') {
    items.push({ label: `Save to ${state.name}  (Ctrl+S)`, run: () => HandleNotesSave() });
    items.push({ label: 'Download app-only HTML (no notes inside)', run: () => DownloadAppOnlyHtml() });
    if (state.supported) {
      items.push({ label: isDriveFile(state) ? 'Open a data file on this computer…' : 'Open another data file…', run: () => runDataFileAction(OpenDataFile, () => `Opened ${GetDataFileState().name}`) });
      items.push({ label: 'New empty data file…', run: () => runDataFileAction(() => CreateDataFile({ withCurrentNotes: false }), () => `Created ${GetDataFileState().name}`) });
    }
    items.push({ label: 'Export everything as one HTML', run: () => RunExportEverything() });
    items.push('sep');
    if (state.supported) items.push({ label: state.backupDir ? `Backup folder: ${state.backupDir.name} (change…)` : 'Choose backup folder…', run: () => runDataFileAction(ChooseBackupFolder, 'Backups will also be written to that folder') });
    items.push({ label: isDriveFile(state) ? 'Stop using this Google Drive file' : 'Stop using this data file', run: () => runDataFileAction(DisconnectDataFile, 'Data file disconnected — Save downloads the HTML again') });
  } else if (state.status === 'needs-permission') {
    items.push({ label: `Reconnect ${state.name}`, run: () => ShowDataFileReconnect() });
    if (state.supported) items.push({ label: 'Open another data file…', run: () => runDataFileAction(OpenDataFile, () => `Opened ${GetDataFileState().name}`) });
    items.push({ label: 'Stop using this data file', run: () => runDataFileAction(DisconnectDataFile, 'Data file disconnected') });
  } else if (state.status === 'embedded') {
    if (HasEmbeddedNotes()) items.push({ label: 'Move my notes to a data file…', run: () => MoveNotesToDataFileFlow() });
    items.push({ label: 'Open data file…', run: () => runDataFileAction(OpenDataFile, () => `Opened ${GetDataFileState().name}`) });
    items.push({ label: 'New empty data file…', run: () => runDataFileAction(() => CreateDataFile({ withCurrentNotes: false }), () => `Created ${GetDataFileState().name}`) });
    items.push({ label: 'Export everything as one HTML', run: () => RunExportEverything() });
  } else if (state.status === 'unsupported') {
    // No File System Access API here: data files are impossible, but saving/exporting the HTML works.
    items.push({ label: 'Save this HTML (download a copy)  (Ctrl+S)', run: () => HandleNotesSave() });
    items.push({ label: 'Export everything as one HTML', run: () => RunExportEverything() });
    items.push('sep');
    items.push({ label: 'Copy the Brave setting address', run: () => copyBraveFlagAddress() });
  }
  // Google Drive data file (H_Google_Drive/05_Drive_UI.js)
  const driveItems = GetDriveMenuItems(state);
  if (driveItems.length) {
    items.push('sep');
    driveItems.forEach(it => items.push({ label: it.label, run: () => runDataFileAction(it.run, null) }));
  }
  // Image folder for window.TeXidianAPI.addImageFromInbox (G_Automation/01_Image_Inbox.js)
  const inboxItems = GetImageInboxMenuItems(inboxState);
  if (inboxItems.length) {
    items.push('sep');
    inboxItems.forEach(it => items.push({ label: it.label, run: () => runDataFileAction(it.run, null).then(msg => { if (typeof msg === 'string') ShowDataFileToast(msg, 'info', 3200); }) }));
  }
  return items;
}

// Pages cannot open brave:// links, so the address goes to the clipboard for pasting.
async function copyBraveFlagAddress() {
  const addr = 'brave://flags/#file-system-access-api';
  let ok = false;
  try { await navigator.clipboard.writeText(addr); ok = true; } catch (_) { ok = false; }
  ShowDataFileToast(ok ? 'Copied — paste it into the address bar, set Enabled, restart Brave' : `Type ${addr} into the address bar`, 'info', 5000);
}

function dataFileMenuHead(state) {
  if (state.status === 'connected' && isDriveFile(state)) return `Notes are saved to <strong>${escapeHtml(state.name)}</strong> in <strong>Google Drive</strong>. Save writes back to it; the previous version is kept as a backup.`;
  if (state.status === 'connected') return `Notes are saved to <strong>${escapeHtml(state.name)}</strong>. Save overwrites that file; the previous version is kept as a backup.`;
  if (state.status === 'needs-permission') return `Your notes are in <strong>${escapeHtml(state.name)}</strong>. The browser needs one click to open it again.`;
  if (state.status === 'unsupported') return 'Notes are stored <strong>inside this HTML</strong>. Data files need Chrome or Edge (in Brave: enable <code>brave://flags/#file-system-access-api</code>).';
  return 'Notes are stored <strong>inside this HTML</strong>; Save downloads a new copy of the file.';
}

async function openDataFileMenu(chip) {
  closeDataFileMenu();
  const state = GetDataFileState();
  let inboxState = null;
  try { inboxState = await GetImageInboxState(); } catch (_) { inboxState = null; }
  closeDataFileMenu(); // a second click while the state was loading
  const menu = document.createElement('div');
  menu.className = 'df-menu';
  menu.setAttribute('role', 'menu');
  menu.innerHTML = `<div class="df-menu-head">${dataFileMenuHead(state)}</div>`;
  buildDataFileMenuItems(state, inboxState).forEach(item => {
    if (item === 'sep') { const s = document.createElement('div'); s.className = 'df-sep'; menu.appendChild(s); return; }
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'menuitem');
    b.textContent = item.label;
    b.addEventListener('click', () => { closeDataFileMenu(); item.run(); });
    menu.appendChild(b);
  });
  document.body.appendChild(menu);
  const r = chip.getBoundingClientRect();
  menu.style.top = `${Math.round(r.bottom + 6)}px`;
  menu.style.left = `${Math.max(8, Math.min(window.innerWidth - menu.offsetWidth - 8, Math.round(r.right - menu.offsetWidth)))}px`;
  setTimeout(() => document.addEventListener('mousedown', onDocMouseDownForMenu, true), 0);
}

function renderDataFileChip(state = GetDataFileState()) {
  const slot = document.getElementById(DATA_FILE_SLOT_ID);
  if (!slot) return;
  let label = 'In this HTML';
  let cls = '';
  if (state.status === 'connected') { label = state.name; cls = 'is-connected' + (isDriveFile(state) ? ' is-drive' : ''); }
  else if (state.status === 'needs-permission') { label = `Reconnect ${state.name}`; cls = 'is-attention'; }
  slot.innerHTML = `<button type="button" class="df-chip ${cls}" title="Where your notes are saved"><span class="df-dot"></span>${cls.includes('is-drive') ? Icon('cloud', { size: 13 }) : ''}<span class="df-name">${escapeHtml(label)}</span></button>`;
  slot.querySelector('.df-chip').addEventListener('click', (e) => {
    e.stopPropagation();
    if (document.querySelector('.df-menu')) closeDataFileMenu(); else openDataFileMenu(e.currentTarget);
  });
}

/** One-click reconnect dialog for a remembered data file. */
export function ShowDataFileReconnect() {
  if (document.querySelector('.df-overlay')) return;
  const state = GetDataFileState();
  const overlay = document.createElement('div');
  overlay.className = 'df-overlay';
  overlay.innerHTML = `
    <div class="df-dialog" role="dialog" aria-modal="true" aria-label="Open your notes file">
      <h3>Open your notes</h3>
      <p>Your notes are saved in <strong>${escapeHtml(state.name || 'your data file')}</strong>${isDriveFile(state) ? ' in <strong>Google Drive</strong>. One click signs in to Google again' : '. Your browser needs one click to let this page read and save it again'}.</p>
      <div class="df-actions">
        <button type="button" class="df-btn df-primary" data-act="reconnect">Open ${escapeHtml(state.name || 'data file')}</button>
        ${state.supported ? '<button type="button" class="df-btn" data-act="other">Open a different file…</button>' : ''}
        <button type="button" class="df-btn" data-act="embedded" title="Forget the data file in this browser; notes are kept inside this HTML and Save downloads the HTML">Keep notes in this HTML instead</button>
        <button type="button" class="df-btn" data-act="later">Not now</button>
      </div>
      <div class="df-error">${state.lastError ? escapeHtml(state.lastError) : ''}</div>
    </div>`;
  const errEl = overlay.querySelector('.df-error');
  const close = () => overlay.remove();
  overlay.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-act]')?.getAttribute('data-act');
    if (!act) return;
    try {
      if (act === 'reconnect') { await ReconnectDataFile(); close(); ShowDataFileToast(`Opened ${GetDataFileState().name}`); }
      else if (act === 'other') { if (await OpenDataFile()) { close(); ShowDataFileToast(`Opened ${GetDataFileState().name}`); } }
      else if (act === 'embedded') { await DisconnectDataFile(); close(); ShowDataFileToast('Notes stay inside this HTML — Save downloads the HTML', 'info', 3600); }
      else close();
    } catch (err) {
      const msg = describeDataFileError(err);
      if (msg) errEl.textContent = msg;
    }
  });
  document.body.appendChild(overlay);
}

function flashSaveButton(title) {
  const btn = document.getElementById('save-btn');
  if (!btn) return;
  const html = btn.innerHTML;
  const bg = btn.style.background;
  btn.style.background = '#16a34a';
  btn.title = title;
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  setTimeout(() => {
    btn.style.background = bg;
    btn.innerHTML = html;
    if (typeof window.MarkUnsavedChanges === 'function') window.MarkUnsavedChanges(false, 0);
  }, 1600);
}

/** Full standalone with every note embedded (backup / other browsers). */
export async function RunExportEverything() {
  try {
    const fileName = await ExportEverythingAsHtml();
    ShowDataFileToast(`Downloaded ${fileName} — all notes in one HTML`, 'info', 4200);
  } catch (e) {
    ShowDataFileToast(`Export failed: ${describeDataFileError(e) || 'unknown error'}`, 'error', 5000);
  }
}

/** Downloads this app as an HTML that carries NO notes (they live in the data file). */
export async function DownloadAppOnlyHtml() {
  if (typeof window.SaveNotesStandalone !== 'function') { ShowDataFileToast('Saving the app is not available on this page.', 'error'); return; }
  await window.SaveNotesStandalone({ appOnly: true, dataFileName: GetDataFileState().name, markSaved: false });
  ShowDataFileToast('App-only HTML downloaded — use it in place of your old TeXidian.html', 'info', 4200);
}

function showDataFileDialog({ title, html, actions }) {
  document.querySelectorAll('.df-overlay').forEach(o => o.remove());
  const overlay = document.createElement('div');
  overlay.className = 'df-overlay';
  overlay.innerHTML = `<div class="df-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}"><h3>${escapeHtml(title)}</h3><p>${html}</p><div class="df-actions"></div><div class="df-error"></div></div>`;
  const box = overlay.querySelector('.df-actions');
  const errEl = overlay.querySelector('.df-error');
  actions.forEach((a, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `df-btn${i === 0 ? ' df-primary' : ''}`;
    b.setAttribute('data-act', a.id);
    b.textContent = a.label;
    b.addEventListener('click', async () => {
      try { if ((await a.run()) !== false) overlay.remove(); }
      catch (e) { const m = describeDataFileError(e); if (m) errEl.textContent = m; }
    });
    box.appendChild(b);
  });
  document.body.appendChild(overlay);
  return overlay;
}

/** Embedded notes → new data file, then offer the app-only HTML. */
export async function MoveNotesToDataFileFlow() {
  const moved = await runDataFileAction(() => CreateDataFile({ withCurrentNotes: true, suggestedName: 'MyNotes.json' }));
  if (!moved) return false;
  const name = GetDataFileState().name;
  showDataFileDialog({
    title: 'Your notes are now in a data file',
    html: `All notes were written to <strong>${escapeHtml(name)}</strong>; Save (Ctrl+S) now updates that file in place. The HTML you opened still holds an old copy of the notes — download the app-only HTML and use it in place of it.`,
    actions: [
      { id: 'app-only', label: 'Download app-only HTML', run: () => DownloadAppOnlyHtml() },
      { id: 'later', label: 'Later', run: () => true }
    ]
  });
  return true;
}

// App-only HTML opened without a remembered data file (new browser / profile).
function showAppOnlyWelcome(state) {
  const fileName = (window.NotesState && window.NotesState.vaultMeta && window.NotesState.vaultMeta.dataFileName) || 'your data file';
  if (state.status === 'unsupported') {
    showDataFileDialog({
      title: 'This HTML holds no notes',
      html: `It is the Tixidian app; the notes live in <strong>${escapeHtml(fileName)}</strong>, which needs Chrome or Edge (or Brave with <code>brave://flags/#file-system-access-api</code>). To use another browser, open an "Export everything as one HTML" copy instead.`,
      actions: [{ id: 'ok', label: 'OK', run: () => true }]
    });
    return;
  }
  showDataFileDialog({
    title: 'Open your notes',
    html: `This HTML is the Tixidian app; your notes are in <strong>${escapeHtml(fileName)}</strong>. Pick that file to continue.`,
    actions: [
      { id: 'open', label: 'Open data file…', run: () => OpenDataFile() },
      { id: 'new', label: 'New empty data file…', run: () => CreateDataFile({ withCurrentNotes: false }) },
      { id: 'later', label: 'Start without a data file', run: () => true }
    ]
  });
}

const MOVE_OFFER_DISMISS_KEY = `tix-move-offer-dismissed:${typeof location !== 'undefined' ? location.pathname : ''}`;
// One-time, dismissible offer for HTMLs that still carry their notes.
function maybeOfferMoveToDataFile(state) {
  if (state.status !== 'embedded' || !HasEmbeddedNotes()) return;
  try { if (localStorage.getItem(MOVE_OFFER_DISMISS_KEY)) return; } catch (_) { return; }
  const bar = document.createElement('div');
  bar.className = 'df-toast is-info df-move-offer';
  bar.style.display = 'flex'; bar.style.alignItems = 'center'; bar.style.gap = '10px';
  bar.innerHTML = '<span>Keep your notes in one data file and save in place (no more downloaded copies)?</span>';
  const mk = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = 'border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:7px;padding:3px 9px;font-weight:700;cursor:pointer;white-space:nowrap'; b.addEventListener('click', fn); bar.appendChild(b); };
  const dismiss = () => { try { localStorage.setItem(MOVE_OFFER_DISMISS_KEY, '1'); } catch (_) {} bar.remove(); };
  mk('Move my notes to a data file', () => { dismiss(); MoveNotesToDataFileFlow(); });
  mk('Not now', dismiss);
  document.body.appendChild(bar);
}

let dataFileSaveRunning = false;
/** The Save button and Ctrl+S both land here. */
export async function HandleNotesSave() {
  if (dataFileSaveRunning) return;
  dataFileSaveRunning = true;
  try {
    const result = await SaveNotesSmart();
    if (result === 'data-file') {
      flashSaveButton(`Saved to ${GetDataFileState().name}`);
      ShowDataFileToast(`Saved to ${GetDataFileState().name}`);
    } else if (result === 'needs-reconnect') {
      ShowDataFileReconnect();
    } else if (result === 'embedded' && typeof window.SaveNotesStandalone === 'function') {
      await window.SaveNotesStandalone();
    }
  } catch (e) {
    const msg = describeDataFileError(e);
    if (msg) ShowDataFileToast(`Not saved: ${msg}`, 'error', 5000);
  } finally {
    dataFileSaveRunning = false;
  }
}

let dataFileUiWired = false;
/** Called after every header mount on the Notes page (idempotent wiring, re-rendered chip). */
export function MountDataFileUI() {
  if (typeof window === 'undefined' || window.__LOCALHUB_PAGE__ !== 'notes') return;
  // A shared-note HTML (F_Share/) is read-only: no data file, no saving.
  if (window.__TIX_SHARED_READONLY__) return;
  renderDataFileChip();
  if (dataFileUiWired) return;
  dataFileUiWired = true;
  OnDataFileStateChange((state) => {
    renderDataFileChip(state);
    if (state.status === 'needs-permission') ShowDataFileReconnect();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      HandleNotesSave();
    }
  });
  InitDataFileMode().then((state) => {
    if (IsAppOnlyHtml() && (state.status === 'embedded' || state.status === 'unsupported')) showAppOnlyWelcome(state);
    else maybeOfferMoveToDataFile(state);
  });
}

if (typeof window !== 'undefined') {
  window.ShowDataFileToast = ShowDataFileToast; // used by H_Google_Drive/05_Drive_UI.js
  window.HandleNotesSave = HandleNotesSave;
  window.MountDataFileUI = MountDataFileUI;
}
