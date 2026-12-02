/**
 * 03_Notes/I_PDF_Export/03_PDF_Print_Layout.js
 * One note → A4 pages, LaTeX article look → the browser's "Save as PDF".
 * The note is drawn by the normal reading view (RenderLaTeXEditor, study mode) into a hidden
 * #tix-print-root, so numbering, equations, TikZ SVGs, images and callouts match the screen.
 * A print stylesheet then shows only that root: black on white, the chosen embedded font,
 * 10/11/12 pt, article-like margins, page numbers, a \maketitle-style title, and
 * "keep blocks whole" — equations, tables, figures, TikZ, code and callouts never split across
 * pages; headings never end a page; at least 3 lines of a paragraph at a page edge.
 * Text stays real text in the PDF (selectable, sharp).
 */

import { NotesState } from '../00_State.js';
import { RenderLaTeXEditor } from '../B_Editor_View/04_LaTeX_Editor.js';
import { EnsurePdfFont, PDF_MONO_FAMILY } from './02_PDF_Fonts.js';
import { escapeHtml } from '../02_Utils.js';
import { PdfBreakValue } from './05_Block_Breakable.js';

export const PDF_MARGINS = {
  latex: { label: 'LaTeX article', top: 35, bottom: 38, side: 41 }, // ≈ article class, a4paper, 11pt
  narrow: { label: 'Narrow (2 cm)', top: 20, bottom: 22, side: 20 },
  minimal: { label: 'Minimal (5 mm)', top: 5, bottom: 9, side: 5 },
  // No margin at all: content reaches the paper edge; there is no room for page numbers
  none: { label: 'None (0 mm)', top: 0, bottom: 0, side: 0, noPageNumbers: true }
};
export const PDF_BREAK_MODES = {
  blocks: "Each block's setting",
  all: 'Break all blocks',
  none: 'Keep all blocks whole'
};
const PDF_A4_WIDTH_MM = 210;

function latexToday() {
  return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function pdfPrintCss(font, { sizePt, margins }) {
  const m = PDF_MARGINS[margins] || PDF_MARGINS.latex;
  const fam = `'${font.family}', serif`;
  const r = '#tix-print-root';
  return `
    @page { size: A4; margin: ${m.top}mm ${m.side}mm ${m.bottom}mm ${m.side}mm;
      @bottom-center { content: ${m.noPageNumbers ? "''" : 'counter(page)'}; font-family: ${fam}; font-size: ${m.bottom < 12 ? Math.min(sizePt, 9) : sizePt}pt; color: #000; }
      /* Empty margin boxes: Chrome/Brave leave out their own header/footer text (date, title, URL,
         page x/y) where the page already uses that margin. The print option "Headers and footers"
         can stay on. */
      @top-left { content: ''; } @top-center { content: ''; } @top-right { content: ''; }
      @bottom-left { content: ''; } @bottom-right { content: ''; } }
    @media screen { ${r} { position: fixed; left: -20000px; top: 0; width: ${PDF_A4_WIDTH_MM - 2 * m.side}mm; } }
    @media print {
      html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; }
      body > *:not(${r}) { display: none !important; }
      ${r} { position: static !important; width: auto !important; }
    }
    ${r} { --text: #000; --text-secondary: #222; --text-dim: #444; --card: #fff; --surface: #fff; --bg: #fff; --bg-secondary: #fff;
      --border: #9a9a9a; --border-light: #c8c8c8; --accent: #000; --accent-soft: transparent;
      color: #000; background: #fff; font-family: ${fam}; font-size: ${sizePt}pt; line-height: 1.3;
      -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    ${r} .notes-editor-layout { display: block !important; padding: 0 !important; margin: 0 !important; gap: 0 !important; }
    ${r} .notes-paper-canvas { --note-font-family: ${fam} !important; --note-font-size: ${sizePt}pt !important; --note-line-height: 1.3 !important;
      font-family: ${fam} !important; font-size: ${sizePt}pt !important; border: 0 !important; box-shadow: none !important; padding: 0 !important;
      margin: 0 !important; background: #fff !important; border-radius: 0 !important; max-width: none !important; width: 100% !important; }
    /* the chosen font everywhere except math (KaTeX's own fonts), code and TikZ/SVG drawings */
    ${r} .notes-paper-canvas *:not(.katex):not(.katex *):not(svg):not(svg *):not(code):not(code *):not(pre):not(pre *) { font-family: inherit; color: #000; }
    ${r} .katex { font-size: ${font.mathScale}em !important; }
    ${r} code, ${r} pre, ${r} code *, ${r} pre * { font-family: '${PDF_MONO_FAMILY}', 'Courier New', monospace !important; }
    /* paragraphs: justified and hyphenated like LaTeX; list markers spaced */
    ${r} .obsidian-markdown-body .live-line { text-align: justify; hyphens: auto; -webkit-hyphens: auto; }
    ${r} .obsidian-markdown-body { gap: 0.15em !important; }
    ${r} .notes-block-item[data-pdf-type="text"] + .notes-block-item[data-pdf-type="text"] { margin-top: 0.55em !important; }
    ${r} .live-bullet { margin-right: 0.5em !important; color: #000 !important; }
    /* LaTeX look per block type (data-pdf-type is set on each block of the print copy) */
    ${r} *:not(svg):not(svg *) { border-radius: 0 !important; }
    ${r} [data-pdf-type="equation"], ${r} [data-pdf-type="equation"] *:not(svg *):not(.katex *) { border-color: transparent !important; background: transparent !important; box-shadow: none !important; }
    ${r} .obsidian-display-math { border-color: transparent !important; background: transparent !important; }
    ${r} [data-pdf-type="code"] *, ${r} .obsidian-code-block, ${r} .obsidian-code-block * { background: #f5f5f5 !important; color: #000 !important; border-color: #d0d0d0 !important; }
    ${r} [data-pdf-type="code"] pre, ${r} .obsidian-code-block pre { font-size: 0.86em !important; line-height: 1.35 !important; }
    ${r} [data-pdf-type="table"] th, ${r} .obsidian-table-block th { text-transform: none !important; letter-spacing: 0 !important; font-weight: 700 !important; }
    ${r} [data-pdf-type="block"] > *, ${r} [data-pdf-type="theorem"] > * { background: transparent !important; }
    ${r} .doc-header, ${r} .notes-sidebar-overlay, ${r} .notes-floating-toolbar, ${r} button, ${r} .nft-numbering-panel,
      ${r} .eq-number-badge:empty, ${r} .tix-shared-banner { display: none !important; }
    ${r} .notes-block-item { border-color: transparent !important; box-shadow: none !important; background: transparent !important;
      padding-left: 0 !important; padding-right: 0 !important; } /* the page margin is the only side margin (exact LaTeX / Minimal / None) */
    ${r} .notes-heading-container h1, ${r} .notes-heading-container h2, ${r} .notes-heading-container h3 { font-weight: 700 !important; color: #000 !important;
      letter-spacing: 0 !important; margin: 1.1em 0 0.45em !important; line-height: 1.25 !important; }
    ${r} .notes-heading-container h1 { font-size: 1.31em !important; }
    ${r} .notes-heading-container h2 { font-size: 1.09em !important; }
    ${r} .notes-heading-container h3 { font-size: 1em !important; }
    ${r} a { color: #000 !important; text-decoration: none !important; }
    /* Page breaks (05_Block_Breakable.js): data-pdf-break="no" keeps a block whole; "yes" lets it continue
       on the next page, but only between its rows — the pieces below are never cut. */
    ${r} [data-pdf-break="no"] { break-inside: avoid; page-break-inside: avoid; }
    ${r} .obsidian-display-math, ${r} .katex-display, ${r} img, ${r} svg, ${r} tr, ${r} .ig-cell,
      ${r} .orientation-member-row, ${r} .tix-callout-head, ${r} .tix-ref, ${r} .tix-pdf-title { break-inside: avoid; page-break-inside: avoid; }
    ${r} .tix-callout-head { break-after: avoid; page-break-after: avoid; }
    ${r} thead { display: table-header-group; } /* the header row repeats on the next page */
    /* a scrolling box is never split by the browser: open them up inside breakable blocks */
    ${r} [data-pdf-break="yes"] .overflow-x-auto, ${r} [data-pdf-break="yes"] .overflow-auto, ${r} [data-pdf-break="yes"] .notes-table-scroll-container,
      ${r} [data-pdf-break="yes"] .obsidian-table-block, ${r} [data-pdf-break="yes"] .image-preview-fit-box,
      ${r} [data-pdf-break="yes"] .overflow-hidden:not(.ig-cell) { overflow: visible !important; }
    /* Breakable = normal flow: start right after the previous block and continue on the next page
       (no wrapper may hold the block together; only the pieces listed above stay whole) */
    ${r} [data-pdf-break="yes"], ${r} [data-pdf-break="yes"] figure, ${r} [data-pdf-break="yes"] .tix-callout,
      ${r} [data-pdf-break="yes"] table, ${r} [data-pdf-break="yes"] .orientation-members { break-inside: auto !important; page-break-inside: auto !important; }
    ${r} [data-pdf-break="yes"] .tix-callout { -webkit-box-decoration-break: clone; box-decoration-break: clone; }
    ${r} .notes-heading-container, ${r} .obsidian-heading, ${r} .notes-block-item:has(.notes-heading-container) { break-after: avoid; page-break-after: avoid; break-inside: avoid; }
    ${r} .live-line, ${r} p, ${r} li { orphans: 3; widows: 3; }
    ${r} img { max-width: 100% !important; }
    ${r} .tix-pdf-title { text-align: center; margin: 0 0 2.2em; }
    ${r} .tix-pdf-title .t { font-size: 1.57em; line-height: 1.25; margin-bottom: 0.9em; }
    ${r} .tix-pdf-title .a, ${r} .tix-pdf-title .d { font-size: 1.09em; margin-top: 0.45em; }
  `;
}

/**
 * Builds the print copy of one note (nothing is printed yet).
 * opts: { font: key, sizePt: 10|11|12, margins: 'latex'|'narrow'|'minimal'|'none', title: bool, date: bool,
 *         breaks: 'blocks' (each block's Breakable setting) | 'all' | 'none' }
 * @returns {Promise<() => void>} cleanup
 */
export async function PrepareNotePdf(noteId, opts = {}) {
  const note = (NotesState.notes || []).find(n => n.id === noteId);
  if (!note) throw new Error('Note not found.');
  const options = { font: 'lmodern', sizePt: 11, margins: 'latex', title: true, date: true, breaks: 'blocks', ...opts };
  if (!PDF_BREAK_MODES[options.breaks]) options.breaks = 'blocks';
  CleanupNotePdf();
  const font = await EnsurePdfFont(options.font);

  const style = document.createElement('style');
  style.id = 'tix-pdf-print-style';
  style.textContent = pdfPrintCss(font, options);
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'tix-print-root';
  if (options.title) {
    const author = note.meta && note.meta.author && note.meta.author !== 'User' ? note.meta.author : '';
    root.insertAdjacentHTML('beforeend', `<header class="tix-pdf-title"><div class="t">${escapeHtml(note.title || 'Untitled')}</div>${author ? `<div class="a">${escapeHtml(author)}</div>` : ''}${options.date ? `<div class="d">${escapeHtml(latexToday())}</div>` : ''}</header>`);
  }
  const body = document.createElement('div');
  root.appendChild(body);
  document.body.appendChild(root);
  RenderLaTeXEditor(body, noteId, false);
  // The reading view's sidebar / toolbar carry page-wide ids — drop them from the copy.
  body.querySelectorAll('#notes-sidebar, .notes-sidebar-drawer, .notes-floating-toolbar, .notes-sidebar-overlay, .doc-header, .tix-refs-gear, .tix-ref-actions, .tix-ref-edited, .tix-refs.is-hidden').forEach(el => el.remove());
  root.__editorBody = body;
  root.setAttribute('lang', 'en'); // hyphenation dictionary
  // Tag every block with its type so the print stylesheet can give each the LaTeX look.
  const types = new Map((note.blocks || []).map(b => [b.id, b.type || 'text']));
  const byId = new Map((note.blocks || []).map(b => [b.id, b]));
  body.querySelectorAll('[data-block-id]').forEach(el => {
    const id = el.getAttribute('data-block-id');
    el.setAttribute('data-pdf-type', types.get(id) || 'text');
    // Breakable or kept whole (the block's own setting, or the dialog's "break all / keep all")
    el.setAttribute('data-pdf-break', PdfBreakValue(byId.get(id) || { type: 'text' }, options.breaks));
  });

  // Every image must be loaded before printing (the reading view uses loading="lazy").
  const imgs = Array.from(root.querySelectorAll('img'));
  imgs.forEach(img => { img.loading = 'eager'; });
  await Promise.all(imgs.map(img => (img.complete ? Promise.resolve() : new Promise(res => { img.onload = img.onerror = res; }))));
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  return CleanupNotePdf;
}

/** Removes the print copy and its stylesheet. */
export function CleanupNotePdf() {
  const root = document.getElementById('tix-print-root');
  if (root) {
    const body = root.__editorBody;
    if (body && typeof body.__editorCleanup === 'function') { try { body.__editorCleanup(); } catch (_) {} }
    root.remove();
  }
  const style = document.getElementById('tix-pdf-print-style');
  if (style) style.remove();
}

/**
 * Prepares the note and opens the print window ("Save as PDF"); the PDF's default file name is
 * the note title. Cleans up afterwards and redraws the current page.
 */
export async function PrintNotePdf(noteId, opts = {}) {
  const note = (NotesState.notes || []).find(n => n.id === noteId);
  await PrepareNotePdf(noteId, opts);
  const oldTitle = document.title;
  document.title = String((note && note.title) || 'Note').replace(/[\\/:*?"<>|]+/g, '').trim() || 'Note';
  const finish = () => {
    window.removeEventListener('afterprint', finish);
    document.title = oldTitle;
    CleanupNotePdf();
    // Drawing the print copy switched the active note context (macros, numbering maps):
    // redraw the page so the note on screen is current again.
    if (typeof window.initNotesApp === 'function') window.initNotesApp();
  };
  window.addEventListener('afterprint', finish);
  window.print();
}
