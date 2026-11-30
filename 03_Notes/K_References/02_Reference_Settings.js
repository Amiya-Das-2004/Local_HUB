/**
 * 03_Notes/K_References/02_Reference_Settings.js
 * Settings of the automatic References section, and per-note reference edits.
 *
 *   global default : NotesState.vaultMeta.referenceSettings  (saved in the notes file / Diary.json)
 *   per-note       : note.references = { settings: { …only the overridden fields }, edits: { key: text } }
 *
 * The citation style itself is NotesState.citationStyle (one style drives the in-text badges and
 * the list). Every change goes through SaveNotesState → it is an unsaved change until Save.
 * Edits are kept per cite key even while the note no longer cites it, so a reference that is
 * cited again comes back with its edited text.
 */

import { NotesState, SaveNotesState } from '../00_State.js';

export const REFERENCE_DEFAULTS = Object.freeze({
  enabled: true,
  heading: 'References',
  sort: 'style',        // 'style' (numeric → cited order, author styles → alphabetical) | 'cited' | 'alpha'
  fontSize: 'small',    // 'small' | 'normal' | 'large'
  spacing: 'normal',    // 'compact' | 'normal' | 'relaxed'
  showDoi: true,
  showUrl: true,
  showPdf: true
});

const REF_FIELD_CHECK = {
  enabled: v => typeof v === 'boolean',
  heading: v => typeof v === 'string' && v.length <= 80,
  sort: v => ['style', 'cited', 'alpha'].includes(v),
  fontSize: v => ['small', 'normal', 'large'].includes(v),
  spacing: v => ['compact', 'normal', 'relaxed'].includes(v),
  showDoi: v => typeof v === 'boolean',
  showUrl: v => typeof v === 'boolean',
  showPdf: v => typeof v === 'boolean'
};

function refsCleanSettings(obj) {
  const out = {};
  if (!obj || typeof obj !== 'object') return out;
  Object.keys(REF_FIELD_CHECK).forEach(k => { if (k in obj && REF_FIELD_CHECK[k](obj[k])) out[k] = obj[k]; });
  return out;
}

/** The vault-wide defaults (built-in defaults + vaultMeta.referenceSettings). */
export function GetGlobalReferenceSettings() {
  const saved = NotesState.vaultMeta && NotesState.vaultMeta.referenceSettings;
  return { ...REFERENCE_DEFAULTS, ...refsCleanSettings(saved) };
}

/** Changes vault-wide defaults (patch); fields equal to the built-in default are not stored. */
export function SetGlobalReferenceSettings(patch) {
  if (!NotesState.vaultMeta || typeof NotesState.vaultMeta !== 'object') NotesState.vaultMeta = {};
  const next = { ...GetGlobalReferenceSettings(), ...refsCleanSettings(patch) };
  const stored = {};
  Object.keys(REFERENCE_DEFAULTS).forEach(k => { if (next[k] !== REFERENCE_DEFAULTS[k]) stored[k] = next[k]; });
  if (Object.keys(stored).length) NotesState.vaultMeta.referenceSettings = stored;
  else delete NotesState.vaultMeta.referenceSettings;
  SaveNotesState();
  return GetGlobalReferenceSettings();
}

function refsNoteRecord(note, create) {
  if (!note) return null;
  if (!note.references || typeof note.references !== 'object') {
    if (!create) return null;
    note.references = {};
  }
  return note.references;
}

/** Drops empty parts so a note without overrides or edits carries no `references` field. */
function refsTidy(note) {
  const r = note && note.references;
  if (!r) return;
  if (r.settings && !Object.keys(r.settings).length) delete r.settings;
  if (r.edits && !Object.keys(r.edits).length) delete r.edits;
  if (!Object.keys(r).length) delete note.references;
}

/** The fields this note overrides. */
export function GetNoteReferenceOverrides(note) {
  const r = refsNoteRecord(note, false);
  return refsCleanSettings(r && r.settings);
}

/** Effective settings for a note: global defaults + the note's overrides. */
export function GetNoteReferenceSettings(note) {
  return { ...GetGlobalReferenceSettings(), ...GetNoteReferenceOverrides(note) };
}

/** Overrides fields for this note only (patch). A value of null removes that override. */
export function SetNoteReferenceOverrides(note, patch) {
  if (!note || !patch) return GetNoteReferenceSettings(note);
  const r = refsNoteRecord(note, true);
  const cur = refsCleanSettings(r.settings);
  Object.keys(patch).forEach(k => {
    if (patch[k] === null) delete cur[k];
    else if (REF_FIELD_CHECK[k] && REF_FIELD_CHECK[k](patch[k])) cur[k] = patch[k];
  });
  r.settings = cur;
  refsTidy(note);
  SaveNotesState();
  return GetNoteReferenceSettings(note);
}

/** Removes every override of this note (it follows the global defaults again). */
export function ClearNoteReferenceOverrides(note) {
  const r = refsNoteRecord(note, false);
  if (r) { delete r.settings; refsTidy(note); SaveNotesState(); }
}

/** { lowerKey: text } — the note's edited reference texts. */
export function GetReferenceEdits(note) {
  const r = refsNoteRecord(note, false);
  return (r && r.edits && typeof r.edits === 'object') ? r.edits : {};
}

/** Stores an edited text for one cite key in this note (markup: *italic*). */
export function SetReferenceEdit(note, key, text) {
  const k = String(key || '').trim().toLowerCase();
  if (!note || !k) return;
  const r = refsNoteRecord(note, true);
  r.edits = { ...(r.edits || {}), [k]: String(text || '').trim() };
  SaveNotesState();
}

/** Back to the generated text. */
export function ResetReferenceEdit(note, key) {
  const k = String(key || '').trim().toLowerCase();
  const r = refsNoteRecord(note, false);
  if (!r || !r.edits || !(k in r.edits)) return;
  const next = { ...r.edits };
  delete next[k];
  r.edits = next;
  refsTidy(note);
  SaveNotesState();
}
