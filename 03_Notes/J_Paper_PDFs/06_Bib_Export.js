/**
 * 03_Notes/J_Paper_PDFs/06_Bib_Export.js
 * BibTeX export: the whole library, or only the entries a note cites.
 * Each entry is copied verbatim from the text it was pasted with (entry.raw may hold several
 * entries — the one with this key is cut out, braces like {C}osserat kept); entries without
 * raw text are rebuilt from their fields. Optionally adds
 *   file = {https://drive.google.com/file/d/<driveId>/view}
 * for entries with a linked Drive PDF (an existing file field is replaced).
 */

import { NotesState } from '../00_State.js';
import { CollectCitedKeys } from '../F_Share/01_Share_Payload.js';
import { DrivePdfViewUrl } from './04_Drive_PDF_Link.js';

// Text of `@type{key, … }` inside raw (brace-matched), or ''.
function cutEntryText(raw, key) {
  const text = String(raw || '');
  const re = new RegExp(`@\\s*\\w+\\s*\\{\\s*${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*,`, 'i');
  const m = re.exec(text);
  if (!m) return '';
  let depth = 0;
  for (let i = m.index + m[0].indexOf('{'); i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') { depth--; if (depth === 0) return text.slice(m.index, i + 1); }
  }
  return '';
}

function rebuildEntryText(entry) {
  const fields = ['author', 'title', 'journal', 'year', 'volume', 'pages', 'doi', 'url', 'abstract'];
  const lines = fields.filter(f => String(entry[f] || '').trim()).map(f => `  ${f} = {${String(entry[f]).trim()}}`);
  return `@${entry.type || 'misc'}{${entry.key},\n${lines.join(',\n')}\n}`;
}

// Removes a top-level `file = {…}` / `file = "…"` field from an entry's text.
function dropFileField(text) {
  const m = /,\s*file\s*=\s*/i.exec(text);
  if (!m) return text;
  let i = m.index + m[0].length;
  if (text[i] === '{') {
    let depth = 0;
    for (; i < text.length; i++) { if (text[i] === '{') depth++; else if (text[i] === '}') { depth--; if (depth === 0) { i++; break; } } }
  } else if (text[i] === '"') {
    i = text.indexOf('"', i + 1) + 1;
  } else {
    while (i < text.length && !/[,}\n]/.test(text[i])) i++;
  }
  return text.slice(0, m.index) + text.slice(i);
}

/** One entry as BibTeX text. opts.withFile adds the Drive link as `file`. */
export function EntryToBibtex(entry, { withFile = false } = {}) {
  let text = cutEntryText(entry.raw, entry.key) || rebuildEntryText(entry);
  if (withFile && entry.pdf && entry.pdf.driveId) {
    text = dropFileField(text);
    const close = text.lastIndexOf('}');
    const body = text.slice(0, close).replace(/[\s,]+$/, '');
    text = `${body},\n  file = {${DrivePdfViewUrl(entry.pdf.driveId)}}\n}`;
  }
  return text;
}

export function LibraryToBibtex(entries, opts = {}) {
  return (entries || []).map(e => EntryToBibtex(e, opts)).join('\n\n') + '\n';
}

/** Library entries cited by a note (\cite / \citet / \citep keys), in library order. */
export function CitedEntriesOfNote(note) {
  if (!note) return [];
  const keys = CollectCitedKeys(note);
  return (NotesState.bibliography || []).filter(e => keys.has(String(e.key || '').trim().toLowerCase()));
}

/** The note shown in the editor / reading view right now (from the address), or null. */
export function CurrentRouteNote() {
  const m = /[?&]id=([^&]+)/.exec((typeof location !== 'undefined' && location.hash) || '');
  const id = m ? decodeURIComponent(m[1]) : '';
  return id ? (NotesState.notes || []).find(n => n.id === id) || null : null;
}

/** Downloads text as a .bib file. */
export function DownloadBibtex(text, fileName) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/x-bibtex;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
