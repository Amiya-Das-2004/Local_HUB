/**
 * 03_Notes/B_Editor_View/03_Floating_ToolBar/08_Callout_Numbering.js
 * The Callout section of the toolbar's Numbering popup (next to \cite{}, \Fig{}, \eqref{}):
 * how callouts are counted (None / Shared / Per type / Per section) and the number format
 * (1 / A / a / I / i), per note in note.calloutNumbering (L_Callouts/02_Callout_Numbering.js),
 * plus a link to the Callout styles page (which types are numbered, colours, symbols).
 */

import { GetCalloutNumbering, SetCalloutNumbering } from '../../L_Callouts/02_Callout_Numbering.js';
import { OpenCalloutStylesPage } from '../../L_Callouts/04_Callout_Styles_Page.js';

function ensureCalloutNumberingStyles() {
  if (typeof document === 'undefined' || document.getElementById('callout-numbering-opts-styles')) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'callout-numbering-opts-styles';
  styleEl.textContent = `
    .co-num-label { padding: 6px 10px 2px; font-size: 10px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--text-dim, #6b7088); }
    .co-num-option {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      width: 100%; padding: 6px 10px; font-size: 11px; border-radius: 8px;
      border: none; background: transparent; color: var(--text, #e8eaf2);
      cursor: pointer; text-align: left; transition: background 0.15s; font-family: inherit;
    }
    .co-num-option:hover { background: var(--surface-hover, rgba(255,255,255,0.06)); }
    .co-num-option.active { background: rgba(139, 109, 255, 0.16); }
    .co-num-option .opt-style { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #a78bfa; }
    [data-theme="light"] .co-num-option .opt-style { color: #6d28d9; }
    .co-num-formats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; padding: 2px 6px 6px; }
    .co-num-formats .co-num-option { justify-content: center; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; padding: 6px 0; }
    .co-num-styles { width: 100%; margin-top: 2px; padding: 7px 10px; border: none; border-top: 1px solid var(--border, #2a2e40); background: transparent;
      color: var(--text-secondary, #a0a4b8); font-family: inherit; font-size: 11px; font-weight: 600; text-align: left; cursor: pointer; border-radius: 0 0 8px 8px; }
    .co-num-styles:hover { color: var(--text, #e8eaf2); background: var(--surface-hover, rgba(255,255,255,0.06)); }
  `;
  document.head.appendChild(styleEl);
}

const CO_COUNT_OPTS = [
  ['none', 'None', 'Theorem'],
  ['shared', 'Shared counter', 'Thm 1, Lemma 2'],
  ['type', 'Per type', 'Thm 1, Lemma 1'],
  ['section', 'Per section', 'Theorem 2.1']
];
const CO_FORMAT_OPTS = [['numeric', '1'], ['alphabetic', 'A'], ['alphabetic_small', 'a'], ['roman', 'I'], ['roman_small', 'i']];

export function GetCalloutNumberingOptionsHTML(note = null) {
  ensureCalloutNumberingStyles();
  const cur = GetCalloutNumbering(note);
  return `<div class="co-num-label">Counting</div>
    ${CO_COUNT_OPTS.map(([v, label, ex]) => `<button type="button" class="co-num-option${cur.counting === v ? ' active' : ''}" data-counting="${v}"><span>${label}</span><span class="opt-style">${ex}</span></button>`).join('')}
    <div class="co-num-label">Format</div>
    <div class="co-num-formats">${CO_FORMAT_OPTS.map(([v, s]) => `<button type="button" class="co-num-option${cur.format === v ? ' active' : ''}" data-format="${v}" title="${v.replace('_', ' ')}">${s}</button>`).join('')}</div>
    <button type="button" class="co-num-styles" data-co-styles>Callout styles… (colours, symbols, which types are numbered)</button>`;
}

export function InitCalloutNumberingOptions(note, sectionEl, onChange = null) {
  if (!sectionEl) return;
  const sync = () => {
    const cur = GetCalloutNumbering(note);
    sectionEl.querySelectorAll('[data-counting]').forEach(b => b.classList.toggle('active', b.getAttribute('data-counting') === cur.counting));
    sectionEl.querySelectorAll('[data-format]').forEach(b => b.classList.toggle('active', b.getAttribute('data-format') === cur.format));
  };
  sectionEl.querySelectorAll('[data-counting]').forEach(b => b.addEventListener('click', () => {
    SetCalloutNumbering(note, { counting: b.getAttribute('data-counting') }); sync();
    if (typeof onChange === 'function') onChange();
  }));
  sectionEl.querySelectorAll('[data-format]').forEach(b => b.addEventListener('click', () => {
    SetCalloutNumbering(note, { format: b.getAttribute('data-format') }); sync();
    if (typeof onChange === 'function') onChange();
  }));
  const st = sectionEl.querySelector('[data-co-styles]');
  if (st) st.addEventListener('click', (e) => { e.stopPropagation(); OpenCalloutStylesPage(); });
}
