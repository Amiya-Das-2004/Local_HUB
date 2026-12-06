/**
 * 03_Notes/G_Automation/03_TeXidian_API.js
 * window.TeXidianAPI — a small, stable automation API for scripts and assistants
 * (e.g. the `texidian-notes` Claude skill driving the page through Claude in Chrome).
 * Everything goes through the app's own code paths: block templates (Block_Engine.js),
 * the asset store for images, SaveNotesState (unsaved count, recovery) and a normal re-render.
 *
 * Stable globals that automation also relies on (do not rename): window.NotesState,
 * window.SaveNotesState, window.initNotesApp, window.GetNotesUnsavedChangesCount.
 * Reference for skill authors: 03_Notes/G_Automation/TeXidian_API.md
 */

import { NotesState } from '../00_State.js';
import { BLOCK_DEFINITIONS, createNewBlock, createBlockWithMembers } from '../Writing_Engine/Block_Engine.js';
import { GetImageInboxState, ListImageInbox, ReadImageInboxFile } from './01_Image_Inbox.js';
import { ResolveApiNote, InsertApiBlocks, AddImageBlock, RerenderNotesApp } from './02_Image_Insert.js';
import { GetDriveFileInfo } from '../H_Google_Drive/03_Drive_Files.js';
import { SetEntryDrivePdf, UnlinkEntryPdf, HasDriveSearchPermission, FindDrivePdfCandidates } from '../J_Paper_PDFs/04_Drive_PDF_Link.js';
import { FindLocalPdfCandidates } from '../J_Paper_PDFs/03_Local_PDF_Folder.js';
import { GetLocalPaperFolderState } from '../J_Paper_PDFs/02_Paper_Folders.js';
import { OpenEntryPaper } from '../J_Paper_PDFs/05_PDF_Open.js';
import { OpenPdfViewer } from '../J_Paper_PDFs/08_PDF_Viewer.js';
import { GetPdfAnnotations, PdfAnnotationsForKey, GetPdfAnnotation, PdfLinkMarkup } from '../N_PDF_Reader/04_Pdf_Annotations.js';
import { OpenPdfLink } from '../N_PDF_Reader/07_Pdf_Links.js';
import { GetNoteReferences } from '../K_References/03_References_Section.js';
import { GetCalloutTypes, SetCalloutTypeStyle, AddCustomCalloutType, RemoveCustomCalloutType } from '../L_Callouts/01_Callout_Types.js';
import { GetCalloutNumbering, SetCalloutNumbering } from '../L_Callouts/02_Callout_Numbering.js';
import { GetGlobalReferenceSettings, SetGlobalReferenceSettings, GetNoteReferenceSettings, SetNoteReferenceOverrides, SetReferenceEdit, ResetReferenceEdit } from '../K_References/02_Reference_Settings.js';

export const TEXIDIAN_API_VERSION = 5;

// ---- BibTeX entries ↔ PDFs (J_Paper_PDFs/) ------------------------------------
function bibEntryByKey(key) {
  const k = String(key || '').trim().toLowerCase();
  const e = (NotesState.bibliography || []).find(x => String(x.key || '').toLowerCase() === k);
  if (!e) throw new Error(`No library entry with key "${key}".`);
  return e;
}

async function linkApiPdf(key, driveFileId) {
  const entry = bibEntryByKey(key);
  const info = await GetDriveFileInfo(driveFileId, { interactive: false });
  if (info.trashed) throw new Error(`${info.name} is in the Google Drive trash.`);
  return SetEntryDrivePdf(entry, { id: info.id, name: info.name, parentId: info.parentId });
}

async function findApiPdfCandidates(key) {
  const entry = bibEntryByKey(key);
  const out = [];
  const notes = [];
  const local = await GetLocalPaperFolderState().catch(() => ({ connected: false }));
  if (local.connected && local.permission === 'granted') {
    (await FindLocalPdfCandidates(entry)).forEach(c => out.push({ source: 'local', name: c.name, path: c.path, score: c.score }));
  } else notes.push(local.connected ? 'local folder needs one click (Paper folders → Allow)' : 'no local PDF folder');
  if (HasDriveSearchPermission()) {
    (await FindDrivePdfCandidates(entry)).forEach(c => out.push({ source: 'drive', driveId: c.id, name: c.name, folderLabel: c.folderLabel, score: c.score }));
  } else notes.push('Drive not searched: press "Find PDFs → Search Google Drive too" once in the library');
  return { candidates: out.sort((a, b) => b.score - a.score), notes };
}

/** { id, title, folder, blocks } summaries of every note (cheap to read). */
function listApiNotes() {
  return (NotesState.notes || []).map(n => ({ id: n.id, title: n.title, folder: n.folder, blocks: (n.blocks || []).length }));
}

/** Image from the system clipboard (the user copied an image; the browser may ask once). */
async function readClipboardImage() {
  if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') throw new Error('This browser cannot read images from the clipboard.');
  const items = await navigator.clipboard.read();
  for (const item of items) {
    const type = item.types.find(t => t.startsWith('image/'));
    if (type) return item.getType(type);
  }
  throw new Error('The clipboard holds no image. Copy an image first.');
}

export const TeXidianAPI = Object.freeze({
  version: TEXIDIAN_API_VERSION,

  // ---- notes
  listNotes: listApiNotes,
  getNote: (noteRef) => ResolveApiNote(noteRef),

  // ---- blocks
  blockTypes: () => BLOCK_DEFINITIONS.map(d => d.type),
  /** One new block of `type` with defaults (+ options such as { content }, { tex }, { level: 2 }). */
  createNewBlock: (type, options = {}) => createNewBlock(type, options),
  /** [block, ...members] — use for 'columns' (container + its two starter text blocks). */
  createBlockWithMembers: (type, options = {}) => createBlockWithMembers(type, options),
  /** Inserts a block or [container, ...members]; at: index | 'start' | 'end' | { after|before: blockId }. */
  insertBlock: (noteRef, blockOrBlocks, at = 'end', { render = true } = {}) => InsertApiBlocks(noteRef, blockOrBlocks, { at, render }),
  /** Creates and inserts in one step: addBlock('My note', 'heading', { title: 'Intro', level: 2 }). */
  addBlock: (noteRef, type, options = {}, at = 'end') => InsertApiBlocks(noteRef, createBlockWithMembers(type, options), { at }),
  rerender: RerenderNotesApp,

  // ---- images (no image data passes through the caller)
  imageInboxStatus: GetImageInboxState,
  listInboxImages: ListImageInbox,
  /** addImageFromInbox('My note', 'plot.png', { caption, width, tag, at }) */
  addImageFromInbox: async (noteRef, fileName, opts = {}) => AddImageBlock(noteRef, await ReadImageInboxFile(fileName), opts),
  /** addImageFromClipboard('My note', { caption, width, tag, at }) */
  addImageFromClipboard: async (noteRef, opts = {}) => AddImageBlock(noteRef, await readClipboardImage(), opts),
  /** For small images or SVG already in the page: addImageFromDataUrl(note, 'data:image/png;base64,…', opts) */
  addImageFromDataUrl: (noteRef, dataUrl, opts = {}) => AddImageBlock(noteRef, dataUrl, opts),

  // ---- BibTeX library ↔ PDFs (version 2)
  /** [{ key, title, year, hasPdf }] — hasPdf: a Drive link or a remembered local file. */
  listBib: () => (NotesState.bibliography || []).map(e => ({ key: e.key, title: e.title || '', year: e.year || '', hasPdf: Boolean((e.pdf && e.pdf.driveId) || (e.localPdf && e.localPdf.path)) })),
  /** The Drive link { driveId, name, folderId, folderLabel, linkedAt } or null. */
  getBibPdf: (key) => bibEntryByKey(key).pdf || null,
  /** Links a Drive file (needs a signed-in tab); unsaved until Save. */
  linkPdf: (key, driveFileId) => linkApiPdf(key, driveFileId),
  /** Removes the Drive link (the file stays in Drive). */
  unlinkPdf: (key) => UnlinkEntryPdf(bibEntryByKey(key)),
  /** { candidates: [{ source: 'local'|'drive', name, path|driveId, folderLabel?, score 1–3 }], notes } */
  findPdfCandidates: (key) => findApiPdfCandidates(key),
  /**
   * Opens the paper. No view: new tab, Drive → local → DOI → URL (v2 behaviour). view 'beside' |
   * 'window' | 'tab' | 'download': the in-app PDF viewer (falls back to the DOI / link).
   */
  openBibPdf: (key, view) => (view ? OpenPdfViewer(bibEntryByKey(key), view) : OpenEntryPaper(bibEntryByKey(key))),

  // ---- links into papers / highlights (version 5, N_PDF_Reader/) -----------------
  /** [{ id, key, kind: 'text'|'area', page, rects, text, color }] — all, or one paper's (BibTeX key). */
  listPdfLinks: (key) => (key ? PdfAnnotationsForKey(key) : GetPdfAnnotations()).map(a => JSON.parse(JSON.stringify(a))),
  /** The text to put in a note for a link: \href{pdf:key#id}{…}. style 'quote-cite' | 'cite' | 'quote'. */
  pdfLinkMarkup: (id, style) => PdfLinkMarkup(GetPdfAnnotation(id), style),
  /** Opens the paper at a link: 'pdf:key#id', or an annotation id. view 'window' | 'beside' (default: the setting). */
  openPdfLink: (linkOrId, view) => OpenPdfLink(/^pdf:/i.test(String(linkOrId)) ? String(linkOrId) : { key: (GetPdfAnnotation(linkOrId) || {}).key || '', id: linkOrId }, { view }),

  // ---- automatic References (version 3) — all unsaved until Save; call rerender() to redraw
  /** [{ key, label, number, inLibrary, text, edited, doi, url }] in list order (only cited papers). */
  getReferences: (noteRef) => GetNoteReferences(ResolveApiNote(noteRef)),
  /** Effective settings { enabled, heading, sort, fontSize, spacing, showDoi, showUrl, showPdf }; no note = vault defaults. */
  getReferenceSettings: (noteRef) => (noteRef === undefined || noteRef === null ? GetGlobalReferenceSettings() : GetNoteReferenceSettings(ResolveApiNote(noteRef))),
  /** Patch the vault defaults, or (with a note) that note's overrides (null removes an override). */
  setReferenceSettings: (patch, noteRef) => (noteRef === undefined || noteRef === null ? SetGlobalReferenceSettings(patch) : SetNoteReferenceOverrides(ResolveApiNote(noteRef), patch)),
  /** Per-note text of one reference (*italic* markup); text null → back to the generated text. */
  editReference: (noteRef, key, text) => { const n = ResolveApiNote(noteRef); if (text === null || text === undefined) ResetReferenceEdit(n, key); else SetReferenceEdit(n, key, text); return GetNoteReferences(n).find(r => r.key.toLowerCase() === String(key).toLowerCase()) || null; },

  // ---- callouts (version 4) — vault-wide styles + per-note numbering; unsaved until Save, rerender() to redraw
  /** [{ name, icon, numbered, custom, light: { bg, accent }, dark: { bg, accent } }] — valid values for a callout's `env`. */
  calloutTypes: () => GetCalloutTypes().map(t => ({ name: t.name, icon: t.icon, numbered: t.numbered, custom: t.custom, light: { ...t.light }, dark: { ...t.dark } })),
  /** setCalloutStyle('Theorem', { light: { bg: '#f4f0ff', accent: '#6d28d9' }, dark: {…}, icon: 'sigma', numbered: true }) */
  setCalloutStyle: (name, patch) => SetCalloutTypeStyle(name, patch),
  /** New custom type, starting from another type's look (default Note). */
  addCalloutType: (name, from = 'Note') => AddCustomCalloutType(name, from).name,
  removeCalloutType: (name) => RemoveCustomCalloutType(name),
  /** { counting: 'none'|'shared'|'type'|'section', format: 'numeric'|'alphabetic'|'alphabetic_small'|'roman'|'roman_small' } */
  getCalloutNumbering: (noteRef) => GetCalloutNumbering(ResolveApiNote(noteRef)),
  setCalloutNumbering: (noteRef, patch) => SetCalloutNumbering(ResolveApiNote(noteRef), patch)
});

if (typeof window !== 'undefined') window.TeXidianAPI = TeXidianAPI;
