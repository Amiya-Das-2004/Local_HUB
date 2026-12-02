/**
 * 03_Notes/I_PDF_Export/04_PDF_Export_Dialog.js
 * "Export as PDF" dialog for ONE note: the five Overleaf looks (with a live sample in that font and
 * its LaTeX line), text size 10/11/12 pt, margins (LaTeX article / narrow), title block and date.
 * Blocks are always kept whole. The last choices are remembered in this browser.
 * Opened from the note card's "⋯" menu (05_Note_Menu.js) and the reading/editor toolbar
 * (02_Floating_Toolbar.js, through window.OpenPdfExportDialog).
 */

import { NotesState } from '../00_State.js';
import { escapeHtml } from '../02_Utils.js';
import { PDF_FONTS, EnsurePdfFont } from './02_PDF_Fonts.js';
import { PDF_MARGINS, PDF_BREAK_MODES, PrintNotePdf } from './03_PDF_Print_Layout.js';

const PDF_OPTIONS_KEY = 'tixidian-pdf-options';
const PDF_DEFAULT_OPTIONS = { font: 'lmodern', sizePt: 11, margins: 'latex', title: true, date: true, breaks: 'blocks' };

if (typeof document !== 'undefined' && !document.getElementById('pdf-export-styles')) {
  const style = document.createElement('style');
  style.id = 'pdf-export-styles';
  style.textContent = `
    .pdx-overlay { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; padding: 16px; }
    .pdx-dialog { width: 100%; max-width: 520px; max-height: calc(100vh - 32px); overflow-y: auto; border-radius: 16px; padding: 18px 18px 14px;
      border: 1px solid var(--border, #2a2e40); background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); box-shadow: 0 24px 60px rgba(0,0,0,0.5); font-size: 13px; }
    .pdx-dialog h3 { margin: 0 0 2px; font-size: 16px; font-weight: 700; }
    .pdx-sub { margin: 0 0 12px; color: var(--text-secondary, #a0a4b8); font-size: 12px; }
    .pdx-label { margin: 12px 0 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--text-dim, #6b7088); }
    .pdx-fonts { display: flex; flex-direction: column; gap: 6px; }
    .pdx-font { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; align-items: center; padding: 8px 10px; border-radius: 10px; cursor: pointer;
      border: 1px solid var(--border, #2a2e40); }
    .pdx-font:hover { border-color: var(--accent, #8b6dff); }
    .pdx-font.is-on { border-color: var(--accent, #8b6dff); background: var(--accent-soft, rgba(139,109,255,0.1)); }
    .pdx-font input { grid-row: span 3; accent-color: var(--accent, #8b6dff); }
    .pdx-font .n { font-weight: 700; } .pdx-font .n small { font-weight: 400; color: var(--text-dim, #6b7088); margin-left: 6px; }
    .pdx-font .s { font-size: 16px; line-height: 1.3; }
    .pdx-font code { font-size: 11px; color: var(--text-secondary, #a0a4b8); }
    .pdx-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .pdx-chip { padding: 5px 11px; border-radius: 8px; border: 1px solid var(--border, #2a2e40); cursor: pointer; background: transparent; color: inherit; font: inherit; font-size: 12px; }
    .pdx-hint { margin: 6px 0 0; font-size: 11.5px; color: #f59e0b; }
    .pdx-hint[hidden] { display: none; }
    .pdx-chip.is-on { border-color: var(--accent, #8b6dff); background: var(--accent-soft, rgba(139,109,255,0.1)); color: var(--accent, #8b6dff); font-weight: 600; }
    .pdx-check { display: inline-flex; align-items: center; gap: 6px; margin-right: 14px; cursor: pointer; }
    .pdx-note { margin-top: 12px; font-size: 11.5px; color: var(--text-dim, #6b7088); line-height: 1.45; }
    .pdx-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
    .pdx-btn { padding: 7px 14px; border-radius: 9px; border: 1px solid var(--border, #2a2e40); background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer; }
    .pdx-btn.pdx-primary { background: var(--accent, #8b6dff); border-color: transparent; color: #fff; }
    .pdx-btn:disabled { opacity: 0.6; cursor: wait; }
    .pdx-error { color: #f87171; font-size: 12px; margin-top: 8px; min-height: 0; }
  `;
  document.head.appendChild(style);
}

function loadPdfOptions() {
  let o;
  try { o = { ...PDF_DEFAULT_OPTIONS, ...(JSON.parse(localStorage.getItem(PDF_OPTIONS_KEY) || '{}') || {}) }; } catch (_) { o = { ...PDF_DEFAULT_OPTIONS }; }
  if (!PDF_MARGINS[o.margins]) o.margins = PDF_DEFAULT_OPTIONS.margins;
  if (!PDF_BREAK_MODES[o.breaks]) o.breaks = PDF_DEFAULT_OPTIONS.breaks;
  return o;
}

function savePdfOptions(opts) {
  try { localStorage.setItem(PDF_OPTIONS_KEY, JSON.stringify(opts)); } catch (_) {}
}

/** Opens the dialog for one note. */
export function OpenPdfExportDialog(noteId) {
  const note = (NotesState.notes || []).find(n => n.id === noteId);
  if (!note) return;
  document.querySelectorAll('.pdx-overlay').forEach(o => o.remove());
  const opts = loadPdfOptions();
  const overlay = document.createElement('div');
  overlay.className = 'pdx-overlay';
  overlay.innerHTML = `
    <div class="pdx-dialog" role="dialog" aria-modal="true" aria-label="Export as PDF">
      <h3>Export as PDF</h3>
      <p class="pdx-sub">${escapeHtml(note.title || 'Untitled')} — A4, this note only</p>
      <div class="pdx-label">Font (Overleaf look)</div>
      <div class="pdx-fonts">
        ${PDF_FONTS.map(f => `
          <label class="pdx-font${f.key === opts.font ? ' is-on' : ''}" data-font="${f.key}">
            <input type="radio" name="pdx-font" value="${f.key}" ${f.key === opts.font ? 'checked' : ''} />
            <span class="n">${escapeHtml(f.label)}<small>${escapeHtml(f.feel)}</small></span>
            <span class="s" style="font-family: '${f.family}', serif">Malus’s law: the transmitted light falls off with angle.</span>
            <code>${escapeHtml(f.latex)}</code>
          </label>`).join('')}
      </div>
      <div class="pdx-label">Text size</div>
      <div class="pdx-row" data-group="sizePt">
        ${[10, 11, 12].map(n => `<button type="button" class="pdx-chip${opts.sizePt === n ? ' is-on' : ''}" data-val="${n}">${n} pt</button>`).join('')}
      </div>
      <div class="pdx-label">Margins</div>
      <div class="pdx-row" data-group="margins">
        ${Object.keys(PDF_MARGINS).map(k => `<button type="button" class="pdx-chip${opts.margins === k ? ' is-on' : ''}" data-val="${k}">${escapeHtml(PDF_MARGINS[k].label)}</button>`).join('')}
      </div>
      <p class="pdx-hint pdx-margin-hint"${opts.margins === 'none' ? '' : ' hidden'}>No margin: the content reaches the paper edge and there are no page numbers. Some printers cut the edges.</p>
      <div class="pdx-label">Page breaks</div>
      <div class="pdx-row" data-group="breaks">
        ${Object.keys(PDF_BREAK_MODES).map(k => `<button type="button" class="pdx-chip${opts.breaks === k ? ' is-on' : ''}" data-val="${k}">${escapeHtml(PDF_BREAK_MODES[k])}</button>`).join('')}
      </div>
      <div class="pdx-label">Title</div>
      <label class="pdx-check"><input type="checkbox" class="pdx-title" ${opts.title ? 'checked' : ''} /> Title block (title, author, date)</label>
      <label class="pdx-check"><input type="checkbox" class="pdx-date" ${opts.date ? 'checked' : ''} /> Include today’s date</label>
      <p class="pdx-note">Blocks marked <strong>Breakable</strong> (the default; set it in each block's edit row) may continue on the next page, only between their rows — table headers repeat. Equations, single images, TikZ and code are never split. Math uses the LaTeX (Computer Modern) math font.<br>
        In the print window choose <strong>Save as PDF</strong>. If a date or title line still appears at the top, untick <strong>Headers and footers</strong> there.</p>
      <div class="pdx-error"></div>
      <div class="pdx-actions">
        <button type="button" class="pdx-btn" data-act="cancel">Cancel</button>
        <button type="button" class="pdx-btn pdx-primary" data-act="export">Create PDF</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  // Samples render in the real fonts.
  PDF_FONTS.forEach(f => { EnsurePdfFont(f.key).catch(() => {}); });

  const dialog = overlay.querySelector('.pdx-dialog');
  const close = () => overlay.remove();
  overlay.addEventListener('click', async (e) => {
    if (e.target === overlay) { close(); return; }
    const fontEl = e.target.closest('.pdx-font');
    if (fontEl) {
      opts.font = fontEl.getAttribute('data-font');
      dialog.querySelectorAll('.pdx-font').forEach(el => el.classList.toggle('is-on', el === fontEl));
    }
    const chip = e.target.closest('.pdx-chip');
    if (chip) {
      const group = chip.parentElement.getAttribute('data-group');
      opts[group] = group === 'sizePt' ? Number(chip.getAttribute('data-val')) : chip.getAttribute('data-val');
      chip.parentElement.querySelectorAll('.pdx-chip').forEach(c => c.classList.toggle('is-on', c === chip));
      if (group === 'margins') dialog.querySelector('.pdx-margin-hint').hidden = opts.margins !== 'none';
    }
    const act = e.target.closest('[data-act]')?.getAttribute('data-act');
    if (act === 'cancel') close();
    if (act === 'export') {
      opts.title = dialog.querySelector('.pdx-title').checked;
      opts.date = dialog.querySelector('.pdx-date').checked;
      savePdfOptions(opts);
      const btn = e.target.closest('[data-act]');
      btn.disabled = true;
      btn.textContent = 'Preparing…';
      try {
        close();
        await PrintNotePdf(noteId, { ...opts });
      } catch (err) {
        document.body.appendChild(overlay);
        btn.disabled = false;
        btn.textContent = 'Create PDF';
        dialog.querySelector('.pdx-error').textContent = `Could not create the PDF: ${err.message || err}`;
      }
    }
  });
}

if (typeof window !== 'undefined') window.OpenPdfExportDialog = OpenPdfExportDialog;
