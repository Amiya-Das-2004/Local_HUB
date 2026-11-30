/**
 * 03_Notes/L_Callouts/04_Callout_Styles_Page.js
 * "Callout styles" — a settings page (modal, z 200) for every callout type:
 *   background + accent colour for light and dark mode (live preview of both), the symbol (from
 *   CALLOUT_ICON_NAMES), numbered on/off, reset to the default, custom types (add / delete), and
 *   the accent bar on/off for all callouts.
 * Changes apply at once (event `tix-callout-styles-changed` on document → the open note redraws)
 * and are saved in vaultMeta.calloutStyles with the notes file on Save.
 * Opened from a callout's edit row ("Styles") and from Numbering → Callout.
 */

import { escapeHtml } from '../02_Utils.js';
import { Icon, CALLOUT_ICON_NAMES } from '../04_Icons.js';
import {
  GetCalloutTypes, GetCalloutType, SetCalloutTypeStyle, ResetCalloutTypeStyle, AddCustomCalloutType,
  RemoveCustomCalloutType, GetCalloutAccentBar, SetCalloutAccentBar
} from './01_Callout_Types.js';
import { CalloutBoxHTML } from './03_Callout_Render.js';

if (typeof document !== 'undefined' && !document.getElementById('callout-styles-page-styles')) {
  const style = document.createElement('style');
  style.id = 'callout-styles-page-styles';
  style.textContent = `
    .cs-overlay { position: fixed; inset: 0; z-index: 200; background: rgba(5, 7, 12, .55); display: flex; align-items: center; justify-content: center; padding: 16px; }
    .cs-dialog { width: min(920px, 100%); max-height: min(720px, calc(100vh - 32px)); display: flex; flex-direction: column; border-radius: 16px;
      border: 1px solid var(--border, #2a2e40); background: var(--card, #1c1f2e); color: var(--text, #e8eaf2); box-shadow: 0 24px 60px rgba(0,0,0,.5);
      font: 13px Inter, system-ui, sans-serif; overflow: hidden; }
    .cs-head { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border, #2a2e40); }
    .cs-head h2 { flex: 1; margin: 0; font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .cs-x { width: 30px; height: 30px; border-radius: 8px; border: 1px solid transparent; background: transparent; color: var(--text-secondary, #a0a4b8); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .cs-x:hover { border-color: var(--border, #2a2e40); color: var(--text, #e8eaf2); }
    .cs-main { display: grid; grid-template-columns: 210px 1fr; min-height: 0; flex: 1; }
    .cs-list { border-right: 1px solid var(--border, #2a2e40); overflow: auto; padding: 8px; display: flex; flex-direction: column; gap: 2px; }
    .cs-item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 7px 9px; border-radius: 9px; border: none; background: transparent; color: var(--text, #e8eaf2); cursor: pointer; text-align: left; font: inherit; }
    .cs-item:hover { background: var(--surface-hover, rgba(255,255,255,.05)); }
    .cs-item.active { background: rgba(139, 109, 255, .16); }
    .cs-item .cs-dot { color: var(--co-ac); display: inline-flex; }
    [data-theme="light"] .cs-item .cs-dot { color: var(--co-ac-l); }
    .cs-item .cs-tag { margin-left: auto; font-size: 10px; color: var(--text-dim, #6b7088); }
    .cs-new { display: flex; gap: 6px; padding: 8px 2px 2px; margin-top: 6px; border-top: 1px solid var(--border, #2a2e40); }
    .cs-new input { flex: 1; min-width: 0; height: 30px; padding: 0 8px; border-radius: 8px; border: 1px solid var(--border, #2a2e40); background: var(--surface, #181b27); color: var(--text, #e8eaf2); font: inherit; }
    .cs-edit { overflow: auto; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
    .cs-previews { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .cs-pv { border-radius: 12px; padding: 12px; font-family: Georgia, 'Times New Roman', serif; font-size: 14.5px; }
    .cs-pv.light { background: #ffffff; border: 1px solid #e2e4ec; }
    .cs-pv.dark { background: #1c1f2e; border: 1px solid #2a2e40; }
    .cs-pv-label { font: 600 10.5px Inter, system-ui, sans-serif; letter-spacing: .04em; text-transform: uppercase; margin-bottom: 6px; }
    .cs-pv.light .cs-pv-label { color: #6b7088; } .cs-pv.dark .cs-pv-label { color: #a0a4b8; }
    .cs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .cs-box { border: 1px solid var(--border, #2a2e40); border-radius: 12px; padding: 10px 12px; }
    .cs-box h3 { margin: 0 0 8px; font-size: 12px; font-weight: 700; color: var(--text-secondary, #a0a4b8); display: flex; align-items: center; gap: 6px; }
    .cs-color { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .cs-color label { width: 82px; color: var(--text-secondary, #a0a4b8); font-size: 12px; }
    .cs-color input[type=color] { width: 34px; height: 26px; padding: 0; border: 1px solid var(--border, #2a2e40); border-radius: 6px; background: transparent; cursor: pointer; }
    .cs-color code { font-size: 11.5px; color: var(--text-dim, #6b7088); }
    .cs-contrast { font-size: 11px; margin-left: auto; }
    .cs-contrast.bad { color: #f59e0b; } .cs-contrast.good { color: var(--text-dim, #6b7088); }
    .cs-icons { display: grid; grid-template-columns: repeat(auto-fill, minmax(34px, 1fr)); gap: 4px; }
    .cs-icon { height: 34px; border-radius: 8px; border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text-secondary, #a0a4b8); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .cs-icon:hover { color: var(--text, #e8eaf2); border-color: var(--text-dim, #6b7088); }
    .cs-icon.active { color: #fff; background: var(--accent, #8b6dff); border-color: transparent; }
    .cs-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .cs-row label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
    .cs-btn { height: 30px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--border, #2a2e40); background: transparent; color: var(--text, #e8eaf2); font: 600 12px Inter, system-ui, sans-serif; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
    .cs-btn:hover:not(:disabled) { border-color: var(--accent, #8b6dff); color: var(--accent, #8b6dff); }
    .cs-btn:disabled { opacity: .45; cursor: not-allowed; }
    .cs-btn.primary { background: var(--accent, #8b6dff); color: #fff; border-color: transparent; }
    .cs-btn.primary:hover { filter: brightness(1.1); color: #fff; }
    .cs-btn.danger { color: #ef4444; border-color: rgba(239, 68, 68, .45); }
    .cs-foot { display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-top: 1px solid var(--border, #2a2e40); }
    .cs-foot p { flex: 1; margin: 0; color: var(--text-dim, #6b7088); font-size: 11.5px; }
    .cs-err { color: #ef4444; font-size: 11.5px; padding: 4px 2px 0; }
    @media (max-width: 720px) { .cs-main { grid-template-columns: 1fr; } .cs-list { max-height: 150px; border-right: none; border-bottom: 1px solid var(--border, #2a2e40); }
      .cs-previews, .cs-grid { grid-template-columns: 1fr; } }
  `;
  document.head.appendChild(style);
}

function csNotify() {
  document.dispatchEvent(new CustomEvent('tix-callout-styles-changed'));
}

// WCAG contrast of two #rrggbb colours
function csLum(hex) {
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
export function CalloutContrast(a, b) {
  const [x, y] = [csLum(a), csLum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const CS_SAMPLE = 'The couple-stress tensor <i>μ<sub>ij</sub></i> is symmetric when the rotations are small.';

/** Opens the page; `selected` = the type to show first. */
export function OpenCalloutStylesPage(selected = 'Theorem') {
  document.getElementById('callout-styles-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.className = 'cs-overlay';
  overlay.id = 'callout-styles-overlay';
  overlay.innerHTML = `<div class="cs-dialog" role="dialog" aria-label="Callout styles">
    <div class="cs-head"><h2>${Icon('palette', { size: 17 })} Callout styles</h2>
      <label class="cs-row" title="A thin bar in the accent colour on the left of every callout"><input type="checkbox" data-cs="bar"${GetCalloutAccentBar() ? ' checked' : ''}> Accent bar</label>
      <button type="button" class="cs-x" data-cs="close" title="Close (Esc)">${Icon('x', { size: 16 })}</button></div>
    <div class="cs-main"><div class="cs-list"></div><div class="cs-edit"></div></div>
    <div class="cs-foot"><p>Applies to every note. Saved with your notes file when you press Save.</p><button type="button" class="cs-btn primary" data-cs="close">Done</button></div>
  </div>`;
  document.body.appendChild(overlay);
  let current = GetCalloutType(selected).unknown ? 'Theorem' : GetCalloutType(selected).name;
  const listEl = overlay.querySelector('.cs-list');
  const editEl = overlay.querySelector('.cs-edit');

  const drawList = () => {
    listEl.innerHTML = GetCalloutTypes().map(t => `<button type="button" class="cs-item${t.name === current ? ' active' : ''}" data-type="${escapeHtml(t.name)}" style="--co-ac:${t.dark.accent};--co-ac-l:${t.light.accent}">
      <span class="cs-dot">${Icon(t.icon, { size: 15 })}</span><span>${escapeHtml(t.name)}</span><span class="cs-tag">${t.custom ? 'custom' : (t.changed ? 'changed' : '')}</span></button>`).join('')
      + `<div class="cs-new"><input type="text" maxlength="32" placeholder="New type, e.g. Axiom" data-cs="new-name"><button type="button" class="cs-btn" data-cs="add" title="Add a callout type">${Icon('plus', { size: 13 })}</button></div><div class="cs-err" data-cs="err"></div>`;
    listEl.querySelectorAll('.cs-item').forEach(b => b.addEventListener('click', () => { current = b.getAttribute('data-type'); drawList(); drawEdit(); }));
    const nameIn = listEl.querySelector('[data-cs="new-name"]');
    const add = () => {
      try { const t = AddCustomCalloutType(nameIn.value, current); current = t.name; csNotify(); drawList(); drawEdit(); }
      catch (e) { listEl.querySelector('[data-cs="err"]').textContent = e.message; }
    };
    listEl.querySelector('[data-cs="add"]').addEventListener('click', add);
    nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  };

  const previews = (t) => `<div class="cs-pv light"><div class="cs-pv-label">Light</div>${CalloutBoxHTML({ type: t, label: t.numbered ? '1' : '', title: 'Couple stress', contentHtml: CS_SAMPLE, forceMode: 'light' })}</div>
    <div class="cs-pv dark"><div class="cs-pv-label">Dark</div>${CalloutBoxHTML({ type: t, label: t.numbered ? '1' : '', title: 'Couple stress', contentHtml: CS_SAMPLE, forceMode: 'dark' })}</div>`;
  const contrastNote = (bg, ac) => { const c = CalloutContrast(bg, ac); return `<span class="cs-contrast ${c < 3 ? 'bad' : 'good'}" title="Contrast of the accent on the background">${c.toFixed(1)}:1${c < 3 ? ' — hard to read' : ''}</span>`; };

  const drawEdit = () => {
    const t = GetCalloutType(current);
    const colorRow = (mode, key, label) => `<div class="cs-color"><label>${label}</label><input type="color" data-mode="${mode}" data-key="${key}" value="${t[mode][key]}"><code>${t[mode][key]}</code>${key === 'accent' ? contrastNote(t[mode].bg, t[mode].accent) : ''}</div>`;
    editEl.innerHTML = `<div class="cs-previews">${previews(t)}</div>
      <div class="cs-grid">
        <div class="cs-box"><h3>${Icon('sparkles', { size: 13 })} Light mode</h3>${colorRow('light', 'bg', 'Background')}${colorRow('light', 'accent', 'Accent')}</div>
        <div class="cs-box"><h3>${Icon('sparkles', { size: 13 })} Dark mode</h3>${colorRow('dark', 'bg', 'Background')}${colorRow('dark', 'accent', 'Accent')}</div>
      </div>
      <div class="cs-box"><h3>Symbol</h3><div class="cs-icons">${CALLOUT_ICON_NAMES.map(n => `<button type="button" class="cs-icon${n === t.icon ? ' active' : ''}" data-icon="${n}" title="${n}" aria-label="${n}">${Icon(n, { size: 16 })}</button>`).join('')}</div></div>
      <div class="cs-row">
        <label><input type="checkbox" data-cs="numbered"${t.numbered ? ' checked' : ''}> Numbered (${escapeHtml(t.name)} 1, ${escapeHtml(t.name)} 2 …)</label>
        <span style="flex:1"></span>
        ${t.custom ? `<button type="button" class="cs-btn danger" data-cs="delete">${Icon('trash', { size: 13 })} Delete type</button>` : `<button type="button" class="cs-btn" data-cs="reset"${t.changed ? '' : ' disabled'}>${Icon('rotate-ccw', { size: 13 })} Reset to default</button>`}
      </div>`;
    const refreshPreview = () => { editEl.querySelector('.cs-previews').innerHTML = previews(GetCalloutType(current)); };
    let timer = null;
    editEl.querySelectorAll('input[type=color]').forEach(inp => {
      inp.addEventListener('input', () => {
        const mode = inp.getAttribute('data-mode'); const key = inp.getAttribute('data-key');
        SetCalloutTypeStyle(current, { [mode]: { [key]: inp.value } });
        inp.nextElementSibling.textContent = inp.value;
        const tt = GetCalloutType(current);
        const cn = inp.closest('.cs-box').querySelector('.cs-contrast');
        if (cn) cn.outerHTML = contrastNote(tt[mode].bg, tt[mode].accent);
        refreshPreview();
        clearTimeout(timer); timer = setTimeout(() => { csNotify(); drawList(); }, 250);
      });
    });
    editEl.querySelectorAll('[data-icon]').forEach(b => b.addEventListener('click', () => {
      SetCalloutTypeStyle(current, { icon: b.getAttribute('data-icon') }); csNotify(); drawList(); drawEdit();
    }));
    editEl.querySelector('[data-cs="numbered"]').addEventListener('change', (e) => { SetCalloutTypeStyle(current, { numbered: e.target.checked }); csNotify(); drawList(); drawEdit(); });
    const rs = editEl.querySelector('[data-cs="reset"]');
    if (rs) rs.addEventListener('click', () => { ResetCalloutTypeStyle(current); csNotify(); drawList(); drawEdit(); });
    const del = editEl.querySelector('[data-cs="delete"]');
    if (del) del.addEventListener('click', () => {
      if (!window.confirm(`Delete the callout type "${current}"? Callouts of this type keep their text and show with the Note look.`)) return;
      RemoveCustomCalloutType(current); current = 'Theorem'; csNotify(); drawList(); drawEdit();
    });
  };

  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey, true); };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
  overlay.querySelectorAll('[data-cs="close"]').forEach(b => b.addEventListener('click', close));
  overlay.querySelector('[data-cs="bar"]').addEventListener('change', (e) => { SetCalloutAccentBar(e.target.checked); csNotify(); drawEdit(); });
  drawList();
  drawEdit();
  return overlay;
}

if (typeof window !== 'undefined') window.OpenCalloutStylesPage = OpenCalloutStylesPage;
