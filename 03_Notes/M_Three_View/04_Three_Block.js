/**
 * 03_Notes/M_Three_View/04_Three_Block.js
 * "3D view" block (type 'three'): JavaScript code that builds a three.js scene.
 *   View mode: shows the saved snapshot picture (or a "Press Run" box). ▶ Run starts the live
 *              view (rotate / zoom / pan); Snapshot saves the current picture + camera pose;
 *              Reset view; Stop. Code runs only after a click on Run.
 *   Edit mode: the same stage, Fit % (width), Height (px), Border, a code editor,
 *              "Learn three.js" (opens the tutorial note), figure numbering / tag / caption.
 * Saved fields: code, width (10–100 %), height (px), snapshot (asset:<hash>, stored once like
 * images), camera ({ position, target, zoom }), hasBorder, caption, tag, allowNumbering.
 * The PDF prints the snapshot picture (buttons are hidden in print).
 */

import { escapeHtml } from '../02_Utils.js';
import { getBlockActionsHTML, initBlockActions } from '../B_Editor_View/01_Blocks/Block_Actions.js';
import { applyFigureAttributes, formatFigureCaptionText, appendFigureCaption } from '../B_Editor_View/01_Blocks/Figure_Utils.js';
import { createCodeEditor } from '../B_Editor_View/01_Blocks/Block_Textarea.js';
import { PutAsset, ResolveAssetUrl } from '../Writing_Engine/Asset_Store.js';
import { StartThreeLiveView } from './03_Three_Live_View.js';
import { OpenThreeTutorialNote } from './05_Three_Tutorial.js';
import { THREE_DEFAULT_CODE, THREE_DEFAULT_HEIGHT, THREE_MIN_HEIGHT, THREE_MAX_HEIGHT } from './00_Three_Defaults.js';

const THREE_SVG = {
  cube: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  stop: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
  camera: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/></svg>',
  reset: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  book: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>'
};

function ensureThreeBlockStyles() {
  if (typeof document === 'undefined' || document.getElementById('three-block-styles')) return;
  const st = document.createElement('style');
  st.id = 'three-block-styles';
  st.textContent = `
    .three-stage { position: relative; margin: 0 auto; max-width: 100%; border-radius: 8px; overflow: hidden; }
    .three-stage.has-border { border: 1px solid var(--border); }
    .three-stage img.three-snapshot { display: block; width: 100%; height: auto; }
    .three-placeholder { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 6px; color: var(--text-dim); background: var(--surface); border: 1px dashed var(--border); border-radius: 8px;
      font-size: 12.5px; text-align: center; padding: 12px; box-sizing: border-box; }
    .three-stage-bar { position: absolute; right: 8px; bottom: 8px; z-index: 3; display: flex; gap: 6px; }
    .three-stage-btn { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px; border-radius: 7px;
      font: 600 11.5px/1 system-ui, sans-serif; cursor: pointer; border: 1px solid rgba(15,23,42,.18);
      background: rgba(255,255,255,.92); color: #1e293b; box-shadow: 0 1px 3px rgba(0,0,0,.15); }
    .three-stage-btn:hover { background: #fff; }
    .three-stage-btn.is-primary { background: #7c3aed; border-color: #7c3aed; color: #fff; }
    .three-stage-btn.is-primary:hover { background: #6d28d9; }
    .three-stage-btn:disabled { opacity: .6; cursor: default; }
    .three-stage .three-stage-bar { opacity: .9; }
    .three-error { margin-top: 6px; padding: 8px 10px; border-radius: 8px; border: 1px solid #dc2626;
      background: rgba(220,38,38,.08); color: #dc2626; font: 12px/1.45 ui-monospace, monospace; white-space: pre-wrap; text-align: left; }
    html.dark .three-error, .dark .three-error { color: #fca5a5; border-color: #f87171; }
    .three-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 4; transition: opacity .35s ease; }
    .three-help { font-size: 11px; color: var(--text-dim); line-height: 1.5; }
    .three-help code { font-family: ui-monospace, monospace; font-size: 10.5px; padding: 0 3px; border-radius: 4px; background: var(--surface); border: 1px solid var(--border); }
    @media print {
      .three-stage-bar, .three-error { display: none !important; }
      .three-stage.is-placeholder { height: auto !important; }
      .three-stage.is-placeholder .three-placeholder { height: auto; padding: 8px; font-size: 10pt; }
      .three-stage.is-placeholder .three-placeholder svg, .three-stage.is-placeholder .three-placeholder div + div { display: none; }
    }
  `;
  document.head.appendChild(st);
}

function clampThreeWidth(v) {
  const n = parseInt(v, 10);
  return (!isNaN(n) && n >= 10 && n <= 100) ? n : 100;
}

function clampThreeHeight(v) {
  const n = parseInt(v, 10);
  if (isNaN(n)) return THREE_DEFAULT_HEIGHT;
  return Math.min(THREE_MAX_HEIGHT, Math.max(THREE_MIN_HEIGHT, n));
}

function threeErrorText(err) {
  if (!err) return 'Unknown error';
  const name = err.name && err.name !== 'Error' ? `${err.name}: ` : '';
  return `${name}${err.message || String(err)}`;
}

/**
 * The picture area shared by both modes: snapshot / placeholder, or the live view.
 * getCode() gives the code to run; save(fields) stores block fields.
 */
function createThreeStage(block, { getCode, save, width, height, hasBorder }) {
  ensureThreeBlockStyles();
  const el = document.createElement('div');
  const stage = document.createElement('div');
  stage.className = 'three-stage';
  const errorBox = document.createElement('div');
  errorBox.className = 'three-error';
  errorBox.hidden = true;
  el.append(stage, errorBox);

  let curWidth = width;
  let curHeight = height;
  let live = null;
  let starting = false;

  const setError = (err) => {
    errorBox.hidden = !err;
    errorBox.textContent = err ? `3D view error — ${threeErrorText(err)}` : '';
  };

  const btn = (cls, icon, label, title, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `three-stage-btn ${cls}`;
    b.innerHTML = `${icon}<span>${label}</span>`;
    b.title = title;
    b.addEventListener('click', (e) => { e.stopPropagation(); onClick(b); });
    return b;
  };

  const applyBox = () => {
    stage.style.width = `${curWidth}%`;
    stage.classList.toggle('has-border', Boolean(hasBorder));
  };

  // Picture mode: snapshot (keeps its own shape) or a placeholder box of the chosen height.
  const showPicture = () => {
    stage.innerHTML = '';
    stage.style.height = '';
    applyBox();
    const src = block.snapshot ? ResolveAssetUrl(block.snapshot) : '';
    stage.classList.toggle('is-placeholder', !src);
    if (src) {
      const img = document.createElement('img');
      img.className = 'three-snapshot';
      img.src = src;
      img.alt = block.caption ? `3D view: ${block.caption}` : '3D view snapshot';
      img.draggable = false;
      stage.appendChild(img);
    } else {
      stage.style.height = `${curHeight}px`;
      const ph = document.createElement('div');
      ph.className = 'three-placeholder';
      ph.innerHTML = `${THREE_SVG.cube.replace(/width="14" height="14"/, 'width="28" height="28"')}
        <div><b>3D view</b> — press Run to draw it.</div>
        <div>Turn it to a good angle, then press Snapshot to keep that picture.</div>`;
      stage.appendChild(ph);
    }
    const bar = document.createElement('div');
    bar.className = 'three-stage-bar';
    bar.appendChild(btn('is-primary', THREE_SVG.play, starting ? 'Loading…' : 'Run', 'Run the code and show the 3D view (rotate, zoom, pan)', () => run()));
    stage.appendChild(bar);
  };

  // Live mode: the canvas fills a box of the chosen height; buttons for snapshot / reset / stop.
  const showLiveBar = () => {
    const bar = document.createElement('div');
    bar.className = 'three-stage-bar';
    bar.append(
      btn('', THREE_SVG.camera, 'Snapshot', 'Save this picture (and camera angle) — shown when the note opens and printed in the PDF', () => takeSnapshot()),
      btn('', THREE_SVG.reset, 'Reset view', 'Back to the camera angle set by the code', () => live && live.resetView()),
      btn('', THREE_SVG.stop, 'Stop', 'Stop the 3D view and show the saved picture', () => stop())
    );
    stage.appendChild(bar);
  };

  const flash = () => {
    const f = document.createElement('div');
    f.className = 'three-flash';
    stage.appendChild(f);
    requestAnimationFrame(() => {
      f.style.opacity = '0.7';
      setTimeout(() => { f.style.opacity = '0'; setTimeout(() => f.remove(), 400); }, 90);
    });
  };

  const takeSnapshot = () => {
    if (!live) return;
    try {
      const shot = live.snapshot();
      if (!shot) return;
      const ref = PutAsset(shot.dataUrl);
      block.snapshot = ref;
      block.camera = shot.camera;
      save({ snapshot: ref, camera: shot.camera });
      flash();
      if (typeof window !== 'undefined' && window.ShowStructureToast) {
        window.ShowStructureToast('Snapshot saved — the note shows this picture until you press Run', { undo: false, ms: 3000 });
      }
    } catch (err) {
      setError(err);
    }
  };

  const stop = () => {
    if (live) live.stop(); // onStopped → showPicture
  };

  const run = () => {
    if (starting) return;
    if (live) live.stop();
    setError(null);
    starting = true;
    stage.innerHTML = '';
    stage.classList.remove('is-placeholder');
    applyBox();
    stage.style.height = `${curHeight}px`;
    const host = document.createElement('div');
    host.style.cssText = 'position:absolute;inset:0;';
    stage.appendChild(host);
    const view = StartThreeLiveView(host, {
      code: getCode(),
      cameraPose: block.camera || null,
      onError: (err) => setError(err),
      onStopped: () => {
        if (live === view) live = null;
        if (el.isConnected || stage.isConnected) showPicture();
      }
    });
    live = view;
    view.ready.then(() => {
      starting = false;
      if (live === view && view.isRunning()) showLiveBar();
    }).catch((err) => {
      starting = false;
      setError(err);
      if (live === view) live = null;
      showPicture();
    });
  };

  showPicture();

  return {
    el,
    run,
    stop,
    isLive: () => Boolean(live),
    setWidth(w) { curWidth = w; applyBox(); },
    setHeight(h) {
      curHeight = h;
      if (live || !block.snapshot) stage.style.height = `${curHeight}px`;
    },
    setBorder(on) { hasBorder = on; applyBox(); },
    cleanup() { if (live) live.stop(); }
  };
}

export function renderThreeBlock(block, isEditing = false, onUpdate = null, { onDone = null, onMoveUp = null, onMoveDown = null, onDelete = null, index = 0, totalBlocks = 1, figureInfo = null } = {}) {
  ensureThreeBlockStyles();
  const container = document.createElement('div');
  container.className = 'w-full my-1';
  const caption = block.caption || '';
  const allowNumbering = block.allowNumbering !== false;
  const tag = block.tag || '';
  const figNumber = figureInfo ? figureInfo.figNumber : null;
  const figLabel = figureInfo ? (figureInfo.label || (figureInfo.figNumber !== null && figureInfo.figNumber !== undefined ? String(figureInfo.figNumber) : null)) : null;
  const showCaptions = figureInfo ? figureInfo.showCaptions !== false : true;
  const code = typeof block.code === 'string' ? block.code : THREE_DEFAULT_CODE;
  let curWidth = clampThreeWidth(block.width);
  let curHeight = clampThreeHeight(block.height);
  let curBorder = Boolean(block.hasBorder);
  const save = (fields) => { if (onUpdate) onUpdate(fields); };

  // 1. View mode
  if (!isEditing) {
    const wrap = document.createElement('figure');
    wrap.className = 'my-1 py-2 flex flex-col items-stretch w-full select-text box-border';
    applyFigureAttributes(wrap, { tag, figNumber, label: figLabel });
    const stage = createThreeStage(block, { getCode: () => code, save, width: curWidth, height: curHeight, hasBorder: curBorder });
    wrap.appendChild(stage.el);
    const captionText = showCaptions ? formatFigureCaptionText({ caption, allowNumbering, figNumber, label: figLabel }) : '';
    appendFigureCaption(wrap, captionText);
    container.appendChild(wrap);
    container.__blockCleanup = () => stage.cleanup();
    return container;
  }

  // 2. Edit mode
  applyFigureAttributes(container, { tag, figNumber, label: figLabel });
  const editWrap = document.createElement('div');
  editWrap.className = 'tikz-edit-workspace flex flex-col gap-1.5 my-0.5 w-full relative';
  const borderOnCls = 'border-purple-500 bg-purple-500/15 text-purple-400 shadow-xs';
  const borderOffCls = 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-dim)] opacity-70';
  const numInputCls = 'w-12 h-5 text-center font-mono text-xs font-semibold text-[var(--text)] bg-transparent border-none outline-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none';
  editWrap.innerHTML = `
    <div class="tikz-edit-header flex items-center justify-between gap-1.5 w-full pb-1.5 border-b border-[var(--border)] select-none flex-wrap">
      <div class="flex items-center gap-1.5 flex-wrap min-w-0">
        <span class="text-xs font-bold text-[var(--text)] px-1 flex items-center gap-1">${THREE_SVG.cube}3D view</span>
        <button type="button" class="btn-three-run h-7 px-2.5 rounded text-[11px] font-bold bg-[var(--accent,#8b6dff)] hover:opacity-90 text-white shadow-xs flex items-center gap-1 cursor-pointer" title="Run the code (restarts the 3D view)">${THREE_SVG.play}<span>Run</span></button>
        <div class="flex items-center gap-1 h-7 px-2 rounded-md border border-[var(--border)] bg-[var(--surface)] text-xs" title="Width of the view, % of the page width (10–100)">
          <span class="text-[11px] font-semibold text-[var(--text-dim)]">Width:</span>
          <input type="number" min="10" max="100" step="5" class="three-width-input ${numInputCls}" value="${curWidth}" />
          <span class="text-[11px] font-mono font-bold text-[var(--text-dim)]">%</span>
        </div>
        <div class="flex items-center gap-1 h-7 px-2 rounded-md border border-[var(--border)] bg-[var(--surface)] text-xs" title="Height of the view in pixels (${THREE_MIN_HEIGHT}–${THREE_MAX_HEIGHT})">
          <span class="text-[11px] font-semibold text-[var(--text-dim)]">Height:</span>
          <input type="number" min="${THREE_MIN_HEIGHT}" max="${THREE_MAX_HEIGHT}" step="20" class="three-height-input ${numInputCls}" value="${curHeight}" />
          <span class="text-[11px] font-mono font-bold text-[var(--text-dim)]">px</span>
        </div>
        <button type="button" class="btn-border-toggle h-7 px-2.5 py-0 text-xs font-semibold rounded-md border flex items-center gap-1.5 cursor-pointer ${curBorder ? borderOnCls : borderOffCls}" title="Border around the view">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"></rect></svg><span>Border</span>
        </button>
        <button type="button" class="btn-three-learn notes-ghost-btn h-7 px-2.5 py-0 text-[11px] font-medium flex items-center gap-1.5" title="Open the 'Learn three.js' note (step-by-step lessons); it is added to your notes the first time">${THREE_SVG.book}<span>Learn three.js</span></button>
      </div>
      ${getBlockActionsHTML({ index, totalBlocks, deleteTitle: 'Delete 3D view block' })}
    </div>
    <div class="three-stage-mount w-full"></div>
    <div class="three-editor-mount w-full"></div>
    <div class="three-help">Ready to use in the code: <code>THREE</code> <code>scene</code> <code>camera</code> <code>controls</code> <code>lights</code> <code>renderer</code> <code>ui.slider</code> <code>ui.checkbox</code> <code>ui.button</code> <code>ui.text</code> <code>onFrame</code> <code>view</code>. Press Run to see changes.</div>
    <div class="flex flex-col gap-2 w-full pt-1.5 border-t border-[var(--border)]">
      <div class="flex items-center gap-3 w-full flex-wrap">
        <label class="flex items-center gap-1.5 text-xs text-[var(--text)] font-semibold cursor-pointer select-none">
          <input type="checkbox" class="allow-numbering-cb w-4 h-4 rounded accent-purple-500 cursor-pointer" ${allowNumbering ? 'checked' : ''} />
          <span>Allow Numbering</span>
        </label>
        <div class="flex items-center gap-1.5 flex-1 min-w-[140px]">
          <span class="text-[11px] font-mono text-[var(--text-dim)] select-none">Tag:</span>
          <input type="text" class="tag-input text-xs font-mono px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] outline-none focus:border-purple-500 text-[var(--text)] w-full" placeholder="e.g. beam3d" value="${escapeHtml(tag)}" />
        </div>
      </div>
      <textarea class="caption-input text-xs p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] w-full outline-none focus:border-purple-500 text-[var(--text)] resize-y min-h-[44px]" style="font-family: var(--note-font-family, inherit);" placeholder="Caption (optional)...">${escapeHtml(caption)}</textarea>
    </div>
  `;

  const codeEditor = createCodeEditor({
    blockId: block.id,
    value: code,
    placeholder: '// three.js code, e.g.\nscene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));',
    badge: 'three.js',
    minHeight: '160px',
    height: '240px',
    enableFolding: true,
    onInput: (val) => save({ code: val }),
    onChange: (val) => save({ code: val })
  });
  editWrap.querySelector('.three-editor-mount').appendChild(codeEditor);
  const getEditorCode = () => (codeEditor.getValue ? codeEditor.getValue() : codeEditor.textarea.value);

  const stage = createThreeStage(block, { getCode: getEditorCode, save, width: curWidth, height: curHeight, hasBorder: curBorder });
  editWrap.querySelector('.three-stage-mount').appendChild(stage.el);

  editWrap.querySelector('.btn-three-run').addEventListener('click', (e) => {
    e.stopPropagation();
    save({ code: getEditorCode() });
    stage.run();
  });

  editWrap.querySelector('.btn-three-learn').addEventListener('click', (e) => {
    e.stopPropagation();
    OpenThreeTutorialNote();
  });

  const widthInput = editWrap.querySelector('.three-width-input');
  const commitWidth = (final) => {
    const n = parseInt(widthInput.value, 10);
    if (!final && (isNaN(n) || n < 10 || n > 100)) return;
    curWidth = clampThreeWidth(isNaN(n) ? 100 : Math.min(100, Math.max(10, n)));
    if (final) widthInput.value = curWidth;
    block.width = curWidth;
    stage.setWidth(curWidth);
    save({ width: curWidth });
  };
  widthInput.addEventListener('input', () => commitWidth(false));
  widthInput.addEventListener('change', () => commitWidth(true));

  const heightInput = editWrap.querySelector('.three-height-input');
  const commitHeight = (final) => {
    const n = parseInt(heightInput.value, 10);
    if (!final && (isNaN(n) || n < THREE_MIN_HEIGHT || n > THREE_MAX_HEIGHT)) return;
    curHeight = clampThreeHeight(n);
    if (final) heightInput.value = curHeight;
    block.height = curHeight;
    stage.setHeight(curHeight);
    save({ height: curHeight });
  };
  heightInput.addEventListener('input', () => commitHeight(false));
  heightInput.addEventListener('change', () => commitHeight(true));

  const borderBtn = editWrap.querySelector('.btn-border-toggle');
  borderBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    curBorder = !curBorder;
    block.hasBorder = curBorder;
    borderBtn.className = `btn-border-toggle h-7 px-2.5 py-0 text-xs font-semibold rounded-md border flex items-center gap-1.5 cursor-pointer ${curBorder ? borderOnCls : borderOffCls}`;
    stage.setBorder(curBorder);
    save({ hasBorder: curBorder });
  });

  // Figure numbering / tag / caption (tags are shared with image and TikZ figures)
  const allowNumberingCb = editWrap.querySelector('.allow-numbering-cb');
  const tagInput = editWrap.querySelector('.tag-input');
  const captionInput = editWrap.querySelector('.caption-input');
  const isTagTaken = (value) => {
    const v = String(value || '').trim().toLowerCase();
    if (!v) return false;
    return figureInfo && figureInfo.usedTags instanceof Set ? figureInfo.usedTags.has(v) : false;
  };
  const paintTagState = () => {
    const dup = isTagTaken(tagInput.value);
    tagInput.classList.toggle('border-red-500', dup);
    tagInput.classList.toggle('text-red-400', dup);
    tagInput.title = dup ? `Tag "${tagInput.value.trim()}" is already used by another figure — pick a different one` : '';
  };
  const triggerMetaUpdate = () => {
    block.allowNumbering = Boolean(allowNumberingCb.checked);
    const candidate = tagInput.value.trim();
    if (!isTagTaken(candidate)) block.tag = candidate;
    block.caption = captionInput.value || '';
    save({ allowNumbering: block.allowNumbering, tag: block.tag, caption: block.caption });
  };
  tagInput.addEventListener('input', () => { paintTagState(); triggerMetaUpdate(); });
  allowNumberingCb.addEventListener('change', triggerMetaUpdate);
  captionInput.addEventListener('input', triggerMetaUpdate);
  paintTagState();

  const copyCode = async (btn) => {
    try { await navigator.clipboard.writeText(getEditorCode()); } catch (_) { return; }
    const orig = btn.innerHTML;
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" class="text-green-400"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    setTimeout(() => { btn.innerHTML = orig; }, 2000);
  };

  initBlockActions(editWrap, {
    onDone: () => {
      block.code = getEditorCode();
      triggerMetaUpdate();
      save({ code: block.code, width: curWidth, height: curHeight, hasBorder: curBorder });
      if (onDone) onDone();
    },
    onCopy: copyCode,
    onMoveUp,
    onMoveDown,
    onDelete
  });

  container.__blockCleanup = () => stage.cleanup();
  container.appendChild(editWrap);
  return container;
}
