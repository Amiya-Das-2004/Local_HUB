/**
 * 03_Notes/L_Callouts/03_Callout_Render.js
 * How a callout looks: soft background, optional thin accent bar on the left, the type's SVG
 * symbol, a bold "Theorem 1 (Title)" line, then the content (inline math, markdown, $\cite{}$ —
 * rendered by the caller). No heavy card border. Proof reads "Proof." in italics and ends with ∎.
 *
 * Colours are CSS variables on the box (--co-bg-l / --co-ac-l for light, --co-bg-d / --co-ac-d for
 * dark), so switching the theme needs no redraw; the PDF export (#tix-print-root) uses the light ones.
 */

import { escapeHtml } from '../02_Utils.js';
import { Icon } from '../04_Icons.js';
import { GetCalloutType, GetCalloutAccentBar } from './01_Callout_Types.js';

if (typeof document !== 'undefined' && !document.getElementById('tix-callout-styles')) {
  const style = document.createElement('style');
  style.id = 'tix-callout-styles';
  style.textContent = `
    .tix-callout { --co-bg: var(--co-bg-d); --co-ac: var(--co-ac-d); position: relative; padding: .7em 1em .75em; border-radius: 10px;
      background: var(--co-bg); color: var(--text, #e8eaf2); }
    [data-theme="light"] .tix-callout, #tix-print-root .tix-callout, .tix-callout.is-light { --co-bg: var(--co-bg-l); --co-ac: var(--co-ac-l); }
    .tix-callout.is-dark { --co-bg: var(--co-bg-d); --co-ac: var(--co-ac-d); color: #e8eaf2; }
    .tix-callout.is-light { color: #1a1d2e; }
    .tix-callout.has-bar { border-left: 3px solid var(--co-ac); border-radius: 3px 10px 10px 3px; padding-left: .95em; }
    .tix-callout-head { display: flex; align-items: center; flex-wrap: wrap; gap: .1em .45em; margin-bottom: .3em; line-height: 1.35; }
    .tix-callout-icon { color: var(--co-ac); display: inline-flex; flex-shrink: 0; }
    .tix-callout-name { font-weight: 700; color: var(--co-ac); }
    .tix-callout-title { font-weight: 700; }
    .tix-callout.is-proof .tix-callout-name { font-style: italic; font-weight: 600; }
    .tix-callout-body { line-height: 1.6; }
    .tix-callout.is-proof .tix-callout-body { position: relative; padding-right: 1.4em; }
    .tix-callout-qed { position: absolute; right: 0; bottom: 0; color: var(--co-ac); line-height: 1.6; }
    #tix-print-root .tix-callout { break-inside: avoid; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  `;
  document.head.appendChild(style);
}

/** Inline CSS variables for a type's colours. */
export function CalloutStyleVars(type) {
  const t = typeof type === 'string' ? GetCalloutType(type) : type;
  return `--co-bg-l:${t.light.bg};--co-ac-l:${t.light.accent};--co-bg-d:${t.dark.bg};--co-ac-d:${t.dark.accent}`;
}

/**
 * The header line: symbol + "Theorem 1" + "(Title)". `env` is a type name or a type object.
 * @param {{ env, title, label }} o
 */
export function CalloutHeadHTML({ env, title = '', label = '' }) {
  const t = typeof env === 'object' && env ? env : GetCalloutType(env);
  const proof = t.name === 'Proof';
  const name = `${escapeHtml(t.name)}${label ? ' ' + escapeHtml(label) : ''}${proof && !title ? '.' : ''}`;
  return `<div class="tix-callout-head"><span class="tix-callout-icon">${Icon(t.icon, { size: 16, stroke: 2.1 })}</span>`
    + `<span class="tix-callout-name">${name}</span>`
    + (title ? ` <span class="tix-callout-title">(${escapeHtml(title)})${proof ? '.' : ''}</span>` : '')
    + '</div>';
}

/**
 * The whole callout box.
 * @param {{ env, title, label, contentHtml, extraClass, forceMode: 'light'|'dark'|'' , type }} o
 *   type: a type object to draw instead of looking `env` up (live preview on the styles page)
 */
export function CalloutBoxHTML({ env, title = '', label = '', contentHtml = '', extraClass = '', forceMode = '', type = null }) {
  const t = type || GetCalloutType(env);
  const bar = GetCalloutAccentBar();
  const cls = ['tix-callout', bar ? 'has-bar' : '', t.name === 'Proof' ? 'is-proof' : '', forceMode ? `is-${forceMode}` : '', extraClass].filter(Boolean).join(' ');
  const head = CalloutHeadHTML({ env: t, title, label });
  const qed = t.name === 'Proof' ? '<span class="tix-callout-qed" aria-label="end of proof">∎</span>' : '';
  return `<div class="${cls}" data-callout-type="${escapeHtml(t.name)}" style="${CalloutStyleVars(t)}">${head}<div class="tix-callout-body">${contentHtml}${qed}</div></div>`;
}
