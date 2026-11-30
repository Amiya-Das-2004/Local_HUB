/**
 * 03_Notes/L_Callouts/01_Callout_Types.js
 * Callout types (Theorem, Lemma, …, custom ones) and how each looks: background and accent colour
 * for light and dark mode, an SVG symbol (04_Icons.js CALLOUT_ICON_NAMES) and whether it is numbered.
 *
 * Saved vault-wide in NotesState.vaultMeta.calloutStyles (the notes file / Diary.json), only what
 * differs from the built-in defaults:
 *   { accentBar: false?, types: { Theorem: { light: { bg, accent }, dark: {…}, icon, numbered } },
 *     custom: [{ name, light: { bg, accent }, dark: { bg, accent }, icon, numbered }] }
 * Every change goes through SaveNotesState (unsaved until Save). Blocks keep `env` = the type name;
 * an unknown name (e.g. a custom type that was removed) is drawn with the Note look.
 */

import { NotesState, SaveNotesState } from '../00_State.js';
import { CALLOUT_ICON_NAMES } from '../04_Icons.js';

const coLook = (lbg, lac, dbg, dac, icon, numbered) => ({ light: { bg: lbg, accent: lac }, dark: { bg: dbg, accent: dac }, icon, numbered });

/** Built-in types in menu order. */
export const BUILTIN_CALLOUT_TYPES = Object.freeze({
  Theorem: coLook('#f4f0ff', '#6d28d9', '#262039', '#a78bfa', 'sigma', true),
  Lemma: coLook('#eef0ff', '#4338ca', '#20223d', '#818cf8', 'layers', true),
  Corollary: coLook('#fdf0f6', '#be185d', '#2f1e2b', '#f472b6', 'branch', true),
  Proposition: coLook('#ebf8fb', '#0e7490', '#182c33', '#22d3ee', 'target', true),
  Definition: coLook('#edf4ff', '#1d4ed8', '#1b2538', '#60a5fa', 'book-open', true),
  Example: coLook('#ecf8f2', '#047857', '#192d27', '#34d399', 'flask', true),
  Remark: coLook('#fdf6e7', '#a16207', '#2e2819', '#fbbf24', 'message', true),
  Note: coLook('#ecf6fd', '#0369a1', '#1a2a36', '#38bdf8', 'pin', false),
  Proof: coLook('#f3f4f6', '#4b5563', '#22252f', '#9ca3af', 'square-check', false),
  Tip: coLook('#effaf0', '#15803d', '#1c2d20', '#4ade80', 'lightbulb', false),
  Warning: coLook('#fdf0f1', '#be123c', '#301d23', '#fb7185', 'alert-triangle', false),
  Important: coLook('#fff3ea', '#c2410c', '#33231a', '#fb923c', 'alert-octagon', false),
  Info: coLook('#ebf8f6', '#0f766e', '#182d2b', '#2dd4bf', 'info', false)
});

const CO_HEX = /^#[0-9a-fA-F]{6}$/;
const coClone = (o) => JSON.parse(JSON.stringify(o));

function coSaved() {
  const s = NotesState.vaultMeta && NotesState.vaultMeta.calloutStyles;
  return (s && typeof s === 'object') ? s : {};
}

function coCleanLook(look, base) {
  const out = coClone(base);
  if (!look || typeof look !== 'object') return out;
  ['light', 'dark'].forEach(m => {
    if (look[m] && typeof look[m] === 'object') ['bg', 'accent'].forEach(k => { if (CO_HEX.test(look[m][k] || '')) out[m][k] = look[m][k].toLowerCase(); });
  });
  if (CALLOUT_ICON_NAMES.includes(look.icon)) out.icon = look.icon;
  if (typeof look.numbered === 'boolean') out.numbered = look.numbered;
  return out;
}

/** A clean type name: letters, digits, spaces, - and _; 1–32 characters. */
export function CleanCalloutTypeName(name) {
  const n = String(name || '').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 32);
  return n;
}

/**
 * All types in menu order: built-ins (with saved changes) then custom ones.
 * @returns {Array<{ name, light: {bg, accent}, dark: {bg, accent}, icon, numbered, custom, changed }>}
 */
export function GetCalloutTypes() {
  const saved = coSaved();
  const over = saved.types || {};
  const list = Object.keys(BUILTIN_CALLOUT_TYPES).map(name => {
    const look = coCleanLook(over[name], BUILTIN_CALLOUT_TYPES[name]);
    return { name, ...look, custom: false, changed: Boolean(over[name]) };
  });
  (Array.isArray(saved.custom) ? saved.custom : []).forEach(c => {
    const name = CleanCalloutTypeName(c && c.name);
    if (!name || list.some(t => t.name.toLowerCase() === name.toLowerCase())) return;
    list.push({ name, ...coCleanLook(c, BUILTIN_CALLOUT_TYPES.Note), custom: true, changed: false });
  });
  return list;
}

/** The look of one type (case-insensitive); unknown names get the Note look with their own name. */
export function GetCalloutType(name) {
  const n = String(name || 'Theorem');
  const all = GetCalloutTypes();
  return all.find(t => t.name === n) || all.find(t => t.name.toLowerCase() === n.toLowerCase())
    || { name: n, ...coClone(BUILTIN_CALLOUT_TYPES.Note), custom: false, changed: false, unknown: true };
}

/** Thin coloured bar on the left of every callout (default on). */
export function GetCalloutAccentBar() {
  return coSaved().accentBar !== false;
}

function coWrite(mutator) {
  if (!NotesState.vaultMeta || typeof NotesState.vaultMeta !== 'object') NotesState.vaultMeta = {};
  const next = coClone(coSaved());
  mutator(next);
  if (next.types && !Object.keys(next.types).length) delete next.types;
  if (Array.isArray(next.custom) && !next.custom.length) delete next.custom;
  if (next.accentBar !== false) delete next.accentBar;
  if (Object.keys(next).length) NotesState.vaultMeta.calloutStyles = next;
  else delete NotesState.vaultMeta.calloutStyles;
  SaveNotesState();
}

export function SetCalloutAccentBar(on) {
  coWrite(s => { s.accentBar = Boolean(on); });
}

/**
 * Changes one type's look. patch: { light?: { bg?, accent? }, dark?: {…}, icon?, numbered? }.
 * Built-ins store only the differences from their defaults.
 */
export function SetCalloutTypeStyle(name, patch) {
  const t = GetCalloutType(name);
  if (t.unknown) throw new Error(`No callout type "${name}".`);
  const merged = coCleanLook({
    light: { ...t.light, ...((patch && patch.light) || {}) },
    dark: { ...t.dark, ...((patch && patch.dark) || {}) },
    icon: patch && patch.icon !== undefined ? patch.icon : t.icon,
    numbered: patch && patch.numbered !== undefined ? patch.numbered : t.numbered
  }, t);
  coWrite(s => {
    if (t.custom) {
      s.custom = (s.custom || []).map(c => (CleanCalloutTypeName(c.name) === t.name ? { name: t.name, ...merged } : c));
      return;
    }
    const base = BUILTIN_CALLOUT_TYPES[t.name];
    const diff = {};
    ['light', 'dark'].forEach(m => ['bg', 'accent'].forEach(k => {
      if (merged[m][k] !== base[m][k]) { diff[m] = diff[m] || {}; diff[m][k] = merged[m][k]; }
    }));
    if (merged.icon !== base.icon) diff.icon = merged.icon;
    if (merged.numbered !== base.numbered) diff.numbered = merged.numbered;
    s.types = s.types || {};
    if (Object.keys(diff).length) s.types[t.name] = diff; else delete s.types[t.name];
  });
  return GetCalloutType(t.name);
}

/** Built-in: back to its defaults. Custom: no-op (delete it instead). */
export function ResetCalloutTypeStyle(name) {
  const t = GetCalloutType(name);
  if (t.custom || t.unknown) return t;
  coWrite(s => { if (s.types) delete s.types[t.name]; });
  return GetCalloutType(t.name);
}

/** New custom type (starts from `from`'s look, default Note). @returns the type */
export function AddCustomCalloutType(name, from = 'Note') {
  const n = CleanCalloutTypeName(name);
  if (!n) throw new Error('Give the callout type a name.');
  if (GetCalloutTypes().some(t => t.name.toLowerCase() === n.toLowerCase())) throw new Error(`"${n}" already exists.`);
  const base = GetCalloutType(from);
  coWrite(s => { s.custom = [...(s.custom || []), { name: n, light: { ...base.light }, dark: { ...base.dark }, icon: base.icon, numbered: base.numbered }]; });
  return GetCalloutType(n);
}

/** Removes a custom type (callouts using it keep their text and fall back to the Note look). */
export function RemoveCustomCalloutType(name) {
  const n = CleanCalloutTypeName(name);
  coWrite(s => { s.custom = (s.custom || []).filter(c => CleanCalloutTypeName(c.name) !== n); });
}
