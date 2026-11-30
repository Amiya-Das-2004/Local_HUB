/**
 * 03_Notes/L_Callouts/02_Callout_Numbering.js
 * Numbers for callouts ("Theorem 1", "Lemma 2.3", "Example B"). Per note, chosen in the floating
 * toolbar's Numbering popup (Callout section), stored in note.calloutNumbering:
 *   counting : 'none' | 'shared' (one counter for all numbered types, like amsthm) |
 *              'type' (each type counts on its own) | 'section' (shared, restarts at every
 *              top-level heading: 2.1, 2.2 …)
 *   format   : 'numeric' 1 | 'alphabetic' A | 'alphabetic_small' a | 'roman' I | 'roman_small' i
 * Default { counting: 'shared', format: 'numeric' } (the field is absent then). Which types are
 * numbered at all is part of each type's style (01_Callout_Types.js, Callout styles page).
 */

import { SaveNotesState } from '../00_State.js';
import { GetCalloutType } from './01_Callout_Types.js';

export const CALLOUT_NUMBERING_DEFAULT = Object.freeze({ counting: 'shared', format: 'numeric' });
const CO_COUNTINGS = ['none', 'shared', 'type', 'section'];
const CO_FORMATS = ['numeric', 'alphabetic', 'alphabetic_small', 'roman', 'roman_small'];

let activeCalloutNumbers = new Map();

export function GetCalloutNumbering(note) {
  const c = (note && note.calloutNumbering) || {};
  return {
    counting: CO_COUNTINGS.includes(c.counting) ? c.counting : CALLOUT_NUMBERING_DEFAULT.counting,
    format: CO_FORMATS.includes(c.format) ? c.format : CALLOUT_NUMBERING_DEFAULT.format
  };
}

/** patch: { counting?, format? } — unsaved until Save; the default is stored as "no field". */
export function SetCalloutNumbering(note, patch = {}) {
  if (!note) return CALLOUT_NUMBERING_DEFAULT;
  const next = { ...GetCalloutNumbering(note) };
  if (CO_COUNTINGS.includes(patch.counting)) next.counting = patch.counting;
  if (CO_FORMATS.includes(patch.format)) next.format = patch.format;
  if (next.counting === CALLOUT_NUMBERING_DEFAULT.counting && next.format === CALLOUT_NUMBERING_DEFAULT.format) delete note.calloutNumbering;
  else note.calloutNumbering = next;
  SaveNotesState();
  return next;
}

function coRoman(n) {
  const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  map.forEach(([v, s]) => { while (n >= v) { out += s; n -= v; } });
  return out;
}
function coAlpha(n) {
  let out = '';
  while (n > 0) { n--; out = String.fromCharCode(65 + (n % 26)) + out; n = Math.floor(n / 26); }
  return out;
}

/** 3 → '3' | 'C' | 'c' | 'III' | 'iii' */
export function FormatCalloutNumber(n, format = 'numeric') {
  if (format === 'alphabetic') return coAlpha(n);
  if (format === 'alphabetic_small') return coAlpha(n).toLowerCase();
  if (format === 'roman') return coRoman(n);
  if (format === 'roman_small') return coRoman(n).toLowerCase();
  return String(n);
}

const coIsCallout = (b) => b && (b.type === 'block' || b.type === 'theorem');

/**
 * blockId → label for every numbered callout of the note, in reading order.
 * @param {Array} blocks
 * @param {{ counting, format }} cfg
 */
export function ComputeCalloutNumbers(blocks = [], cfg = CALLOUT_NUMBERING_DEFAULT) {
  const map = new Map();
  if (!cfg || cfg.counting === 'none') return map;
  let shared = 0;
  let section = 0;
  const perType = new Map();
  (blocks || []).forEach(b => {
    if (!b) return;
    if (b.type === 'heading' && (b.level || 'h1') === 'h1') {
      section++;
      if (cfg.counting === 'section') shared = 0;
      return;
    }
    if (!coIsCallout(b) || !b.id) return;
    const t = GetCalloutType(b.env || b.blockType || 'Theorem');
    if (!t.numbered) return;
    let n;
    if (cfg.counting === 'type') {
      n = (perType.get(t.name) || 0) + 1;
      perType.set(t.name, n);
    } else {
      n = ++shared;
    }
    const label = FormatCalloutNumber(n, cfg.format);
    map.set(b.id, cfg.counting === 'section' && section > 0 ? `${section}.${label}` : label);
  });
  return map;
}

/** Set by the editor on each render (like the figure / citation maps). */
export function SetActiveCalloutNumbers(map) {
  activeCalloutNumbers = map instanceof Map ? map : new Map();
}

/** The label of a callout block in the note on screen, or ''. */
export function GetCalloutNumberLabel(blockId) {
  return (blockId && activeCalloutNumbers.get(blockId)) || '';
}
