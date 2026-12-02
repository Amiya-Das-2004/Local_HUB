/**
 * 03_Notes/B_Editor_View/01_Blocks/Block_Item.js
 * Dispatcher component that wraps and renders individual block types.
 */

import { renderBlockContent } from './Block_Dispatcher.js';
import { AttachBreakableToggle } from '../../I_PDF_Export/05_Block_Breakable.js';

export function CreateBlockItem({
  block,
  index,
  totalBlocks,
  isEditing,
  isEditMode,
  allNotes,
  prefix = '',
  figureInfo = null,
  eqInfo = null,
  figureMap = null,
  eqMap = null,
  prefixMap = null,
  isDocked = false,
  note = null,
  pickerState = null,
  onPickBlock = null,
  onStartPicking = null,
  onCancelPicking = null,
  onConfigUpdate = null,
  onUpdate,
  onSelect,
  onDone,
  onMoveUp,
  onMoveDown,
  onDelete,
  onInsertBelow
}) {
  const wrap = document.createElement('section');
  const isHeading = block.type === 'heading';
  const isFirst = index === 0;
  const headingMargin = isHeading && !isEditing
    ? (isFirst ? 'mt-0.5 mb-1.5' : (block.level === 'h1' ? 'mt-4 mb-1.5' : (block.level === 'h2' ? 'mt-3.5 mb-1' : 'mt-2.5 mb-0.5')))
    : 'my-0.5';

  const isPickerTarget = pickerState && (block.id === pickerState.targetBlockId);
  const isPickable = pickerState && !isPickerTarget && block.type !== 'columns' && block.type !== 'multicolumn' && block.type !== 'multi-column';

  if (isPickable) {
    wrap.className = 'notes-block-item group relative px-2.5 my-2 rounded-xl border-2 border-dashed border-cyan-400/90 bg-cyan-500/10 hover:bg-cyan-500/20 hover:border-cyan-300 shadow-md cursor-pointer transition-all duration-150 ring-2 ring-cyan-400/20 select-none';
    const pickBadge = document.createElement('div');
    pickBadge.className = 'absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] shadow-sm flex items-center gap-1.5 z-20 cursor-pointer animate-pulse select-none';
    pickBadge.innerHTML = `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 5v14M5 12h14"/></svg><span>Move to Column</span>`;
    wrap.appendChild(pickBadge);

    wrap.addEventListener('click', (e) => {
      e.stopPropagation();
      if (onPickBlock) onPickBlock(block, index);
    });
  } else if (isPickerTarget) {
    wrap.className = 'notes-block-item group relative px-2.5 my-2 rounded-xl border-2 border-purple-500 bg-[var(--surface)] shadow-xl ring-4 ring-purple-500/20';
  } else {
    wrap.className = `notes-block-item group relative px-2.5 ${headingMargin} rounded-lg border transition-all duration-200 ease-out ${
      isEditing
        ? 'border-purple-500 bg-[var(--surface)] shadow-lg py-1'
        : (isEditMode ? 'border-transparent hover:border-[var(--border)] cursor-pointer py-0' : 'border-transparent py-0')
    }`;
    wrap.style.transition = 'border-color 0.22s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.22s cubic-bezier(0.16, 1, 0.3, 1), padding 0.2s ease, background-color 0.2s ease';

    if (isEditMode) {
      wrap.addEventListener('click', (e) => {
        // Interactive controls inside a rendered block (task checkboxes, form fields,
        // links) act in place — they must not flip the block into edit mode, which
        // re-renders it (the checkbox jumped and the toggle was lost).
        if (isEditing || e.target.closest('button, input, select, textarea, label, a[href], .live-checkbox')) return;
        // A mouse drag that selected text ends in a click: keep the selection (for copying)
        // instead of re-rendering the block into edit mode, which would drop it.
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.rangeCount && sel.getRangeAt(0).intersectsNode(wrap)) return;
        // Hand the click point to the editor so it can restore the caret exactly where
        // the user clicked when the block switches into edit mode.
        if (onSelect) onSelect({ clientX: e.clientX, clientY: e.clientY });
      });
    }
  }

  // Docked badge: this block is referenced by a Callout / Multi-Column container
  if (isDocked && isEditMode) {
    const dockBadge = document.createElement('div');
    dockBadge.className = 'absolute -top-2 left-3 px-2 py-0.5 rounded-full bg-purple-600/90 text-white font-bold text-[9px] shadow-sm z-10 select-none pointer-events-none';
    dockBadge.textContent = '⧉ docked';
    wrap.appendChild(dockBadge);
  }

  // Unified Action Parameters passed to each block's top toolbar
  const actionHandlers = {
    isEditMode,
    onDone,
    onMoveUp,
    onMoveDown,
    onDelete,
    onInsertBelow,
    index,
    totalBlocks,
    figureInfo,
    eqInfo,
    figureMap,
    eqMap,
    prefixMap,
    isDocked,
    prefix,
    note,
    onConfigUpdate,
    pickerState,
    onStartPicking,
    onCancelPicking
  };

  const blockEl = renderBlockContent(block, isEditing, onUpdate, allNotes, actionHandlers);
  wrap.appendChild(blockEl);
  // PDF: "Breakable" toggle in the action row (text, image, table, callout, columns)
  if (isEditing) AttachBreakableToggle(wrap, block, onUpdate);
  if (blockEl && typeof blockEl.__blockCleanup === 'function') {
    wrap.__blockCleanup = () => blockEl.__blockCleanup();
  }
  return wrap;
}
