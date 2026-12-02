/**
 * 03_Notes/I_PDF_Export/05_Block_Breakable.js
 * "Breakable" — like LaTeX's breakable boxes: may this block continue on the next PDF page?
 *
 *   block.breakable === false → kept whole on one page; absent (default) → breakable.
 *   It only ever splits between its rows: lines of text, image-grid rows, table rows (the header
 *   row repeats), rows of a Columns block, the text of a callout (its title line stays with it).
 *   Single images, equations, TikZ, code and headings are never split.
 *
 * The toggle sits in the action row of text, image, table, callout and columns blocks while
 * editing. The PDF dialog can override it for one export: each block's setting / break all /
 * keep all whole (03_PDF_Print_Layout.js reads PdfBreakValue).
 */

import { Icon } from '../04_Icons.js';

const BREAKABLE_TYPES = new Set(['text', 'image', 'table', 'block', 'theorem', 'columns', 'multicolumn', 'multi-column']);

if (typeof document !== 'undefined' && !document.getElementById('pdf-breakable-styles')) {
  const style = document.createElement('style');
  style.id = 'pdf-breakable-styles';
  style.textContent = `
    .pdf-break-toggle { display: inline-flex; align-items: center; gap: 4px; height: 25px; padding: 0 7px; border-radius: 6px; cursor: pointer;
      border: 1px solid var(--border, #2a2e40); background: var(--surface, #181b27); color: var(--text-secondary, #a0a4b8);
      font: 600 10.5px Inter, system-ui, sans-serif; user-select: none; }
    .pdf-break-toggle:hover { color: var(--text, #e8eaf2); }
    .pdf-break-toggle[aria-pressed="true"] { color: #0ea5e9; border-color: rgba(14, 165, 233, .5); background: rgba(14, 165, 233, .1); }
    .pdf-break-toggle .pdf-break-box { width: 11px; height: 11px; border-radius: 3px; border: 1.5px solid currentColor; display: inline-flex; align-items: center; justify-content: center; }
    .pdf-break-toggle[aria-pressed="true"] .pdf-break-box::after { content: ''; width: 5px; height: 5px; border-radius: 1px; background: currentColor; }
  `;
  document.head.appendChild(style);
}

/** Blocks that get the toggle (the others are single pieces: never split). */
export function IsBreakableBlockType(block) {
  return Boolean(block) && BREAKABLE_TYPES.has(block.type || 'text');
}

/** The block's own setting (default on). */
export function IsBlockBreakable(block) {
  return IsBreakableBlockType(block) && block.breakable !== false;
}

/**
 * 'yes' | 'no' for the print copy. mode (PDF dialog): 'blocks' (each block's setting), 'all', 'none'.
 * Single pieces (equation, TikZ, code, heading, a one-image block) are always 'no'.
 */
export function PdfBreakValue(block, mode = 'blocks') {
  if (!IsBreakableBlockType(block)) return 'no';
  if (block.type === 'image' && !(block.grid && block.gridOn)) return 'no';
  if (mode === 'all') return 'yes';
  if (mode === 'none') return 'no';
  return block.breakable === false ? 'no' : 'yes';
}

const BREAK_TITLE_ON = 'Breakable in the PDF: this block may continue on the next page (only between its rows). Click to keep it whole on one page.';
const BREAK_TITLE_OFF = 'Kept whole on one page in the PDF. Click to let it continue on the next page (between its rows).';

/**
 * Adds the "Breakable" toggle to the block's action row (`.block-action-tools`) while editing.
 * onUpdate(fields) is the editor's block update (marks the note unsaved).
 */
export function AttachBreakableToggle(wrap, block, onUpdate) {
  if (!wrap || !IsBreakableBlockType(block)) return;
  const tools = wrap.querySelector('.block-action-tools');
  if (!tools || tools.querySelector('.pdf-break-toggle')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pdf-break-toggle';
  const paint = () => {
    const on = block.breakable !== false;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? BREAK_TITLE_ON : BREAK_TITLE_OFF;
    btn.innerHTML = `<span class="pdf-break-box"></span>${Icon('scissors', { size: 11 })}<span>Breakable</span>`;
  };
  paint();
  btn.addEventListener('mousedown', (e) => e.preventDefault()); // keep the text caret
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (block.breakable === false) delete block.breakable; else block.breakable = false;
    paint();
    if (typeof onUpdate === 'function') onUpdate(block.breakable === false ? { breakable: false } : {});
  });
  tools.insertBefore(btn, tools.firstChild);
}
