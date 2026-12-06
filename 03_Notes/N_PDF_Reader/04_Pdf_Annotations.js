/**
 * 03_Notes/N_PDF_Reader/04_Pdf_Annotations.js
 * Links into papers and highlights — the data, saved with the notes (Diary.json), never in the PDF.
 *   vaultMeta.pdfAnnotations = [{ id, key, kind: 'text' | 'area', page, rects: [{ p, x, y, w, h }],
 *                                 text, color: null | 'yellow' | 'green' | 'blue' | 'red', created }]
 *     key   = the BibTeX key of the paper (so renaming / moving the PDF never breaks a link)
 *     rects = boxes in page fractions (0–1, top-left origin), p = page number of each box
 *     color = a lasting highlight in the PDF view (null: only lit up when the link is opened)
 *   vaultMeta.pdfLinkSettings = { style: 'quote-cite' | 'cite' | 'quote', openIn: 'window' | 'beside' }
 * A text link in a note is \href{pdf:<key>#<id>}{display}; a snipped image is an image block with
 * block.pdfLink = { id }. Every change counts as an unsaved change (00_State.js library fingerprints).
 */

import { NotesState, SaveNotesState } from '../00_State.js';
import { FindLibraryEntryByKey, bibDisplayText } from '../03_Library.js';

export const PDF_HIGHLIGHT_COLORS = {
  yellow: { label: 'Yellow', fill: 'rgba(250, 204, 21, 0.38)', solid: '#eab308' },
  green: { label: 'Green', fill: 'rgba(74, 222, 128, 0.36)', solid: '#16a34a' },
  blue: { label: 'Blue', fill: 'rgba(96, 165, 250, 0.36)', solid: '#2563eb' },
  red: { label: 'Red', fill: 'rgba(248, 113, 113, 0.36)', solid: '#dc2626' }
};
export const PDF_LINK_STYLES = {
  'quote-cite': '"Quote" — Smith 2021, p. 5',
  cite: 'Smith 2021, p. 5',
  quote: '"Quote" (the quote is the link)'
};
export const PDF_LINK_SCHEME = 'pdf:';
const PDF_QUOTE_MAX = 140;

function pdfMeta() {
  if (!NotesState.vaultMeta || typeof NotesState.vaultMeta !== 'object') NotesState.vaultMeta = {};
  return NotesState.vaultMeta;
}

/** All annotations (live array; edit through the functions below). */
export function GetPdfAnnotations() {
  const meta = pdfMeta();
  if (!Array.isArray(meta.pdfAnnotations)) meta.pdfAnnotations = [];
  return meta.pdfAnnotations;
}

export function GetPdfAnnotation(id) {
  return GetPdfAnnotations().find(a => a && a.id === id) || null;
}

/** Annotations of one paper (by BibTeX key, any letter case). */
export function PdfAnnotationsForKey(key) {
  const k = String(key || '').toLowerCase();
  return GetPdfAnnotations().filter(a => a && String(a.key || '').toLowerCase() === k);
}

function pdfCleanRects(rects) {
  const r4 = (n) => Math.round(Math.min(1, Math.max(0, Number(n) || 0)) * 10000) / 10000;
  return (Array.isArray(rects) ? rects : [])
    .filter(r => r && r.w > 0 && r.h > 0)
    .map(r => ({ p: Math.max(1, parseInt(r.p, 10) || 1), x: r4(r.x), y: r4(r.y), w: r4(r.w), h: r4(r.h) }));
}

/** Adds an annotation and returns it. fields: { key, kind, rects, text, color } */
export function AddPdfAnnotation({ key, kind = 'text', rects = [], text = '', color = null } = {}) {
  const clean = pdfCleanRects(rects);
  if (!key || !clean.length) return null;
  const ann = {
    id: 'pa_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    key: String(key),
    kind: kind === 'area' ? 'area' : 'text',
    page: Math.min(...clean.map(r => r.p)),
    rects: clean,
    text: String(text || '').replace(/\s+/g, ' ').trim().slice(0, 2000),
    color: PDF_HIGHLIGHT_COLORS[color] ? color : null,
    created: new Date().toISOString().slice(0, 10)
  };
  GetPdfAnnotations().push(ann);
  SaveNotesState();
  return ann;
}

/** Sets (or clears with null) the lasting highlight colour. */
export function SetPdfAnnotationColor(id, color) {
  const ann = GetPdfAnnotation(id);
  if (!ann) return null;
  ann.color = PDF_HIGHLIGHT_COLORS[color] ? color : null;
  SaveNotesState();
  return ann;
}

/** Removes an annotation (links to it then show "link target removed"). */
export function RemovePdfAnnotation(id) {
  const list = GetPdfAnnotations();
  const i = list.findIndex(a => a && a.id === id);
  if (i < 0) return false;
  list.splice(i, 1);
  SaveNotesState();
  return true;
}

export function GetPdfLinkSettings() {
  const s = pdfMeta().pdfLinkSettings || {};
  return {
    style: PDF_LINK_STYLES[s.style] ? s.style : 'quote-cite',
    openIn: s.openIn === 'beside' ? 'beside' : 'window'
  };
}

export function SetPdfLinkSettings(patch = {}) {
  const next = { ...GetPdfLinkSettings(), ...patch };
  pdfMeta().pdfLinkSettings = {
    style: PDF_LINK_STYLES[next.style] ? next.style : 'quote-cite',
    openIn: next.openIn === 'beside' ? 'beside' : 'window'
  };
  SaveNotesState();
  return pdfMeta().pdfLinkSettings;
}

/** "Smith 2021" for an entry (or the key when the entry is unknown). */
export function PdfEntryShortLabel(entryOrKey) {
  const entry = typeof entryOrKey === 'string' ? FindLibraryEntryByKey(entryOrKey) : entryOrKey;
  if (!entry) return String(entryOrKey || '?');
  const first = bibDisplayText(String(entry.author || '').split(/\s+and\s+/i)[0] || '');
  const surname = first.includes(',') ? first.split(',')[0].trim() : (first.trim().split(/\s+/).pop() || '');
  return `${surname || entry.key}${entry.year ? ` ${entry.year}` : ''}`;
}

/** "Smith 2021, p. 5" (pages 5–6 when the boxes span two pages). */
export function PdfAnnotationCitation(ann) {
  if (!ann) return '';
  const pages = Array.from(new Set((ann.rects || []).map(r => r.p))).sort((a, b) => a - b);
  const where = pages.length > 1 ? `pp. ${pages[0]}–${pages[pages.length - 1]}` : `p. ${pages[0] || ann.page}`;
  return `${PdfEntryShortLabel(ann.key)}, ${where}`;
}

// Text that is safe inside \href{…}{…} in a note: no braces, backslashes or $ (they start other syntax).
function pdfLinkSafe(text) {
  return String(text || '').replace(/[{}]/g, '').replace(/\\/g, '/').replace(/\$/g, 'S').replace(/\s+/g, ' ').trim();
}

function pdfShortQuote(text) {
  const t = pdfLinkSafe(text);
  if (t.length <= PDF_QUOTE_MAX) return t;
  const cut = t.slice(0, PDF_QUOTE_MAX);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), PDF_QUOTE_MAX - 20)).trim() + ' …';
}

/** The text to paste into a note for an annotation, in one of PDF_LINK_STYLES. */
export function PdfLinkMarkup(ann, style = GetPdfLinkSettings().style) {
  if (!ann) return '';
  const cite = pdfLinkSafe(PdfAnnotationCitation(ann));
  const quote = ann.text ? `“${pdfShortQuote(ann.text)}”` : '';
  let display;
  if (style === 'cite' || !quote) display = cite;
  else if (style === 'quote') display = quote;
  else display = `${quote} — ${cite}`;
  return `\\href{${PDF_LINK_SCHEME}${ann.key}#${ann.id}}{${display}}`;
}

/** { key, id } from a pdf: link address (pdf:smith2021#pa_xxx), or null. */
export function ParsePdfLinkUrl(url) {
  const m = /^pdf:([^#\s]+)(?:#(\S+))?$/i.exec(String(url || '').trim());
  return m ? { key: decodeURIComponent(m[1]), id: m[2] || '' } : null;
}
