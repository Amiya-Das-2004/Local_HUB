/**
 * 03_Notes/J_Paper_PDFs/05_PDF_Open.js
 * Opens a reference's paper, in this order:
 *   1. the linked Drive PDF — when Google Drive is active (TeXidian on http://localhost with
 *      Drive set up, online) and the file is not known to be missing
 *   2. the PDF in the local PDF folder (remembered path, else found by name) — works offline
 *   3. the DOI link (https://doi.org/…)
 *   4. the entry's URL (books, web pages, other material)
 * A tab is opened at once (inside the click) and filled when the target is known, so the
 * browser's pop-up blocker does not stop slow lookups.
 */

import { IsDriveCapableOrigin, GetDriveClientId } from '../H_Google_Drive/01_Drive_Config.js';
import { DrivePdfViewUrl, KnownDrivePdfStatus } from './04_Drive_PDF_Link.js';
import { ResolveLocalPdf, ReadLocalPdfFile, PeekLocalPdf } from './03_Local_PDF_Folder.js';
import { GetLocalPaperFolderHandle } from './02_Paper_Folders.js';
import { BibEntryDoi, BibEntryLink } from '../Writing_Engine/BibTeX_Parser.js';

export function IsDriveActive() {
  return IsDriveCapableOrigin() && Boolean(GetDriveClientId()) && !(typeof navigator !== 'undefined' && navigator.onLine === false);
}

/** https://doi.org/<doi> of an entry, or ''. */
export function EntryDoiUrl(entry) {
  const doi = BibEntryDoi(entry);
  return doi ? `https://doi.org/${doi}` : '';
}
const doiUrl = EntryDoiUrl;

/** The entry's web link (url / link / howpublished), or ''. */
export function EntryWebLink(entry) {
  return BibEntryLink(entry);
}
const plainUrl = EntryWebLink;

/**
 * What a click would open, without opening anything (for the icon and its tooltip).
 * kind: 'drive' | 'local' | 'doi' | 'url' | ''
 */
export function DescribePaperTarget(entry, { localFolderConnected = false } = {}) {
  if (!entry) return { kind: '', label: '' };
  if (entry.pdf && entry.pdf.driveId && IsDriveActive() && KnownDrivePdfStatus(entry) !== 'missing') return { kind: 'drive', label: `Open PDF in Google Drive (${entry.pdf.name || 'linked'})` };
  if (localFolderConnected && (PeekLocalPdf(entry) || (entry.localPdf && entry.localPdf.path))) return { kind: 'local', label: `Open the PDF from the local PDF folder (${(PeekLocalPdf(entry) || entry.localPdf).name})` };
  if (doiUrl(entry)) return { kind: 'doi', label: 'Open via DOI' };
  if (plainUrl(entry)) return { kind: 'url', label: 'Open link' };
  return { kind: '', label: '' };
}

function openTab() {
  try { return window.open('about:blank', '_blank'); } catch (_) { return null; }
}

function sendTab(tab, url) {
  if (tab && !tab.closed) tab.location.href = url;
  else window.open(url, '_blank', 'noopener');
}

/**
 * Opens the paper. Call from a click. Returns what was opened:
 * 'drive' | 'local' | 'doi' | 'url' | '' (nothing available — the tab is closed again).
 */
export async function OpenEntryPaper(entry) {
  if (!entry) return '';
  if (entry.pdf && entry.pdf.driveId && IsDriveActive() && KnownDrivePdfStatus(entry) !== 'missing') {
    window.open(DrivePdfViewUrl(entry.pdf.driveId), '_blank', 'noopener');
    return 'drive';
  }
  const tab = openTab();
  try {
    if (await GetLocalPaperFolderHandle()) {
      const hit = await ResolveLocalPdf(entry, { request: true });
      if (hit) {
        const file = await ReadLocalPdfFile(hit.path, { request: true });
        const url = URL.createObjectURL(new Blob([file], { type: 'application/pdf' }));
        sendTab(tab, url);
        setTimeout(() => URL.revokeObjectURL(url), 10 * 60 * 1000);
        return 'local';
      }
    }
  } catch (_) { /* fall through to DOI / URL */ }
  const doi = doiUrl(entry);
  if (doi) { sendTab(tab, doi); return 'doi'; }
  const url = plainUrl(entry);
  if (url) { sendTab(tab, url); return 'url'; }
  if (tab && !tab.closed) tab.close();
  return '';
}
