/**
 * 03_Notes/N_PDF_Reader/07_Pdf_Links.js
 * Following a link from a note back into the paper.
 *   - Text link \href{pdf:<key>#<id>}{…} (Text_Widgets.js) → window.TeXidianOpenPdfLink(url)
 *   - Snipped image block (block.pdfLink = { id }) → Image_Block.js calls
 *     window.TeXidianDecoratePdfImage(figure, block, options): the caption becomes a link, the image
 *     is clickable in reading view, and a small "Open in PDF" button sits in its corner.
 * The PDF opens in the floating window (or the side panel — ⋯ menu in the reader), scrolled to the
 * page, with the lines / area outlined. Window globals avoid an import loop with the editor.
 */

import { Icon } from '../04_Icons.js';
import { FindLibraryEntryByKey } from '../03_Library.js';
import { OpenPdfViewer } from '../J_Paper_PDFs/08_PDF_Viewer.js';
import { GetPdfAnnotation, GetPdfLinkSettings, ParsePdfLinkUrl, PdfAnnotationCitation } from './04_Pdf_Annotations.js';

function pdfLinkToast(message) {
  if (window.ShowStructureToast) window.ShowStructureToast(message, { undo: false, kind: 'warn', ms: 5000 });
}

/** Opens the paper of a pdf: link (or { key, id }) at the linked spot. Returns the viewer result. */
export async function OpenPdfLink(urlOrRef, { view } = {}) {
  const ref = typeof urlOrRef === 'string' ? ParsePdfLinkUrl(urlOrRef) : urlOrRef;
  if (!ref) return '';
  const ann = ref.id ? GetPdfAnnotation(ref.id) : null;
  const key = (ann && ann.key) || ref.key;
  const entry = FindLibraryEntryByKey(key);
  if (!entry) {
    pdfLinkToast(`The paper "${key}" is not in the Library any more, so this link cannot open.`);
    return '';
  }
  if (ref.id && !ann) pdfLinkToast('The spot this link pointed to was removed — opening the paper at page 1.');
  const target = ann ? { page: ann.page, rects: ann.rects, annId: ann.id } : null;
  return OpenPdfViewer(entry, view || GetPdfLinkSettings().openIn, { target });
}

/** Makes a snipped image (block.pdfLink) open the paper: caption link, image click, corner button. */
export function DecoratePdfImage(figureEl, block, options = {}) {
  if (!figureEl || !block || !block.pdfLink || !block.pdfLink.id) return;
  const ann = GetPdfAnnotation(block.pdfLink.id);
  const open = (e) => { e.preventDefault(); e.stopPropagation(); OpenPdfLink({ key: ann ? ann.key : '', id: block.pdfLink.id }); };
  const title = ann ? `Open in the PDF (${PdfAnnotationCitation(ann)})` : 'Open in the PDF';
  figureEl.classList.add('pdf-linked-figure');
  if (getComputedStyle(figureEl).position === 'static') figureEl.style.position = 'relative';

  const cap = figureEl.querySelector('figcaption');
  if (cap) {
    cap.classList.add('pdf-linked-caption');
    cap.title = title;
    cap.setAttribute('role', 'link');
    cap.addEventListener('click', open);
  }
  const img = figureEl.querySelector('img');
  if (img && !options.isEditMode) {
    img.style.cursor = 'pointer';
    img.title = title;
    img.addEventListener('click', open);
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pdf-open-btn';
  btn.title = title;
  btn.innerHTML = `${Icon('file', { size: 13 })}<span>Open in PDF</span>`;
  btn.addEventListener('mousedown', e => e.stopPropagation());
  btn.addEventListener('click', open);
  (img && img.parentElement && img.parentElement !== figureEl ? img.parentElement : figureEl).appendChild(btn);
}

if (typeof document !== 'undefined' && !document.getElementById('pdf-link-styles')) {
  const st = document.createElement('style');
  st.id = 'pdf-link-styles';
  st.textContent = `
    .live-pdflink { color: var(--accent, #8b6dff); text-decoration: underline dotted; text-underline-offset: 3px; cursor: pointer; }
    .live-pdflink:hover { text-decoration-style: solid; }
    .live-pdflink .pdf-link-ico { display: inline-flex; vertical-align: -2px; margin-right: 3px; opacity: .8; }
    .pdf-linked-caption { cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; }
    .pdf-linked-caption:hover { color: var(--accent, #8b6dff); }
    .pdf-open-btn { position: absolute; top: 6px; right: 6px; z-index: 3; display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px;
      border-radius: 6px; border: 1px solid rgba(255,255,255,.25); background: rgba(20,22,34,.82); color: #f1f5f9; font: 600 11px/1 system-ui, sans-serif;
      cursor: pointer; opacity: 0; transition: opacity .15s; }
    .pdf-linked-figure:hover .pdf-open-btn, .pdf-open-btn:focus-visible { opacity: 1; }
    @media (hover: none) { .pdf-open-btn { opacity: 1; } }
    @media print { .pdf-open-btn { display: none !important; } .pdf-linked-caption { text-decoration: none; } }
  `;
  document.head.appendChild(st);
}

if (typeof window !== 'undefined') {
  window.TeXidianOpenPdfLink = OpenPdfLink;
  window.TeXidianDecoratePdfImage = DecoratePdfImage;
}
