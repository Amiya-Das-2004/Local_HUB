/**
 * 03_Notes/B_Editor_View/01_Blocks/Text_Block/Text_Widgets.js
 * In-place Live Preview widget constructors and inline styles.
 */

import { renderKatex, getActiveFigureTagMap, getActiveEquationTagMap } from '../../../Writing_Engine/Math_Renderer.js';
import { escapeHtml } from '../../../02_Utils.js';
import { resolveThemeColors } from '../../../../00_Components/06_Color_Selector.js';

// Inject high-contrast inline code style and vertical centering rules once
if (typeof document !== 'undefined') {
  let style = document.getElementById('note-code-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'note-code-style';
    document.head.appendChild(style);
  }
  style.textContent = `
    .live-code, .note-inline-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.85em;
      padding: 0.15em 0.4em;
      border-radius: 4px;
      background-color: rgba(139, 92, 246, 0.15);
      color: #c084fc;
      border: 1px solid rgba(139, 92, 246, 0.25);
      vertical-align: baseline;
    }
    [data-theme="light"] .live-code,
    [data-theme="light"] .note-inline-code,
    .light .live-code,
    .light .note-inline-code {
      background-color: #f3e8ff !important;
      color: #581c87 !important;
      border-color: #d8b4fe !important;
      font-weight: 600 !important;
    }
    .obsidian-raw-block-editor {
      background-color: #141622;
      color: #e2e8f0;
      border: 1px solid rgba(139, 92, 246, 0.4);
      transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
    }
    [data-theme="light"] .obsidian-raw-block-editor,
    .light .obsidian-raw-block-editor {
      background-color: #f3f4f8 !important;
      color: #1a1d2e !important;
      border: 1px solid #d1d5e0 !important;
      box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.04) !important;
    }
    .floating-katex-pill {
      background-color: rgba(22, 25, 38, 0.95);
      color: #d8b4fe;
      border: 1px solid rgba(139, 92, 246, 0.4);
    }
    [data-theme="light"] .floating-katex-pill,
    .light .floating-katex-pill {
      background-color: rgba(255, 255, 255, 0.95) !important;
      color: #581c87 !important;
      border: 1px solid #d8b4fe !important;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
    }
    .live-line {
      min-height: 1.5em;
      line-height: var(--note-line-height, 1.7);
    }
    .live-widget.live-bullet {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: middle;
      line-height: 1;
    }
    /* Task checkbox — identical geometry in edit and reading mode.
       The wrapper is exactly one text line tall (1lh), so the box is centred on the
       first line of the task text whether the line is a block (edit) or a flex
       row (reading), and wrapped multi-line task text stays aligned. */
    .live-widget.live-checkbox {
      display: inline-flex;
      align-items: center;
      justify-content: flex-start;
      vertical-align: top;
      line-height: inherit;
      height: calc(var(--note-line-height, 1.7) * 1em);
      height: 1lh;
      padding: 0 !important;
      margin-right: 0.5em;
      flex-shrink: 0;
    }
    .live-line.obsidian-task-item { gap: 0 !important; align-items: flex-start; }
    /* Themed box: follows --card / --text-dim / --accent, which flip with data-theme */
    .live-widget.live-checkbox .note-task-checkbox {
      appearance: none;
      -webkit-appearance: none;
      box-sizing: border-box;
      width: 0.95em;
      height: 0.95em;
      min-width: 13px;
      min-height: 13px;
      margin: 0 !important;
      border: 1.5px solid var(--text-dim, #6b7088);
      border-radius: 4px;
      background: var(--card, #1c1f2e);
      display: inline-grid;
      place-content: center;
      cursor: pointer;
      position: relative;
      transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .live-widget.live-checkbox .note-task-checkbox:hover {
      border-color: var(--accent, #8b6dff);
    }
    .live-widget.live-checkbox .note-task-checkbox:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-glow, rgba(139, 109, 255, 0.22));
    }
    .live-widget.live-checkbox .note-task-checkbox:checked {
      background: var(--accent, #8b6dff) !important;
      border-color: var(--accent, #8b6dff) !important;
    }
    .live-widget.live-checkbox .note-task-checkbox::after {
      content: "";
      display: block;
      width: 0.26em;
      height: 0.5em;
      border: solid #ffffff;
      border-width: 0 0.12em 0.12em 0;
      transform: translateY(-0.05em) rotate(45deg) scale(0);
      transition: transform 0.12s ease;
    }
    .live-widget.live-checkbox .note-task-checkbox:checked::after {
      transform: translateY(-0.05em) rotate(45deg) scale(1);
    }
    .live-widget.live-math {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: middle;
      line-height: 1;
    }
    .live-widget.live-math .katex {
      display: inline-flex;
      align-items: center;
      vertical-align: middle;
      line-height: normal;
    }
    .live-widget.live-math .katex-html {
      display: inline-flex;
      align-items: center;
      vertical-align: middle;
    }
    .live-widget.live-wikilink {
      cursor: pointer;
      display: inline;
    }
  `;
}

export function renderBulletIcon(prefix) {
  if (!prefix) return '•';
  if (prefix.startsWith('$') && prefix.endsWith('$ ')) {
    const math = prefix.slice(1, -2);
    return renderKatex(math, false);
  }
  const clean = prefix.trim();
  if (clean === '- [ ]' || clean === '[ ]') return '☐';
  if (clean === '-' || clean === '*') return '•';
  return escapeHtml(clean);
}

export const createLiveWidget = (type, raw, contentHtml = '', options = {}) => {
  // A \cite{keys} typed (or stored) outside $…$ becomes the math token $\cite{keys}$: the
  // widget keeps "$\cite{…}$" as its raw text, so the next save stores it wrapped (auto-$).
  if (type === 'cite') {
    type = 'math';
    raw = `$${raw || `\\cite{${contentHtml || ''}}`}$`;
  }
  const { isViewMode = false, allNotes = [], onCheckboxToggle = null, onExpand = null, onUpdate = null } = options;
  const span = document.createElement('span');
  const baseCursor = isViewMode ? '' : 'cursor-pointer';

  span.setAttribute('contenteditable', 'false');
  span.setAttribute('data-raw', raw);
  span.setAttribute('data-type', type);

  if (type === 'math') {
    // Borderless, centered KaTeX formula (vertical-align: middle keeps bullet centered even with \vdots)
    const mathCode = raw.slice(1, -1).trim();
    span.className = `live-widget live-math inline-flex items-center justify-center align-middle transition-opacity hover:opacity-80 select-text ${baseCursor}`;
    span.innerHTML = renderKatex(mathCode, false);
  } else if (type === 'code') {
    span.className = `live-widget live-code select-text align-middle ${baseCursor}`;
    span.innerHTML = escapeHtml(contentHtml);
  } else if (type === 'bold') {
    span.className = `live-widget live-bold font-bold select-text ${baseCursor}`;
    span.innerHTML = escapeHtml(contentHtml);
  } else if (type === 'italic') {
    span.className = `live-widget live-italic font-serif italic select-text ${baseCursor}`;
    span.innerHTML = escapeHtml(contentHtml);
  } else if (type === 'underline') {
    span.className = `live-widget live-underline underline underline-offset-2 select-text ${baseCursor}`;
    span.innerHTML = escapeHtml(contentHtml);
  } else if (type === 'strike') {
    span.className = `live-widget live-strike line-through opacity-75 select-text ${baseCursor}`;
    span.innerHTML = escapeHtml(contentHtml);
  } else if (type === 'color') {
    const match = raw.match(/^\\textcolor\{([#a-zA-Z0-9|]+)\}\{([\s\S]*)\}$/);
    const col = match ? resolveThemeColors(match[1]) : '#8b5cf6';
    span.className = `live-widget live-color font-medium select-text inline align-baseline ${baseCursor}`;
    span.style.color = col;
    if (options.parseSubFragment) {
      span.appendChild(options.parseSubFragment(contentHtml));
    } else {
      span.innerHTML = escapeHtml(contentHtml);
    }
  } else if (type === 'fig') {
    const norm = (contentHtml || '').trim().toLowerCase();
    const tagMap = getActiveFigureTagMap ? getActiveFigureTagMap() : null;
    const resolvedNum = tagMap ? (tagMap.get(norm) ?? (tagMap.get(contentHtml) ?? null)) : null;
    const displayLabel = resolvedNum !== null && resolvedNum !== undefined ? `Fig. ${resolvedNum}` : `Fig. ${escapeHtml(contentHtml)}`;
    span.className = `live-widget live-fig note-fig-citation font-semibold text-purple-400 hover:text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 px-1.5 py-0.5 rounded border border-purple-500/30 transition-colors inline-flex items-center align-middle gap-0.5 cursor-pointer select-text`;
    span.setAttribute('data-fig-target', norm);
    span.setAttribute('data-fig-num', resolvedNum || '');
    span.innerHTML = `[${displayLabel}]`;
  } else if (type === 'eq') {
    // Equation reference \eq{name} / \eq{name:2} — label from computeEquationNumbers tag map
    const norm = (contentHtml || '').trim().toLowerCase();
    const eqMap = getActiveEquationTagMap ? getActiveEquationTagMap() : null;
    const entry = eqMap ? (eqMap.get(norm) || null) : null;
    const displayLabel = entry ? `(${entry.label})` : `(?)`;
    span.className = `live-widget live-eq note-eq-citation font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 px-1.5 py-0.5 rounded border border-emerald-500/30 transition-colors inline-flex items-center align-middle gap-0.5 cursor-pointer select-text`;
    span.setAttribute('data-eq-target', norm);
    span.setAttribute('data-eq-block', entry ? (entry.blockId || '') : '');
    span.innerHTML = displayLabel;
  } else if (type === 'littex') {
    // Inert LaTeX token outside math (\fig/\eq/\href/\url only function inside $...$)
    span.className = `live-widget live-littex font-mono text-[11px] text-[var(--text-dim)] opacity-75 select-text align-middle break-all`;
    span.title = 'Only works inside $...$ math — wrap it: $' + (raw || '') + '$';
    span.innerHTML = escapeHtml(raw || contentHtml || '');
  } else if (type === 'href' || type === 'url') {
    // \href{url}{text} / \url{url} — external hyperlink (Overleaf-style), parsed from the raw token
    let url = '';
    let display = '';
    if (type === 'href') {
      const m = /^\s*\\href\{([^}]*)\}\{([\s\S]*)\}\s*$/.exec(raw || '');
      url = m ? m[1].trim() : '';
      display = (m && m[2]) ? m[2] : (contentHtml || url);
    } else {
      const m = /^\s*\\url\{([^}]*)\}\s*$/.exec(raw || '');
      url = m ? m[1].trim() : (contentHtml || '').trim();
      display = url;
    }
    // pdf:<key>#<id> — a link into a paper (N_PDF_Reader/07_Pdf_Links.js): opens the PDF at that spot
    if (/^pdf:/i.test(url)) {
      span.className = 'live-widget live-href live-pdflink select-text';
      span.setAttribute('data-pdf-link', url);
      span.title = 'Open in the PDF (' + url.replace(/^pdf:/i, '').split('#')[0] + ')';
      span.innerHTML = `<span class="pdf-link-ico"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></span>${escapeHtml(display || 'PDF')}`;
      if (!isViewMode && onExpand) span.title += ' — Alt+Click to edit the link text';
      span.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (e.altKey && !isViewMode && onExpand) { onExpand(span); return; }
        if (typeof window.TeXidianOpenPdfLink === 'function') window.TeXidianOpenPdfLink(url);
      });
      return span;
    }
    // Scheme allow-list: bare domains get https:// prefixed, unknown schemes are neutralized
    const safe = /^(https?:\/\/|mailto:|#|\/)/i.test(url)
      ? url
      : (/^[a-zA-Z][a-zA-Z0-9+.\-]*:/.test(url) ? '#' : 'https://' + url);
    span.className = `live-widget live-href note-href-citation font-semibold text-sky-400 hover:text-sky-300 underline decoration-sky-500/60 decoration-dotted hover:decoration-solid transition-colors inline-flex items-center align-middle gap-0.5 cursor-pointer select-text${safe === '#' ? ' opacity-60' : ''}`;
    span.setAttribute('data-href-url', safe);
    span.title = safe === '#' ? 'Unsupported URL scheme' : safe;
    if (safe === '#') {
      span.innerHTML = `[${escapeHtml(display || 'link')}]`;
    } else {
      span.innerHTML = escapeHtml(display || safe);
      span.addEventListener('click', (e) => {
        e.stopPropagation();
        window.open(safe, '_blank', 'noopener');
      });
    }
  } else if (type === 'cite') {
    // \cite{key} only resolves INSIDE $...$ math (renderKatex preprocessing) — outside
    // math it stays an inert literal token, same as bare \fig / \eq / \href / \url.
    span.className = `live-widget live-cite-raw live-littex font-mono text-[11px] text-[var(--text-dim)] opacity-75 select-text align-middle break-all ${baseCursor}`;
    span.title = 'Only works inside $...$ math — wrap it: $' + (raw || '') + '$';
    span.innerHTML = escapeHtml(raw || `\\cite{${contentHtml || ''}}`);
  } else if (type === 'wikilink') {
    // [[Note]] / [[Note^blockRef]] — click opens the draggable reading-mode popup,
    // Ctrl+Click opens the note in a new browser tab, Alt+Click expands to raw text.
    const inner = (contentHtml || '').trim();
    const caretIdx = inner.indexOf('^');
    const noteName = (caretIdx === -1 ? inner : inner.slice(0, caretIdx)).trim();
    const blockRef = caretIdx !== -1 ? inner.slice(caretIdx + 1).trim() : '';
    const target = (allNotes || []).find(n =>
      (n.title && n.title.toLowerCase() === noteName.toLowerCase()) ||
      n.id === noteName ||
      (n.slug && n.slug.toLowerCase() === noteName.toLowerCase())
    );
    const resolved = !!target;

    let refBadge = '';
    let shortRef = '';
    if (resolved && blockRef) {
      const blocks = target.blocks || [];
      const idx = blocks.findIndex(b => b && b.id === blockRef);
      shortRef = idx !== -1 ? String(idx + 1) : (/^\d+$/.test(blockRef) ? blockRef : '');
      if (shortRef) refBadge = ` <span class="text-[9px] font-mono opacity-60" title="Block ${shortRef}">¶${escapeHtml(shortRef)}</span>`;
    }

    span.className = `live-widget live-wikilink inline-flex items-center align-middle gap-0.5 select-text ${resolved
      ? 'text-purple-400 hover:text-purple-300 font-semibold underline decoration-dotted decoration-purple-500 hover:decoration-solid cursor-pointer'
      : 'text-gray-400 italic'}`;
    span.title = resolved
      ? `Click: open "${noteName}" in the reader popup • Ctrl+Click: new browser tab${blockRef ? ` • jumps to block ${shortRef || blockRef}` : ''}`
      : `Note "${noteName}" does not exist yet`;
    span.innerHTML = `${escapeHtml(noteName || '(empty)')}${refBadge}`;

    if (resolved) {
      // Popup + tab URL come from Wiki_Link_Popup.js via `window` (registered at
      // module load, see Notes.js). No dynamic import(): it breaks in the flat
      // standalone bundle and would delay window.open past the user gesture.
      const tabUrl = () => (typeof window.wikiLinkTabUrl === 'function')
        ? window.wikiLinkTabUrl(target.id, blockRef)
        : `${window.location.href.split('#')[0]}#Notes?id=${encodeURIComponent(target.id)}${blockRef ? `&goto=${encodeURIComponent(blockRef)}` : ''}`;
      span.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
          window.open(tabUrl(), '_blank');
        } else if (e.altKey && !isViewMode && options.onExpand) {
          options.onExpand(span);
        } else if (typeof window.openWikiNotePopup === 'function') {
          window.openWikiNotePopup(target.id, blockRef);
        }
      });
      // Middle-click also opens the note in a new tab (browser-link behaviour).
      span.addEventListener('auxclick', (e) => {
        if (e.button !== 1) return;
        e.stopPropagation();
        e.preventDefault();
        window.open(tabUrl(), '_blank');
      });
    } else if (isViewMode) {
      span.addEventListener('click', (e) => e.stopPropagation());
    }
  } else if (type === 'bullet') {
    // Bullet marker vertically centered with vertical-align: middle
    span.className = `live-widget live-bullet text-purple-400 select-none font-bold inline-flex items-center justify-center align-middle pr-2 leading-none ${baseCursor}`;
    span.innerHTML = contentHtml;
  } else if (type === 'checkbox') {
    const isChecked = raw.includes('[x]') || raw.includes('[X]');
    span.className = `live-widget live-checkbox select-none ${baseCursor}`;
    span.innerHTML = `<input type="checkbox" class="note-task-checkbox cursor-pointer" ${isChecked ? 'checked' : ''} />`;
    const cb = span.querySelector('input');
    cb.addEventListener('change', (e) => {
      e.stopPropagation();
      span.setAttribute('data-raw', cb.checked ? '- [x] ' : '- [ ] ');
      if (isViewMode) {
        if (onCheckboxToggle) onCheckboxToggle();
      } else {
        if (onUpdate) onUpdate();
      }
    });
  }

  // Reference badges (\fig, \eq) navigate on click via the document-level citation
  // handlers — they must NOT expand to raw tokens on click, so skip onExpand for them.
  // Wikilinks own their click too (popup / Ctrl+Click new tab / Alt+Click raw edit).
  if (!isViewMode && onExpand && type !== 'fig' && type !== 'eq' && type !== 'wikilink') {
    span.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      // A click ON the task checkbox toggles it (handled by its change listener);
      // expanding here would swap the widget for its stale raw `- [ ] ` text
      // before the toggle is serialized, so the checkbox vanished and nothing saved.
      if (type === 'checkbox' && e.target.tagName === 'INPUT') {
        e.stopPropagation();
        return;
      }
      e.stopPropagation();
      onExpand(span);
    });
  }

  return span;
};
