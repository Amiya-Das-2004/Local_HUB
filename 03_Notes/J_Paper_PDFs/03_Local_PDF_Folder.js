/**
 * 03_Notes/J_Paper_PDFs/03_Local_PDF_Folder.js
 * The local PDF folder (and every sub-folder): a list of its PDFs, built once per session
 * (Rescan rebuilds it), finding an entry's PDF by the naming scheme (tolerant), and reading
 * a PDF by its path to show it in a new tab. Works offline.
 */

import { RequireLocalPaperFolder } from './02_Paper_Folders.js';
import { ScorePaperFile, NormalizePaperName } from './01_Paper_Name.js';

const LOCAL_PDF_SCAN_LIMIT = 20000;
let localPdfIndex = null;      // [{ name, path, norm }]
let localPdfIndexPromise = null;

/** Every PDF under the folder: [{ name, path: 'Sub/Sub2/file.pdf', norm }]. */
export async function GetLocalPdfIndex({ request = false, rescan = false } = {}) {
  if (rescan) { localPdfIndex = null; localPdfIndexPromise = null; }
  if (localPdfIndex) return localPdfIndex;
  if (localPdfIndexPromise) return localPdfIndexPromise;
  const root = await RequireLocalPaperFolder({ request });
  if (!root) return null;
  localPdfIndexPromise = (async () => {
    const out = [];
    const walk = async (dir, prefix) => {
      for await (const entry of dir.values()) {
        if (out.length >= LOCAL_PDF_SCAN_LIMIT) return;
        if (entry.kind === 'directory') await walk(entry, `${prefix}${entry.name}/`);
        else if (/\.pdf$/i.test(entry.name)) out.push({ name: entry.name, path: `${prefix}${entry.name}`, norm: NormalizePaperName(entry.name) });
      }
    };
    await walk(root, '');
    localPdfIndex = out;
    localPdfIndexPromise = null;
    return out;
  })();
  return localPdfIndexPromise;
}

/**
 * Without any file access: the entry's local PDF from the list built earlier this session
 * (remembered path, else an unambiguous name match). null when unknown.
 */
export function PeekLocalPdf(entry) {
  if (!localPdfIndex || !entry) return null;
  const remembered = entry.localPdf && entry.localPdf.path;
  if (remembered) { const hit = localPdfIndex.find(f => f.path === remembered); if (hit) return hit; }
  const scored = localPdfIndex.map(f => ({ f, s: ScorePaperFile(entry, f.name) })).filter(x => x.s >= 2).sort((a, b) => b.s - a.s);
  if (!scored.length) return null;
  if (scored[0].s === 3 || scored.length === 1 || scored[1].s < 2) return scored[0].f;
  return null;
}

export function ForgetLocalPdfIndex() {
  localPdfIndex = null;
  localPdfIndexPromise = null;
}

/** Candidates for an entry, best first: [{ name, path, score }]. */
export async function FindLocalPdfCandidates(entry, opts = {}) {
  const index = await GetLocalPdfIndex(opts);
  if (!index) return [];
  return index.map(f => ({ name: f.name, path: f.path, score: ScorePaperFile(entry, f.name) }))
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score || a.path.length - b.path.length)
    .slice(0, 8);
}

/**
 * The local PDF for an entry: the remembered path (entry.localPdf.path) when it still exists,
 * else the single best name match (score 3, or a lone score-2 match). null when none / ambiguous.
 */
export async function ResolveLocalPdf(entry, opts = {}) {
  const index = await GetLocalPdfIndex(opts);
  if (!index) return null;
  const remembered = entry && entry.localPdf && entry.localPdf.path;
  if (remembered) {
    const hit = index.find(f => f.path === remembered);
    if (hit) return { name: hit.name, path: hit.path, score: 3 };
  }
  const cands = await FindLocalPdfCandidates(entry, opts);
  if (!cands.length) return null;
  if (cands[0].score === 3) return cands[0];
  if (cands[0].score === 2 && (cands.length === 1 || cands[1].score < 2)) return cands[0];
  return null;
}

/** The File at a path inside the local folder. */
export async function ReadLocalPdfFile(path, opts = {}) {
  const root = await RequireLocalPaperFolder(opts);
  if (!root) throw new Error('The local PDF folder is not connected or not allowed.');
  const parts = String(path || '').split('/').filter(Boolean);
  let dir = root;
  for (let i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i]);
  return (await dir.getFileHandle(parts[parts.length - 1])).getFile();
}
