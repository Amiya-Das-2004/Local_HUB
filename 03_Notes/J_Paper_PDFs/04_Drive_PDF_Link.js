/**
 * 03_Notes/J_Paper_PDFs/04_Drive_PDF_Link.js
 * BibTeX entry ↔ PDF in Google Drive.
 *   entry.pdf = { driveId, name, folderId, folderLabel, linkedAt }   (url / doi never touched)
 * - Link: Google's picker on the paper folders (sub-folders browsable), PDFs only, pre-searched.
 * - Upload: a local PDF → the chosen Drive folder, named by the naming scheme → linked.
 *   Both use the existing drive.file permission.
 * - Missing check: a trashed / deleted file shows "PDF missing" (looked up only while signed in).
 * - Find PDFs: walks the paper folders (all sub-folders) with the read-only *metadata* scope,
 *   asked for only when the user presses Find PDFs (incremental authorisation).
 * Every change is an ordinary unsaved edit (SaveNotesState).
 */

import { SaveNotesState } from '../00_State.js';
import { PickFromDrive } from '../H_Google_Drive/06_Drive_Picker.js';
import { GetDriveFileInfo, CreateDriveBinaryFile, ListDriveFolderChildren } from '../H_Google_Drive/03_Drive_Files.js';
import { GetCachedDriveToken, DRIVE_METADATA_SCOPE } from '../H_Google_Drive/02_Drive_Auth.js';
import { GetDrivePaperFolders, DrivePaperFolderLabel } from './02_Paper_Folders.js';
import { PaperFileName, PaperSearchText, ScorePaperFile } from './01_Paper_Name.js';

const DRIVE_FOLDER_TYPE = 'application/vnd.google-apps.folder';
const drivePdfStatus = new Map(); // driveId → 'ok' | 'missing'
let drivePdfIndex = null;         // [{ id, name, folderId, folderLabel }]

export function DrivePdfViewUrl(driveId) {
  return `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/view`;
}

/** Saves the Drive link on the entry. file = { id, name, parentId } */
export function SetEntryDrivePdf(entry, file) {
  if (!entry || !file || !file.id) return null;
  entry.pdf = {
    driveId: file.id,
    name: file.name || '',
    folderId: file.parentId || file.folderId || '',
    folderLabel: file.folderLabel || DrivePaperFolderLabel(file.parentId || file.folderId || ''),
    linkedAt: new Date().toISOString()
  };
  drivePdfStatus.set(file.id, 'ok');
  SaveNotesState();
  return entry.pdf;
}

export function UnlinkEntryPdf(entry) {
  if (!entry || !entry.pdf) return false;
  delete entry.pdf;
  SaveNotesState();
  return true;
}

/** Link PDF / Change PDF: the picker on the paper folders, pre-searched for this paper. Run from a click. */
export async function LinkPdfWithPicker(entry) {
  const picked = await PickFromDrive('pdf', {
    folders: GetDrivePaperFolders(),
    query: PaperSearchText(entry),
    title: `PDF for ${entry.key}`
  });
  return picked ? SetEntryDrivePdf(entry, picked) : null;
}

/** Picker restricted to the paper folders, to choose a sub-folder for an upload. Run from a click. */
export async function PickDriveSubfolder(entry) {
  return PickFromDrive('folder', { folders: GetDrivePaperFolders(), title: `Folder for ${PaperFileName(entry)}` });
}

/** Uploads a local PDF into folder { id, label } as the scheme's file name and links it. */
export async function UploadPdfToDrive(entry, file, folder) {
  if (!file) throw new Error('No PDF chosen.');
  if (file.type && file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name || '')) throw new Error('That file is not a PDF.');
  const info = await CreateDriveBinaryFile(PaperFileName(entry), file, 'application/pdf', folder && folder.id);
  return SetEntryDrivePdf(entry, { id: info.id, name: info.name, parentId: folder && folder.id, folderLabel: folder && folder.label });
}

/**
 * 'ok' | 'missing' | 'unknown' (force = look again; the library does on every opening) —
 * looks the linked file up only while a Drive token is cached
 * (never opens a sign-in window, never throws; offline / signed out → 'unknown').
 */
export async function CheckDrivePdf(entry, { force = false } = {}) {
  const id = entry && entry.pdf && entry.pdf.driveId;
  if (!id) return 'unknown';
  if (drivePdfStatus.has(id) && !force) return drivePdfStatus.get(id);
  if (!GetCachedDriveToken() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'unknown';
  try {
    const info = await GetDriveFileInfo(id, { interactive: false });
    const st = info.trashed ? 'missing' : 'ok';
    drivePdfStatus.set(id, st);
    return st;
  } catch (e) {
    if (/no longer in your Google Drive/.test(e.message || '')) { drivePdfStatus.set(id, 'missing'); return 'missing'; }
    return 'unknown';
  }
}

export function KnownDrivePdfStatus(entry) {
  const id = entry && entry.pdf && entry.pdf.driveId;
  return id ? (drivePdfStatus.get(id) || 'unknown') : 'unknown';
}

/** True when the read-only metadata permission is already granted in this tab. */
export function HasDriveSearchPermission() {
  return Boolean(GetCachedDriveToken([DRIVE_METADATA_SCOPE]));
}

/**
 * All PDFs in the paper folders and their sub-folders (needs the metadata scope;
 * interactive=true asks for it — run from a click).
 */
export async function GetDrivePdfIndex({ interactive = false, rescan = false } = {}) {
  if (drivePdfIndex && !rescan) return drivePdfIndex;
  const roots = GetDrivePaperFolders();
  if (!roots.length) return [];
  const opts = { interactive, extraScopes: [DRIVE_METADATA_SCOPE] };
  const out = [];
  const seen = new Set();
  const walk = async (folderId, label, depth) => {
    if (seen.has(folderId) || depth > 12 || out.length > 20000) return;
    seen.add(folderId);
    const children = await ListDriveFolderChildren(folderId, opts);
    for (const c of children) {
      if (c.mimeType === DRIVE_FOLDER_TYPE) await walk(c.id, label, depth + 1);
      else if (c.mimeType === 'application/pdf' || /\.pdf$/i.test(c.name)) out.push({ id: c.id, name: c.name, folderId, folderLabel: label });
    }
  };
  for (const r of roots) await walk(r.id, r.label, 0);
  drivePdfIndex = out;
  return out;
}

/** Drive candidates for an entry, best first: [{ id, name, folderId, folderLabel, score }]. */
export async function FindDrivePdfCandidates(entry, opts = {}) {
  const index = await GetDrivePdfIndex(opts);
  return index.map(f => ({ ...f, score: ScorePaperFile(entry, f.name) }))
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}
