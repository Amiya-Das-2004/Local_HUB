/**
 * 03_Notes/K_References/03_References_Section.js
 * The automatic "References" section drawn after the last block of a note (edit, study and the
 * PDF export, which draws the study view). It is not a block: it is rebuilt from the note's
 * citations on every render and while typing, and lists only papers the note cites.
 *
 *   each reference : [n] (numeric) · text · DOI / URL links · PDF ▾ (beside / window / tab /
 *                    download) · in edit mode Edit / Reset (per-note text, "edited" mark)
 *   unknown keys   : "[?] key — not in the library"
 *   ⚙ settings     : scope All notes (vault default, vaultMeta.referenceSettings) or This note
 *                    (note.references.settings); heading, style (vault-wide citation style),
 *                    order, font size, spacing, DOI / URL / PDF on or off
 *   cite popup     : "Go to reference" (RegisterCitePreviewExtension)
 */

import { escapeHtml } from '../02_Utils.js';
import { GetCitationStyle, SetCitationStyle, OpenLibraryMenu } from '../03_Library.js';
import { Icon } from '../04_Icons.js';
import { RegisterCitePreviewExtension, hideCitePreview } from '../B_Editor_View/01_Blocks/Text_Block/Cite_Preview.js';
import { PdfViewMenuItems, CanViewEntryPdf } from '../J_Paper_PDFs/08_PDF_Viewer.js';
import { GetLocalPaperFolderState } from '../J_Paper_PDFs/02_Paper_Folders.js';
import { BuildReferenceList, ReferenceNumberMap, ReferenceMarkupToHtml, ReferenceMarkupToText } from './01_Reference_Format.js';
import {
  GetNoteReferenceSettings, GetNoteReferenceOverrides, SetNoteReferenceOverrides, ClearNoteReferenceOverrides,
  GetGlobalReferenceSettings, SetGlobalReferenceSettings, GetReferenceEdits, SetReferenceEdit, ResetReferenceEdit
} from './02_Reference_Settings.js';

let refsLocalFolderConnected = false;
let refsLocalChecked = false;

if (typeof document !== 'undefined' && !document.getElementById('note-references-styles')) {
  const style = document.createElement('style');
  style.id = 'note-references-styles';
  style.textContent = `
    .tix-refs { margin-top: 2.2em; padding-top: 1em; border-top: 1px solid var(--border, #2a2e40); }
    .tix-refs-head { display: flex; align-items: center; gap: 8px; margin-bottom: .6em; }
    .tix-refs-title { flex: 1; margin: 0; font-size: 1.35em; font-weight: 700; color: var(--text, #e8eaf2); line-height: 1.3; }
    .tix-refs.is-hidden .tix-refs-title { font-size: .85em; font-weight: 600; color: var(--text-dim, #6b7088); font-style: italic; }
    .tix-refs-gear { width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px;
      border: 1px solid transparent; background: transparent; color: var(--text-dim, #6b7088); cursor: pointer; }
    .tix-refs-gear:hover { color: var(--text, #e8eaf2); border-color: var(--border, #2a2e40); background: var(--surface-hover, rgba(255,255,255,.05)); }
    .tix-refs-list { list-style: none; margin: 0; padding: 0; color: var(--text, #e8eaf2); }
    .tix-refs.fs-small .tix-refs-list { font-size: .88em; }
    .tix-refs.fs-normal .tix-refs-list { font-size: 1em; }
    .tix-refs.fs-large .tix-refs-list { font-size: 1.08em; }
    .tix-ref { position: relative; border-radius: 8px; padding: 2px 6px; margin: 0 -6px; line-height: 1.55; transition: background .4s; }
    .tix-refs.sp-compact .tix-ref { margin-bottom: .2em; }
    .tix-refs.sp-normal .tix-ref { margin-bottom: .5em; }
    .tix-refs.sp-relaxed .tix-ref { margin-bottom: .9em; line-height: 1.7; }
    .tix-refs.is-numeric .tix-ref { display: grid; grid-template-columns: 2.6em 1fr; column-gap: .3em; }
    .tix-refs.is-author .tix-ref-body { padding-left: 2em; text-indent: -2em; }
    .tix-ref-label { color: var(--text-secondary, #a0a4b8); font-variant-numeric: tabular-nums; text-align: right; padding-right: .2em; }
    .tix-ref.is-missing .tix-ref-label, .tix-ref.is-missing .tix-ref-key { color: #f59e0b; }
    .tix-ref-key { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .9em; }
    .tix-ref-body a.tix-ref-link { color: #38bdf8; text-decoration: none; word-break: break-all; }
    .tix-ref-body a.tix-ref-link:hover { text-decoration: underline; }
    .tix-ref-edited { display: inline-block; text-indent: 0; margin-left: 6px; padding: 0 5px; border-radius: 6px; font-size: 10px; font-weight: 700;
      letter-spacing: .02em; color: #a78bfa; border: 1px solid rgba(167, 139, 250, .4); vertical-align: 1px; font-family: Inter, system-ui, sans-serif; }
    .tix-ref-actions { display: inline-flex; gap: 4px; margin-left: 6px; vertical-align: 1px; text-indent: 0; }
    .tix-ref-btn { display: inline-flex; align-items: center; gap: 3px; height: 21px; padding: 0 6px; border-radius: 6px; font: 600 10.5px Inter, system-ui, sans-serif;
      border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text-secondary, #a0a4b8); cursor: pointer; }
    .tix-ref-btn:hover { color: var(--accent, #8b6dff); border-color: var(--accent, #8b6dff); }
    .tix-ref-btn.is-pdf { color: #10b981; border-color: rgba(16, 185, 129, .45); }
    .tix-ref-btn.is-pdf:hover { background: rgba(16, 185, 129, .1); }
    .tix-ref.is-flash { background: rgba(56, 189, 248, .16); }
    .tix-ref-edit { display: block; width: 100%; margin-top: 4px; text-indent: 0; }
    .tix-ref-edit textarea { width: 100%; min-height: 70px; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--accent, #8b6dff);
      background: var(--surface, #181b27); color: var(--text, #e8eaf2); font: inherit; resize: vertical; }
    .tix-ref-edit-row { display: flex; gap: 6px; justify-content: flex-end; margin-top: 4px; align-items: center; }
    .tix-ref-edit-hint { flex: 1; font: 11px Inter, system-ui, sans-serif; color: var(--text-dim, #6b7088); }
    .tix-refs-empty { font-size: .9em; color: var(--text-dim, #6b7088); font-style: italic; }
    /* settings panel */
    .tix-refs-panel { position: fixed; z-index: 150; width: 330px; max-width: calc(100vw - 24px); max-height: calc(100vh - 24px); overflow: auto;
      padding: 12px; border-radius: 14px; border: 1px solid var(--border, #2a2e40); background: var(--card, #1c1f2e); color: var(--text, #e8eaf2);
      box-shadow: 0 16px 40px rgba(0,0,0,.45); font: 12px Inter, system-ui, sans-serif; }
    .tix-refs-panel h3 { margin: 0 0 8px; font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 6px; }
    .tix-refs-scope { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 3px; border-radius: 10px; background: var(--surface, #181b27); margin-bottom: 10px; }
    .tix-refs-scope button { height: 26px; border-radius: 8px; border: none; background: transparent; color: var(--text-secondary, #a0a4b8); font: 600 11.5px Inter, system-ui, sans-serif; cursor: pointer; }
    .tix-refs-scope button.active { background: var(--accent, #8b6dff); color: #fff; }
    .tix-refs-row { display: grid; grid-template-columns: 96px 1fr; align-items: center; gap: 8px; margin-bottom: 7px; }
    .tix-refs-row label { color: var(--text-secondary, #a0a4b8); display: flex; align-items: center; gap: 4px; }
    .tix-refs-row .is-over::after { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--accent, #8b6dff); display: inline-block; }
    .tix-refs-row input[type=text], .tix-refs-row select { height: 28px; padding: 0 8px; border-radius: 8px; border: 1px solid var(--border, #2a2e40);
      background: var(--surface, #181b27); color: var(--text, #e8eaf2); font: 12px Inter, system-ui, sans-serif; min-width: 0; }
    .tix-refs-row select option { background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); }
    .tix-refs-checks { display: flex; flex-wrap: wrap; gap: 10px; }
    .tix-refs-checks label { display: inline-flex; align-items: center; gap: 5px; color: var(--text, #e8eaf2); }
    .tix-refs-note { margin: 6px 0 0; color: var(--text-dim, #6b7088); font-size: 11px; line-height: 1.45; }
    .tix-refs-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; gap: 6px; }
    @media print { .tix-refs-gear, .tix-ref-actions, .tix-ref-edited { display: none !important; } }
  `;
  document.head.appendChild(style);
}

function refsSelectorKey(key) {
  return (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(key) : String(key).replace(/["\\]/g, '\\$&');
}

/**
 * The in-text numbers for a note, matching its References list (known keys only, in list order).
 * Used by the editor instead of a plain first-appearance count.
 */
export function ComputeNoteCitationMap(note) {
  if (!note) return new Map();
  const s = GetNoteReferenceSettings(note);
  return ReferenceNumberMap(BuildReferenceList(note.blocks || [], { style: GetCitationStyle(), sort: s.sort }));
}

/** The note's reference list as plain data (TeXidianAPI.getReferences). */
export function GetNoteReferences(note) {
  if (!note) return [];
  const s = GetNoteReferenceSettings(note);
  return BuildReferenceList(note.blocks || [], { style: GetCitationStyle(), sort: s.sort, edits: GetReferenceEdits(note) })
    .map(x => ({ key: x.raw, label: x.label, number: x.number, inLibrary: Boolean(x.entry), text: ReferenceMarkupToText(x.text), edited: x.edited, doi: x.doi, url: x.url }));
}

function refsItemHtml(item, s, numeric, isEditMode) {
  const keyAttr = escapeHtml(item.key);
  const label = numeric || !item.entry ? `<span class="tix-ref-label">[${escapeHtml(item.label)}]</span>` : '';
  if (!item.entry) {
    return `<li class="tix-ref is-missing" data-ref-key="${keyAttr}">${label}<div class="tix-ref-body"><span class="tix-ref-key">${escapeHtml(item.raw)}</span> — not in the library</div></li>`;
  }
  const links = [];
  if (s.showDoi && item.doi) links.push(`<a class="tix-ref-link" href="https://doi.org/${escapeHtml(item.doi)}" target="_blank" rel="noopener">${numeric ? `doi: ${escapeHtml(item.doi)}` : `https://doi.org/${escapeHtml(item.doi)}`}</a>`);
  if (s.showUrl && item.url && !(item.doi && s.showDoi)) links.push(`<a class="tix-ref-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">${escapeHtml(item.url)}</a>`);
  const actions = [];
  if (s.showPdf && CanViewEntryPdf(item.entry, { localFolderConnected: refsLocalFolderConnected })) {
    actions.push(`<button type="button" class="tix-ref-btn is-pdf" data-ref-act="pdf" title="Read the PDF: beside the note, floating window, new tab or download">${Icon('file', { size: 12 })} PDF ${Icon('chevron-down', { size: 10 })}</button>`);
  }
  if (isEditMode) {
    actions.push(`<button type="button" class="tix-ref-btn" data-ref-act="edit" title="Edit this reference's text in this note">${Icon('pencil', { size: 11 })} Edit</button>`);
    if (item.edited) actions.push(`<button type="button" class="tix-ref-btn" data-ref-act="reset" title="Back to the text made from the library entry">${Icon('rotate-ccw', { size: 11 })} Reset</button>`);
  }
  return `<li class="tix-ref" data-ref-key="${keyAttr}">${label}<div class="tix-ref-body"><span class="tix-ref-text">${ReferenceMarkupToHtml(item.text)}</span>${links.length ? ' ' + links.join(' ') : ''}${item.edited ? '<span class="tix-ref-edited" title="Edited in this note">edited</span>' : ''}${actions.length ? `<span class="tix-ref-actions">${actions.join('')}</span>` : ''}</div></li>`;
}

/**
 * Draws (or redraws) the References section of `note` into `container`.
 * opts: { isEditMode, onNumbersChange() } — onNumbersChange runs when the in-text numbers changed
 * (style / order), so the editor can redraw the citation badges.
 * @returns {string} a signature of what was drawn (used to skip identical redraws while typing)
 */
export function RenderNoteReferences(container, note, opts = {}) {
  if (!container || !note) return '';
  const { isEditMode = false } = opts;
  container.__refsNote = note;
  container.__refsOpts = opts;
  const s = GetNoteReferenceSettings(note);
  const style = GetCitationStyle();
  const numeric = style === 'numeric';
  const list = BuildReferenceList(note.blocks || [], { style, sort: s.sort, edits: GetReferenceEdits(note) });
  const sig = JSON.stringify([style, s, isEditMode, refsLocalFolderConnected, list.map(x => [x.key, x.label, x.text, x.edited, x.doi, x.url, Boolean(x.entry) && CanViewEntryPdf(x.entry, { localFolderConnected: refsLocalFolderConnected })])]);
  if (container.__refsSig === sig && container.firstChild) return sig;
  container.__refsSig = sig;

  if (!list.length || (!s.enabled && !isEditMode)) {
    container.innerHTML = '';
    container.hidden = true;
    return sig;
  }
  container.hidden = false;
  const gear = `<button type="button" class="tix-refs-gear" data-ref-act="settings" title="References settings">${Icon('settings', { size: 15 })}</button>`;
  if (!s.enabled) {
    container.innerHTML = `<section class="tix-refs is-hidden" id="note-references"><div class="tix-refs-head"><p class="tix-refs-title">${escapeHtml(s.heading || 'References')} — hidden in this note (${list.length})</p>${gear}</div></section>`;
  } else {
    container.innerHTML = `<section class="tix-refs ${numeric ? 'is-numeric' : 'is-author'} fs-${s.fontSize} sp-${s.spacing}" id="note-references" aria-label="${escapeHtml(s.heading)}">
      <div class="tix-refs-head"><h2 class="tix-refs-title">${escapeHtml(s.heading || 'References')}</h2>${gear}</div>
      <ol class="tix-refs-list">${list.map(item => refsItemHtml(item, s, numeric, isEditMode)).join('')}</ol>
    </section>`;
  }
  refsWire(container, note, list);
  if (!refsLocalChecked) {
    refsLocalChecked = true;
    GetLocalPaperFolderState().then(st => {
      const c = Boolean(st.connected && st.permission === 'granted');
      if (c !== refsLocalFolderConnected) { refsLocalFolderConnected = c; RefreshNoteReferences(container); }
    }).catch(() => {});
  }
  return sig;
}

/** Redraws with the same note and options (after an edit, a settings change or typing). */
export function RefreshNoteReferences(container) {
  if (container && container.__refsNote) RenderNoteReferences(container, container.__refsNote, container.__refsOpts || {});
}

function refsWire(container, note, list) {
  container.querySelectorAll('[data-ref-act]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const act = btn.getAttribute('data-ref-act');
      if (act === 'settings') { OpenReferenceSettings(btn, container); return; }
      const li = btn.closest('.tix-ref');
      const item = li && list.find(x => x.key === li.getAttribute('data-ref-key'));
      if (!item) return;
      if (act === 'pdf') OpenLibraryMenu(btn, PdfViewMenuItems(item.entry));
      else if (act === 'reset') { ResetReferenceEdit(note, item.key); refsAfterChange(container, false); }
      else if (act === 'edit') refsStartEdit(li, item, note, container);
    });
  });
}

function refsStartEdit(li, item, note, container) {
  if (li.querySelector('.tix-ref-edit')) return;
  const body = li.querySelector('.tix-ref-body');
  const box = document.createElement('div');
  box.className = 'tix-ref-edit';
  box.innerHTML = `<textarea aria-label="Reference text"></textarea>
    <div class="tix-ref-edit-row"><span class="tix-ref-edit-hint">This note only. *text* = italic. Esc cancels, Ctrl+Enter saves.</span>
      <button type="button" class="tix-ref-btn" data-e="cancel">Cancel</button>
      <button type="button" class="tix-ref-btn" data-e="save" style="color:#fff;background:var(--accent,#8b6dff);border-color:transparent">Save</button></div>`;
  body.querySelector('.tix-ref-text').style.display = 'none';
  const acts = body.querySelector('.tix-ref-actions'); if (acts) acts.style.display = 'none';
  body.appendChild(box);
  const ta = box.querySelector('textarea');
  ta.value = item.text;
  ta.focus();
  const done = (save) => {
    if (save) {
      const v = ta.value.trim();
      if (!v || v === item.generated) ResetReferenceEdit(note, item.key);
      else SetReferenceEdit(note, item.key, v);
    }
    container.__refsSig = '';
    refsAfterChange(container, false);
  };
  box.querySelector('[data-e="save"]').addEventListener('click', (e) => { e.stopPropagation(); done(true); });
  box.querySelector('[data-e="cancel"]').addEventListener('click', (e) => { e.stopPropagation(); done(false); });
  ta.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); done(false); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); done(true); }
  });
  ['mousedown', 'click', 'input', 'keyup', 'paste'].forEach(t => box.addEventListener(t, ev => ev.stopPropagation()));
}

function refsAfterChange(container, numbersChanged) {
  RefreshNoteReferences(container);
  const o = container.__refsOpts || {};
  if (numbersChanged && typeof o.onNumbersChange === 'function') o.onNumbersChange();
}

// ---- settings panel --------------------------------------------------------------

function refsClosePanel() {
  document.querySelectorAll('.tix-refs-panel').forEach(p => p.remove());
  document.removeEventListener('mousedown', refsPanelOutside, true);
}
function refsPanelOutside(e) {
  if (!e.target.closest('.tix-refs-panel') && !e.target.closest('.tix-refs-gear') && !e.target.closest('.lib-menu')) refsClosePanel();
}

/** The ⚙ panel. scope 'note' (default when the note has overrides) or 'all'. */
export function OpenReferenceSettings(anchor, container, scope = null) {
  const note = container && container.__refsNote;
  if (!note) return;
  refsClosePanel();
  const over = GetNoteReferenceOverrides(note);
  const sc = scope || (Object.keys(over).length ? 'note' : 'all');
  const s = sc === 'note' ? GetNoteReferenceSettings(note) : GetGlobalReferenceSettings();
  const mark = (k) => (sc === 'note' && k in over ? ' class="is-over" title="Set for this note"' : '');
  const opt = (v, cur, label) => `<option value="${v}"${v === cur ? ' selected' : ''}>${label}</option>`;
  const style = GetCitationStyle();
  const panel = document.createElement('div');
  panel.className = 'tix-refs-panel';
  panel.setAttribute('role', 'dialog');
  panel.innerHTML = `
    <h3>${Icon('settings', { size: 14 })} References</h3>
    <div class="tix-refs-scope"><button type="button" data-scope="all" class="${sc === 'all' ? 'active' : ''}">All notes (default)</button><button type="button" data-scope="note" class="${sc === 'note' ? 'active' : ''}">This note</button></div>
    <div class="tix-refs-row"><label${mark('enabled')}>Show</label><div class="tix-refs-checks"><label><input type="checkbox" data-k="enabled"${s.enabled ? ' checked' : ''}> References section</label></div></div>
    <div class="tix-refs-row"><label${mark('heading')}>Heading</label><input type="text" data-k="heading" value="${escapeHtml(s.heading)}" maxlength="80"></div>
    <div class="tix-refs-row"><label>Style</label><select data-style>${opt('numeric', style, 'Numbered [1] — IEEE-like')}${opt('authoryear', style, 'Author–year — APA-like')}${opt('authortitle', style, 'Author–title — APA-like')}</select></div>
    <div class="tix-refs-row"><label${mark('sort')}>Order</label><select data-k="sort">${opt('style', s.sort, 'Follow the style')}${opt('cited', s.sort, 'Order cited')}${opt('alpha', s.sort, 'Alphabetical (author)')}</select></div>
    <div class="tix-refs-row"><label${mark('fontSize')}>Font size</label><select data-k="fontSize">${opt('small', s.fontSize, 'Small')}${opt('normal', s.fontSize, 'Same as text')}${opt('large', s.fontSize, 'Large')}</select></div>
    <div class="tix-refs-row"><label${mark('spacing')}>Spacing</label><select data-k="spacing">${opt('compact', s.spacing, 'Compact')}${opt('normal', s.spacing, 'Normal')}${opt('relaxed', s.spacing, 'Relaxed')}</select></div>
    <div class="tix-refs-row"><label>Show</label><div class="tix-refs-checks">
      <label${mark('showDoi')}><input type="checkbox" data-k="showDoi"${s.showDoi ? ' checked' : ''}> DOI</label>
      <label${mark('showUrl')}><input type="checkbox" data-k="showUrl"${s.showUrl ? ' checked' : ''}> URL</label>
      <label${mark('showPdf')}><input type="checkbox" data-k="showPdf"${s.showPdf ? ' checked' : ''}> PDF buttons</label></div></div>
    <p class="tix-refs-note">${sc === 'note' ? 'Changes apply to this note only (marked •).' : 'Changes apply to every note that does not set its own.'} The style is the vault's citation style: it also sets the [1] / (Author, year) badges in the text. Saved with your notes file on Save.</p>
    <div class="tix-refs-foot">${sc === 'note' ? `<button type="button" class="tix-ref-btn" data-reset-note${Object.keys(over).length ? '' : ' disabled'}>${Icon('rotate-ccw', { size: 11 })} Use the defaults</button>` : '<span></span>'}<button type="button" class="tix-ref-btn" data-close>Done</button></div>`;
  document.body.appendChild(panel);
  const r = anchor.getBoundingClientRect();
  const top = r.bottom + 6 + panel.offsetHeight > window.innerHeight - 8 ? Math.max(8, r.top - panel.offsetHeight - 6) : r.bottom + 6;
  panel.style.top = `${Math.round(top)}px`;
  panel.style.left = `${Math.round(Math.max(8, Math.min(window.innerWidth - panel.offsetWidth - 8, r.right - panel.offsetWidth)))}px`;
  setTimeout(() => document.addEventListener('mousedown', refsPanelOutside, true), 0);

  const apply = (patch) => {
    const before = JSON.stringify([...ComputeNoteCitationMap(note)]);
    if (sc === 'note') SetNoteReferenceOverrides(note, patch); else SetGlobalReferenceSettings(patch);
    const changed = JSON.stringify([...ComputeNoteCitationMap(note)]) !== before;
    refsAfterChange(container, changed);
    const k = Object.keys(patch)[0];
    if (sc === 'note' && k) panel.querySelectorAll(`[data-k="${k}"]`).forEach(el => { const lab = el.closest('.tix-refs-row').querySelector('label'); if (lab && el.type !== 'checkbox') lab.classList.add('is-over'); else if (el.closest('label')) el.closest('label').classList.add('is-over'); });
  };
  panel.querySelectorAll('[data-k]').forEach(el => {
    const k = el.getAttribute('data-k');
    const ev = el.type === 'text' ? 'input' : 'change';
    el.addEventListener(ev, () => apply({ [k]: el.type === 'checkbox' ? el.checked : el.value }));
  });
  panel.querySelector('[data-style]').addEventListener('change', (e) => {
    SetCitationStyle(e.target.value);
    const o = container.__refsOpts || {};
    if (typeof o.onStyleChange === 'function') o.onStyleChange(); // editor: bust KaTeX cache + redraw
    else refsAfterChange(container, true);
  });
  panel.querySelectorAll('[data-scope]').forEach(b => b.addEventListener('click', () => OpenReferenceSettings(anchor, container, b.getAttribute('data-scope'))));
  const rn = panel.querySelector('[data-reset-note]');
  if (rn) rn.addEventListener('click', () => { const before = JSON.stringify([...ComputeNoteCitationMap(note)]); ClearNoteReferenceOverrides(note); refsAfterChange(container, JSON.stringify([...ComputeNoteCitationMap(note)]) !== before); OpenReferenceSettings(anchor, container, 'note'); });
  panel.querySelector('[data-close]').addEventListener('click', refsClosePanel);
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); refsClosePanel(); } });
}

// ---- "Go to reference" in the citation popup ------------------------------------

/** Scrolls to the reference of `key` in the note on screen and flashes it. */
export function GoToReference(key) {
  const k = String(key || '').trim().toLowerCase();
  const li = document.querySelector(`#note-references .tix-ref[data-ref-key="${refsSelectorKey(k)}"]`);
  if (!li) return false;
  li.scrollIntoView({ behavior: 'smooth', block: 'center' });
  li.classList.add('is-flash');
  setTimeout(() => li.classList.remove('is-flash'), 1600);
  return true;
}

RegisterCitePreviewExtension({
  html(entry) {
    if (!entry || typeof document === 'undefined') return '';
    const k = String(entry.key || '').toLowerCase();
    if (!document.querySelector(`#note-references .tix-ref[data-ref-key="${refsSelectorKey(k)}"]`)) return '';
    return `<div class="mt-2"><button type="button" data-ref-goto="${escapeHtml(k)}" class="pp-cv">${Icon('arrow-down', { size: 13 })}<span>Go to reference</span></button></div>`;
  },
  onClick(e) {
    const b = e.target.closest('[data-ref-goto]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    hideCitePreview();
    GoToReference(b.getAttribute('data-ref-goto'));
  }
});

// Live update while typing: blocks write their text into the note as you type; redraw the list
// (and the active numbers) shortly after, only when something changed.
let refsTypingTimer = null;
if (typeof document !== 'undefined' && !window.__TIX_REFS_LIVE__) {
  window.__TIX_REFS_LIVE__ = true;
  document.addEventListener('input', (e) => {
    const c = document.querySelector('[data-refs-container]');
    if (!c || !c.__refsNote || (e.target && e.target.closest && e.target.closest('.tix-refs, .tix-refs-panel'))) return;
    clearTimeout(refsTypingTimer);
    refsTypingTimer = setTimeout(() => {
      if (!document.body.contains(c)) return;
      RefreshNoteReferences(c);
      const o = c.__refsOpts || {};
      if (typeof o.onTypingRefresh === 'function') o.onTypingRefresh();
    }, 500);
  }, true);
}

