/**
 * 03_Notes/J_Paper_PDFs/02_Paper_Folders.js
 * Where the paper PDFs live:
 *   - Drive paper folders: [{ id, label }] in NotesState.vaultMeta.paperFolders — saved in the
 *     notes file (Diary.json), so every computer knows them. Chosen with Google's picker.
 *   - The local PDF folder: one folder on this computer (File System Access API), remembered
 *     per browser in the data-file IndexedDB store (key 'paperPdfFolder'); a file cannot hold it.
 * Changes are normal unsaved edits (SaveNotesState); they reach the file on Save.
 */

import { NotesState, SaveNotesState } from '../00_State.js';
import { RememberHandle, RecallHandle, ForgetHandle } from '../D_Data_File/02_Handle_Store.js';

const PAPER_LOCAL_FOLDER_KEY = 'paperPdfFolder';
let paperLocalHandle = null;
let paperLocalLoaded = false;
const paperFolderListeners = new Set();

export function OnPaperFoldersChange(fn) { paperFolderListeners.add(fn); return () => paperFolderListeners.delete(fn); }
function notifyPaperFolders() { paperFolderListeners.forEach(fn => { try { fn(); } catch (_) {} }); }

/** Drive paper folders: [{ id, label }]. */
export function GetDrivePaperFolders() {
  const list = NotesState.vaultMeta && Array.isArray(NotesState.vaultMeta.paperFolders) ? NotesState.vaultMeta.paperFolders : [];
  return list.filter(f => f && f.id).map(f => ({ id: String(f.id), label: String(f.label || 'Papers') }));
}

function setDrivePaperFolders(list) {
  if (!NotesState.vaultMeta || typeof NotesState.vaultMeta !== 'object') NotesState.vaultMeta = {};
  NotesState.vaultMeta.paperFolders = list.map(f => ({ id: f.id, label: f.label }));
  SaveNotesState();
  notifyPaperFolders();
}

export function AddDrivePaperFolder(folder, label = '') {
  if (!folder || !folder.id) return false;
  const list = GetDrivePaperFolders().filter(f => f.id !== folder.id);
  list.push({ id: folder.id, label: String(label || folder.name || 'Papers').trim() || 'Papers' });
  setDrivePaperFolders(list);
  return true;
}

export function RenameDrivePaperFolder(id, label) {
  setDrivePaperFolders(GetDrivePaperFolders().map(f => (f.id === id ? { ...f, label: String(label || '').trim() || f.label } : f)));
}

export function RemoveDrivePaperFolder(id) {
  setDrivePaperFolders(GetDrivePaperFolders().filter(f => f.id !== id));
}

/** Label of the paper folder with this id ('' when it is a sub-folder or unknown). */
export function DrivePaperFolderLabel(id) {
  const f = GetDrivePaperFolders().find(x => x.id === id);
  return f ? f.label : '';
}

// ---- local PDF folder ------------------------------------------------------

export function IsLocalPaperFolderSupported() {
  return typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';
}

export async function GetLocalPaperFolderHandle() {
  if (!paperLocalLoaded) {
    paperLocalLoaded = true;
    try { paperLocalHandle = await RecallHandle(PAPER_LOCAL_FOLDER_KEY); } catch (_) { paperLocalHandle = null; }
  }
  return paperLocalHandle;
}

/** { supported, connected, name, permission } */
export async function GetLocalPaperFolderState() {
  const supported = IsLocalPaperFolderSupported();
  const h = await GetLocalPaperFolderHandle();
  if (!h) return { supported, connected: false, name: '', permission: '' };
  let permission = 'granted';
  try { if (typeof h.queryPermission === 'function') permission = await h.queryPermission({ mode: 'read' }); } catch (_) { permission = 'prompt'; }
  return { supported, connected: true, name: h.name, permission };
}

/** Folder picker for the local PDF folder (run from a click). @returns folder name */
export async function ConnectLocalPaperFolder() {
  if (!IsLocalPaperFolderSupported()) throw new Error('This browser cannot open folders (Chrome/Edge, or Brave with brave://flags/#file-system-access-api).');
  const h = await window.showDirectoryPicker({ id: 'tixidian-paper-pdfs', mode: 'read' });
  paperLocalHandle = h;
  paperLocalLoaded = true;
  await RememberHandle(PAPER_LOCAL_FOLDER_KEY, h);
  notifyPaperFolders();
  return h.name;
}

export async function DisconnectLocalPaperFolder() {
  paperLocalHandle = null;
  paperLocalLoaded = true;
  await ForgetHandle(PAPER_LOCAL_FOLDER_KEY);
  notifyPaperFolders();
}

/**
 * The local folder with read access. request=true may ask the browser (needs a click);
 * returns null when not connected or not allowed.
 */
export async function RequireLocalPaperFolder({ request = false } = {}) {
  const h = await GetLocalPaperFolderHandle();
  if (!h) return null;
  if (typeof h.queryPermission !== 'function') return h;
  let state = await h.queryPermission({ mode: 'read' });
  if (state !== 'granted' && request) state = await h.requestPermission({ mode: 'read' });
  return state === 'granted' ? h : null;
}
