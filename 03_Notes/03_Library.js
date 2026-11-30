/**
 * 03_Notes/03_Library.js
 * Overleaf-style BibTeX Library vault for the Notes workspace.
 *
 * - Entries live in NotesState.bibliography (persisted to the #NotesData vault + localStorage
 *   via SaveNotesState) and survive export/import/save like every other vault field.
 * - OpenLibraryModal() is a self-contained body-level dialog (Macros-modal pattern) usable from
 *   BOTH the card-view navbar button and the editor floating toolbar: search, add via pasted
 *   BibTeX with parse preview, edit raw, delete, and the citation-style selector.
 * - Programmatic path: ImportBibtexToLibrary(raw) parses + upserts entries without the modal
 *   (importers/tests). UpsertLibraryEntry is an alias of SaveLibraryEntry, and
 *   DeleteLibraryEntry accepts either an entry id or a citation key.
 */

import { NotesState, SaveNotesState } from './00_State.js';
import { escapeHtml } from './02_Utils.js';
import {
  parseBibtex,
  formatCitationLabel,
  getAuthorSurnames,
  libraryEntryFromParsed
} from './Writing_Engine/BibTeX_Parser.js';
import { Icon } from './04_Icons.js';

// ---------------------------------------------------------------------------
// State CRUD
// ---------------------------------------------------------------------------

export function GetLibraryEntries() {
  return Array.isArray(NotesState.bibliography) ? NotesState.bibliography : [];
}

export function GetCitationStyle() {
  return NotesState.citationStyle || 'numeric';
}

export function SetCitationStyle(style) {
  const allowed = ['numeric', 'authoryear', 'authortitle'];
  NotesState.citationStyle = allowed.includes(style) ? style : 'numeric';
  SaveNotesState();
  return NotesState.citationStyle;
}

export function FindLibraryEntryByKey(key) {
  const k = String(key || '').trim().toLowerCase();
  if (!k) return null;
  return GetLibraryEntries().find(e => String(e.key || '').toLowerCase() === k) || null;
}

/**
 * Inserts or updates a library entry. Rejects keys already used by another entry.
 * @returns {{ ok: boolean, error?: string, entry?: Object }}
 */
export function SaveLibraryEntry(entry) {
  if (!entry || !entry.key || !String(entry.key).trim()) {
    return { ok: false, error: 'Citation key is required.' };
  }
  const key = String(entry.key).trim();
  if (!Array.isArray(NotesState.bibliography)) NotesState.bibliography = [];

  const duplicate = NotesState.bibliography.find(e =>
    String(e.key || '').toLowerCase() === key.toLowerCase() && e.id !== entry.id
  );
  if (duplicate) {
    return { ok: false, error: `Citation key "${key}" is already used by "${duplicate.title || duplicate.key}".` };
  }

  entry.key = key;
  const idx = NotesState.bibliography.findIndex(e => e.id === entry.id);
  if (idx >= 0) {
    NotesState.bibliography[idx] = entry;
  } else {
    NotesState.bibliography.unshift(entry);
  }
  SaveNotesState();
  return { ok: true, entry };
}

/**
 * Alias of SaveLibraryEntry for call sites that prefer upsert semantics.
 * @returns {{ ok: boolean, error?: string, entry?: Object }}
 */
export function UpsertLibraryEntry(entry) {
  return SaveLibraryEntry(entry);
}

/**
 * Removes a library entry matched by id OR citation key (case-insensitive).
 * @returns {boolean} true when an entry was removed
 */
export function DeleteLibraryEntry(idOrKey) {
  if (!Array.isArray(NotesState.bibliography)) return false;
  const target = String(idOrKey || '').trim().toLowerCase();
  if (!target) return false;
  const before = NotesState.bibliography.length;
  NotesState.bibliography = NotesState.bibliography.filter(e =>
    String(e.id || '').toLowerCase() !== target &&
    String(e.key || '').trim().toLowerCase() !== target
  );
  if (NotesState.bibliography.length !== before) {
    SaveNotesState();
    return true;
  }
  return false;
}

/**
 * Parses raw BibTeX text and upserts every parsed entry into the library —
 * the programmatic equivalent of the modal's "Parse & Preview" + "Add" flow.
 * @param {string} rawBibtex
 * @returns {{ added: number, skipped: number, entries: Object[], errors: string[] }}
 */
export function ImportBibtexToLibrary(rawBibtex) {
  const result = { added: 0, skipped: 0, entries: [], errors: [] };
  parseBibtex(rawBibtex).forEach((parsed, i) => {
    const res = SaveLibraryEntry(libraryEntryFromParsed(parsed, rawBibtex, i));
    if (res.ok) {
      result.added++;
      result.entries.push(res.entry);
    } else {
      result.skipped++;
      result.errors.push(res.error || `Entry "${parsed.key}" was skipped.`);
    }
  });
  return result;
}

// ---------------------------------------------------------------------------
// Extensions (e.g. J_Paper_PDFs/): extra bar, per-entry buttons / badges — registered by the
// feature module itself, so the library does not import it.
//   { barHTML(ctx), entryStatusHTML(entry), entryPrimaryHTML(entry), entryMenuItems(entry, ctx),
//     wire(ctx), onOpen(ctx) }   — entryMenuItems → [{ label, icon, danger, run } | 'sep'] (⋯ menu)
//   ctx = { backdrop, listEl, refresh(), commit() }
// ---------------------------------------------------------------------------

if (typeof document !== 'undefined' && !document.getElementById('library-modal-styles')) {
  const style = document.createElement('style');
  style.id = 'library-modal-styles';
  style.textContent = `
    .lib-style-select option { background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); }
    .lib-entry { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; margin: 0 2px 6px; border-radius: 12px;
      border: 1px solid var(--border, #2a2e40); background: var(--surface, #181b27); transition: border-color .15s, background .15s; }
    .lib-entry:hover { border-color: var(--accent, #8b6dff); }
    .lib-entry-top { display: flex; align-items: center; gap: 6px; min-width: 0; flex-wrap: wrap; }
    .lib-entry-key { font: 700 12px ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--accent, #8b6dff); }
    .lib-entry-type { font-size: 10px; padding: 1px 6px; border-radius: 6px; border: 1px solid; text-transform: uppercase; letter-spacing: .03em; }
    .lib-entry-actions { margin-left: auto; display: flex; align-items: center; gap: 4px; }
    .lib-entry-title { font-size: 13.5px; line-height: 1.35; color: var(--text, #e8eaf2); }
    .lib-entry-meta { font-size: 11.5px; line-height: 1.4; color: var(--text-secondary, #a0a4b8); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .lib-more { width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text-secondary, #a0a4b8);
      display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
    .lib-more:hover { color: var(--accent, #8b6dff); border-color: var(--accent, #8b6dff); }
    .lib-menu { position: fixed; z-index: 300; min-width: 190px; padding: 5px; border-radius: 11px; border: 1px solid var(--border, #2a2e40);
      background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); box-shadow: 0 16px 40px rgba(0,0,0,.45); font-size: 12.5px; }
    .lib-menu button { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; padding: 7px 9px; border: 0; border-radius: 7px;
      background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .lib-menu button:hover { background: var(--accent-soft, rgba(139,109,255,.12)); color: var(--accent, #8b6dff); }
    .lib-menu button.is-danger { color: #ef4444; }
    .lib-menu button.is-danger:hover { background: rgba(239,68,68,.1); color: #ef4444; }
    .lib-menu .lib-menu-sep { height: 1px; margin: 4px 6px; background: var(--border, #2a2e40); }
  `;
  document.head.appendChild(style);
}

/** BibTeX text for display: --- → —, -- → –, braces and ~ removed. */
const BIB_ACCENTS = { '`': '\u0300', "'": '\u0301', '^': '\u0302', '~': '\u0303', '"': '\u0308', '=': '\u0304', '.': '\u0307', 'u': '\u0306', 'v': '\u030C', 'H': '\u030B', 'c': '\u0327', 'k': '\u0328' };
const BIB_LETTERS = { '\\ss': 'ß', '\\ae': 'æ', '\\AE': 'Æ', '\\oe': 'œ', '\\OE': 'Œ', '\\o': 'ø', '\\O': 'Ø', '\\aa': 'å', '\\AA': 'Å', '\\l': 'ł', '\\L': 'Ł', '\\i': 'ı', '\\j': 'ȷ', '\\&': '&', '\\%': '%', '\\_': '_' };

/** BibTeX field text for display: dashes, braces, ~ and common accents ({\"o} → ö, Beno{\^\i}t → Benoît). */
export function bibDisplayText(text) {
  let s = String(text || '');
  // accent commands: \'e  \'{e}  {\'e}  \^\i  \v{s}
  s = s.replace(/\\([`'^~"=.uvHck])\s*\{?\s*(\\[ij]|[A-Za-z])\s*\}?/g, (m, acc, ch) => {
    const base = ch === '\\i' ? 'i' : ch === '\\j' ? 'j' : ch;
    return (base + BIB_ACCENTS[acc]).normalize('NFC');
  });
  s = s.replace(/\\(ss|ae|AE|oe|OE|aa|AA|o|O|l|L|i|j)(?![A-Za-z])\s*|\\[&%_]/g, m => BIB_LETTERS[m.trim()] || m);
  return s.replace(/---/g, '—').replace(/--/g, '–').replace(/[{}]/g, '').replace(/~/g, ' ').replace(/\s+/g, ' ').trim();
}

function closeLibraryMenu() {
  document.querySelectorAll('.lib-menu').forEach(m => m.remove());
  document.removeEventListener('mousedown', onLibraryMenuOutside, true);
}
function onLibraryMenuOutside(e) { if (!e.target.closest('.lib-menu') && !e.target.closest('.lib-more')) closeLibraryMenu(); }

/** Small pop-up menu: items = [{ label, icon, danger, run } | 'sep']. */
export function OpenLibraryMenu(anchor, items) {
  closeLibraryMenu();
  const menu = document.createElement('div');
  menu.className = 'lib-menu';
  menu.setAttribute('role', 'menu');
  items.forEach((it) => {
    if (it === 'sep') { const d = document.createElement('div'); d.className = 'lib-menu-sep'; menu.appendChild(d); return; }
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'menuitem');
    if (it.danger) b.classList.add('is-danger');
    b.innerHTML = `${it.icon ? Icon(it.icon, { size: 14 }) : ''}<span>${escapeHtml(it.label)}</span>`;
    b.addEventListener('click', (e) => { e.stopPropagation(); closeLibraryMenu(); it.run(); });
    menu.appendChild(b);
  });
  document.body.appendChild(menu);
  const r = anchor.getBoundingClientRect();
  const top = r.bottom + 4 + menu.offsetHeight > window.innerHeight - 8 ? r.top - menu.offsetHeight - 4 : r.bottom + 4;
  menu.style.top = `${Math.max(8, Math.round(top))}px`;
  menu.style.left = `${Math.round(Math.max(8, Math.min(window.innerWidth - menu.offsetWidth - 8, r.right - menu.offsetWidth)))}px`;
  setTimeout(() => document.addEventListener('mousedown', onLibraryMenuOutside, true), 0);
}

const libraryExtensions = [];
export function RegisterLibraryExtension(ext) {
  if (ext && !libraryExtensions.includes(ext)) libraryExtensions.push(ext);
}
const extHtml = (fn, ...args) => libraryExtensions.map(x => { try { return typeof x[fn] === 'function' ? (x[fn](...args) || '') : ''; } catch (e) { console.warn(e); return ''; } }).join('');

// ---------------------------------------------------------------------------
// Modal
// ---------------------------------------------------------------------------

const TYPE_BADGE = {
  article: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  book: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  inproceedings: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  phdthesis: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  mastersthesis: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  techreport: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  misc: 'bg-gray-500/15 text-gray-400 border-gray-500/30'
};

let _modalOnUpdate = null;
let _editingEntryId = null;
let _pendingEntries = [];

export function OpenLibraryModal({ onUpdate = null } = {}) {
  _modalOnUpdate = onUpdate;
  _editingEntryId = null;
  _pendingEntries = [];

  // Remove any stale instance (same pattern as the Macros modal)
  const existing = document.getElementById('notes-library-modal-backdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'notes-library-modal-backdrop';
  backdrop.className = 'fixed inset-0 z-[200] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn';
  backdrop.innerHTML = `
    <div class="bg-[var(--card,#1c1f2e)] border border-[var(--border,#2a2e40)] rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col overflow-hidden max-h-[92vh]">
      <!-- Top Bar -->
      <div class="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface,#181b27)]">
        <div class="flex items-center gap-2 flex-shrink-0">
          <span class="text-purple-400 leading-none">${Icon('book', { size: 18 })}</span>
          <span class="text-sm font-bold text-[var(--text)] tracking-wide">Library</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30" id="library-count-badge">0</span>
        </div>
        <div class="flex items-center gap-2 flex-1 justify-end min-w-0">
          <div class="relative w-full max-w-[260px] hidden sm:block">
            <input type="text" id="library-search-input" placeholder="Search key, title, author..."
              class="w-full h-8 pl-7 pr-2 text-xs rounded-lg bg-[var(--card,#1c1f2e)] border border-[var(--border)] text-[var(--text)] placeholder-[var(--text-secondary)] outline-none focus:border-purple-500/60" />
            <svg class="absolute left-2 top-1.5 w-4 h-4 text-[var(--text-secondary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <select id="library-style-select" title="Citation reference style"
            class="lib-style-select h-8 pl-2 pr-1 text-xs rounded-lg bg-[var(--card,#1c1f2e)] border border-[var(--border)] text-[var(--text)] outline-none cursor-pointer focus:border-purple-500/60">
            <option value="numeric">Style: Numeric [1]</option>
            <option value="authoryear">Style: Author–year</option>
            <option value="authortitle">Style: Author–title</option>
          </select>
          <button type="button" id="library-add-toggle-btn"
            class="h-8 px-3 text-xs font-semibold rounded-full flex items-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white transition-all cursor-pointer flex-shrink-0">
            <span class="font-bold leading-none">+</span><span>Add BibTeX</span>
          </button>
          <button type="button" id="library-close-btn" title="Close Library"
            class="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer flex-shrink-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      <!-- Extension bar (paper folders, find PDFs, export …) -->
      <div id="library-ext-bar"></div>

      <!-- Add / Edit Paste Panel (hidden by default) -->
      <div id="library-paste-panel" class="hidden border-b border-[var(--border)] bg-[var(--surface,#181b27)] px-4 py-3">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-[var(--text)]" id="library-paste-title">Paste BibTeX</span>
          <div class="flex items-center gap-2">
            <button type="button" id="library-parse-btn"
              class="h-7 px-3 text-xs font-semibold rounded-md bg-purple-600 hover:bg-purple-500 text-white transition-all cursor-pointer">Parse &amp; Preview</button>
            <button type="button" id="library-cancel-paste-btn"
              class="h-7 px-3 text-xs font-semibold rounded-md border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] transition-all cursor-pointer">Cancel</button>
          </div>
        </div>
        <textarea id="library-paste-textarea" spellcheck="false"
          placeholder="@article{key,&#10;  author = {Last, First and Last2, First2},&#10;  title = {Paper Title},&#10;  journal = {Journal Name},&#10;  year = {2024}&#10;}"
          class="w-full h-36 p-2.5 text-xs font-mono rounded-lg bg-[var(--surface,#181b27)] border border-[var(--border)] text-[var(--text)] outline-none focus:border-purple-500/60 resize-y"></textarea>
        <div id="library-parse-preview" class="hidden mt-2"></div>
      </div>

      <!-- Entry List -->
      <div id="library-entries-list" class="flex-1 overflow-y-auto px-2 py-2 min-h-0"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const listEl = backdrop.querySelector('#library-entries-list');
  const searchInput = backdrop.querySelector('#library-search-input');
  const styleSelect = backdrop.querySelector('#library-style-select');
  const pastePanel = backdrop.querySelector('#library-paste-panel');
  const pasteTextarea = backdrop.querySelector('#library-paste-textarea');
  const pasteTitle = backdrop.querySelector('#library-paste-title');
  const parsePreview = backdrop.querySelector('#library-parse-preview');
  const countBadge = backdrop.querySelector('#library-count-badge');

  styleSelect.value = GetCitationStyle();

  const commitAndRefresh = () => {
    SaveNotesState();
    renderList();
    if (typeof _modalOnUpdate === 'function') _modalOnUpdate();
  };

  const closePastePanel = () => {
    pastePanel.classList.add('hidden');
    parsePreview.classList.add('hidden');
    pastePreviewEntries([]);
    _pendingEntries = [];
    _editingEntryId = null;
    pasteTextarea.value = '';
  };

  const openPastePanel = (entry = null) => {
    _editingEntryId = entry ? entry.id : null;
    pasteTitle.textContent = entry ? `Edit "${entry.key}"` : 'Paste BibTeX';
    pasteTextarea.value = entry ? (entry.raw || '') : '';
    parsePreview.classList.add('hidden');
    pastePreviewEntries([]);
    pastePanel.classList.remove('hidden');
    setTimeout(() => pasteTextarea.focus(), 30);
  };

  const pastePreviewEntries = (parsed) => {
    _pendingEntries = parsed;
    parsePreview.innerHTML = '';
    if (!parsed.length) return;
    const rows = parsed.map(p => {
      const dup = FindLibraryEntryByKey(p.key);
      const dupNote = dup ? `<span class="text-amber-400">${Icon('alert-triangle', { size: 12 })} key exists</span>` : '';
      return `<li class="flex items-center gap-2 py-0.5">
        <code class="text-[11px] text-purple-400">${escapeHtml(p.key)}</code>
        <span class="text-[11px] text-[var(--text-secondary)] truncate">${escapeHtml((p.fields.title || p.key).slice(0, 60))}</span>
        ${dupNote}
      </li>`;
    }).join('');
    parsePreview.innerHTML = `
      <div class="rounded-lg border border-[var(--border)] bg-[var(--surface,#181b27)] p-2">
        <div class="text-[11px] text-[var(--text-secondary)] mb-1">Parsed <b class="text-[var(--text)]">${parsed.length}</b> entr${parsed.length === 1 ? 'y' : 'ies'}:</div>
        <ul class="max-h-24 overflow-y-auto">${rows}</ul>
        <button type="button" id="library-confirm-add-btn"
          class="mt-2 h-7 px-3 text-xs font-semibold rounded-md bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer">Add ${parsed.length} to Library</button>
      </div>`;
    parsePreview.classList.remove('hidden');
    parsePreview.querySelector('#library-confirm-add-btn').addEventListener('click', () => {
      let added = 0;
      let skipped = 0;
      for (const p of parsed) {
        const res = SaveLibraryEntry(libraryEntryFromParsed(p, p.__raw, added));
        if (res.ok) added++; else skipped++;
      }
      closePastePanel();
      commitAndRefresh();
      if (skipped > 0) alert(`Added ${added} entr${added === 1 ? 'y' : 'ies'}; skipped ${skipped} (duplicate citation key${skipped === 1 ? '' : 's'}).`);
    });
  };

  const entryRow = (entry) => {
    const badge = TYPE_BADGE[entry.type] || TYPE_BADGE.misc;
    const surnames = getAuthorSurnames(entry);
    const authors = surnames.length
      ? surnames.map(sn => sn.charAt(0).toUpperCase() + sn.slice(1)).join(', ')
      : '';
    const meta = [authors, entry.year, bibDisplayText(entry.journal)].filter(Boolean).join(' · ');
    const preview = formatCitationLabel(entry, GetCitationStyle(), null);
    return `
      <div class="library-entry-row lib-entry" data-entry-id="${escapeHtml(entry.id)}">
        <div class="lib-entry-top">
          <code class="lib-entry-key" title="Cites as [${escapeHtml(preview)}] with the current style">${escapeHtml(entry.key)}</code>
          <span class="lib-entry-type ${badge}">${escapeHtml(entry.type)}</span>
          ${extHtml('entryStatusHTML', entry)}
          <span class="lib-entry-actions">
            ${extHtml('entryPrimaryHTML', entry)}
            <button type="button" class="lib-more library-more-btn" title="More actions" aria-label="More actions for ${escapeHtml(entry.key)}">${Icon('more', { size: 16 })}</button>
          </span>
        </div>
        <div class="lib-entry-title">${escapeHtml(bibDisplayText(entry.title) || '(no title)')}</div>
        ${meta ? `<div class="lib-entry-meta">${escapeHtml(meta)}</div>` : ''}
      </div>`;
  };

  const libCopyText = (text) => {
    try { navigator.clipboard.writeText(text); } catch (_) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (__) {} ta.remove();
    }
  };

  const libEntryMenuItems = (entry) => {
    const extItems = [];
    libraryExtensions.forEach(x => { try { if (typeof x.entryMenuItems === 'function') extItems.push(...(x.entryMenuItems(entry, extCtx) || [])); } catch (e) { console.warn(e); } });
    return [
      ...extItems,
      ...(extItems.length ? ['sep'] : []),
      { label: 'Copy cite', icon: 'copy', run: () => libCopyText(`$\\cite{${entry.key}}$`) },
      { label: 'Edit BibTeX', icon: 'pencil', run: () => openPastePanel(entry) },
      { label: 'Delete', icon: 'trash', danger: true, run: () => {
        if (!confirm(`Delete "${entry.key}" from the library?\n\nExisting \\cite{${entry.key}} references in notes will render as unresolved.`)) return;
        DeleteLibraryEntry(entry.id);
        commitAndRefresh();
      } }
    ];
  };

  const renderList = () => {
    const query = (searchInput.value || '').trim().toLowerCase();
    const entries = GetLibraryEntries();
    countBadge.textContent = String(entries.length);

    const filtered = query
      ? entries.filter(e =>
        String(e.key || '').toLowerCase().includes(query) ||
        String(e.title || '').toLowerCase().includes(query) ||
        String(e.author || '').toLowerCase().includes(query))
      : entries;

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="flex flex-col items-center justify-center py-14 text-center select-none">
          <span class="mb-3 opacity-40">${Icon('book', { size: 34, stroke: 1.5 })}</span>
          <div class="text-sm text-[var(--text-secondary)]">${entries.length === 0
            ? 'The library is empty. Click <b class="text-[var(--text)]">+ Add BibTeX</b> to paste your first entry.'
            : 'No entries match your search.'}</div>
        </div>`;
      return;
    }

    listEl.innerHTML = filtered.map(entryRow).join('');

    listEl.querySelectorAll('.library-entry-row').forEach(row => {
      const id = row.getAttribute('data-entry-id');
      const entry = entries.find(e => e.id === id);
      if (!entry) return;
      row.querySelector('.library-more-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        if (document.querySelector('.lib-menu')) { closeLibraryMenu(); return; }
        OpenLibraryMenu(e.currentTarget, libEntryMenuItems(entry));
      });
    });
    libraryExtensions.forEach(x => { try { if (typeof x.wire === 'function') x.wire(extCtx); } catch (e) { console.warn(e); } });
  };

  const extCtx = {
    backdrop,
    listEl,
    refresh: () => { renderList(); if (typeof _modalOnUpdate === 'function') _modalOnUpdate(); },
    commit: () => commitAndRefresh()
  };
  const extBar = backdrop.querySelector('#library-ext-bar');
  extBar.innerHTML = extHtml('barHTML', extCtx);

  // --- Events ---
  backdrop.querySelector('#library-close-btn').addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  searchInput.addEventListener('input', renderList);

  styleSelect.addEventListener('change', () => {
    SetCitationStyle(styleSelect.value);
    renderList();
    if (typeof _modalOnUpdate === 'function') _modalOnUpdate();
  });

  backdrop.querySelector('#library-add-toggle-btn').addEventListener('click', () => {
    if (pastePanel.classList.contains('hidden')) openPastePanel();
    else closePastePanel();
  });
  backdrop.querySelector('#library-cancel-paste-btn').addEventListener('click', closePastePanel);

  const runParse = () => {
    const raw = pasteTextarea.value;
    if (!raw.trim()) {
      alert('Paste some BibTeX first.');
      return;
    }
    const parsed = parseBibtex(raw).map(p => ({ ...p, __raw: raw.trim() }));
    if (!parsed.length) {
      alert('No valid BibTeX entries found. Entries look like @article{key, ...}.');
      return;
    }
    pastePreviewEntries(parsed);
  };
  backdrop.querySelector('#library-parse-btn').addEventListener('click', runParse);
  pasteTextarea.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runParse();
    }
    e.stopPropagation();
  });

  function onModalKeydown(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeModal();
    }
  }
  document.addEventListener('keydown', onModalKeydown);

  function closeModal() {
    closeLibraryMenu();
    document.removeEventListener('keydown', onModalKeydown);
    backdrop.classList.add('opacity-0');
    setTimeout(() => backdrop.remove(), 150);
  }

  renderList();
  libraryExtensions.forEach(x => { try { if (typeof x.onOpen === 'function') x.onOpen(extCtx); } catch (e) { console.warn(e); } });
}
