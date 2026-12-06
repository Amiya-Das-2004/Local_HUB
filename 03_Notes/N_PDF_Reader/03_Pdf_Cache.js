/**
 * 03_Notes/N_PDF_Reader/03_Pdf_Cache.js
 * A copy of each Drive paper PDF in this browser's own storage (IndexedDB), so it opens instantly
 * and offline after the first download. The PDF in Drive is never changed; this copy is not in
 * Diary.json or TeXidian.html. Limit PDF_CACHE_LIMIT_BYTES (the least recently opened copies go
 * first); "Clear stored PDFs" removes all. A copy is replaced when Drive has a newer version
 * (checked in the background by J_Paper_PDFs/08_PDF_Viewer.js using the file's modifiedTime).
 */

export const PDF_CACHE_LIMIT_BYTES = 500 * 1024 * 1024;
const PDF_CACHE_DB = 'tixidian-pdf-cache';
const PDF_CACHE_STORE = 'pdfs';
let pdfCacheDbPromise = null;
const pdfCacheKnown = new Map(); // driveId → { size, modifiedTime, usedAt } (filled on first use)
let pdfCacheIndexPromise = null;

function pdfCacheDb() {
  if (pdfCacheDbPromise) return pdfCacheDbPromise;
  pdfCacheDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('This browser has no storage for PDFs.')); return; }
    const req = indexedDB.open(PDF_CACHE_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PDF_CACHE_STORE)) db.createObjectStore(PDF_CACHE_STORE, { keyPath: 'driveId' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Could not open the PDF storage.'));
  });
  pdfCacheDbPromise.catch(() => { pdfCacheDbPromise = null; });
  return pdfCacheDbPromise;
}

function pdfCacheTx(mode, fn) {
  return pdfCacheDb().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(PDF_CACHE_STORE, mode);
    const store = tx.objectStore(PDF_CACHE_STORE);
    let result;
    Promise.resolve(fn(store, (r) => { result = r; })).catch(reject);
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Storage aborted'));
  }));
}

function pdfCacheReq(req) {
  return new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
}

/** Loads the list of stored copies (without their bytes) once; later calls are free. */
export function LoadPdfCacheIndex() {
  if (pdfCacheIndexPromise) return pdfCacheIndexPromise;
  pdfCacheIndexPromise = pdfCacheTx('readonly', (store, done) => {
    const req = store.openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (!cur) { done(pdfCacheKnown); return; }
      const v = cur.value;
      pdfCacheKnown.set(v.driveId, { size: v.size || 0, modifiedTime: v.modifiedTime || '', usedAt: v.usedAt || 0, name: v.name || '' });
      cur.continue();
    };
  }).catch(() => pdfCacheKnown);
  return pdfCacheIndexPromise;
}
LoadPdfCacheIndex();

/** True when a copy is known to be stored (sync; correct once the index has loaded). */
export function PdfCacheHas(driveId) {
  return Boolean(driveId && pdfCacheKnown.has(driveId));
}

/** { blob, name, modifiedTime, size } or null. Marks the copy as just used. */
export async function PdfCacheGet(driveId) {
  if (!driveId) return null;
  try {
    const rec = await pdfCacheTx('readwrite', async (store, done) => {
      const v = await pdfCacheReq(store.get(driveId));
      if (v) { v.usedAt = Date.now(); store.put(v); }
      done(v || null);
    });
    if (!rec || !rec.data) return null;
    pdfCacheKnown.set(driveId, { size: rec.size || 0, modifiedTime: rec.modifiedTime || '', usedAt: rec.usedAt, name: rec.name || '' });
    return { blob: rec.data, name: rec.name || '', modifiedTime: rec.modifiedTime || '', size: rec.size || 0 };
  } catch (_) {
    return null;
  }
}

/** Stores (or replaces) a copy, then removes the least recently used copies above the limit. */
export async function PdfCachePut(driveId, blob, { name = '', modifiedTime = '' } = {}) {
  if (!driveId || !blob || blob.size > PDF_CACHE_LIMIT_BYTES) return false;
  const rec = { driveId, data: blob, name, modifiedTime, size: blob.size, savedAt: Date.now(), usedAt: Date.now() };
  try {
    await pdfCacheTx('readwrite', (store) => { store.put(rec); });
    pdfCacheKnown.set(driveId, { size: rec.size, modifiedTime, usedAt: rec.usedAt, name });
    await prunePdfCache();
    return true;
  } catch (_) {
    return false; // storage full or refused: the PDF still opens, just not offline next time
  }
}

async function prunePdfCache() {
  await LoadPdfCacheIndex();
  let total = 0;
  pdfCacheKnown.forEach(v => { total += v.size; });
  if (total <= PDF_CACHE_LIMIT_BYTES) return;
  const oldestFirst = Array.from(pdfCacheKnown.entries()).sort((a, b) => a[1].usedAt - b[1].usedAt);
  const drop = [];
  for (const [id, v] of oldestFirst) {
    if (total <= PDF_CACHE_LIMIT_BYTES) break;
    drop.push(id);
    total -= v.size;
  }
  await pdfCacheTx('readwrite', (store) => { drop.forEach(id => store.delete(id)); });
  drop.forEach(id => pdfCacheKnown.delete(id));
}

/** Removes every stored copy. */
export async function ClearPdfCache() {
  try { await pdfCacheTx('readwrite', (store) => { store.clear(); }); } catch (_) { /* nothing stored */ }
  pdfCacheKnown.clear();
}

/** { count, bytes, limit } of the stored copies. */
export async function GetPdfCacheStats() {
  await LoadPdfCacheIndex();
  let bytes = 0;
  pdfCacheKnown.forEach(v => { bytes += v.size; });
  return { count: pdfCacheKnown.size, bytes, limit: PDF_CACHE_LIMIT_BYTES };
}
