/**
 * 03_Notes/N_PDF_Reader/02_PdfJs_Loader.js
 * Starts PDF.js (01_PdfJs_Source.js) the first time a PDF is opened, once per page:
 * the library text becomes a Blob URL module (import()), the worker text a classic Worker
 * (file:// pages refuse module workers), so reading a PDF runs in the background and the note
 * never freezes. Works offline, from file:// and localhost, and inside the one-file TeXidian.html.
 * If no worker starts, the worker code runs on the page itself (slower, still works).
 */

import { PDFJS_MAIN_SOURCE, PDFJS_WORKER_SOURCE } from './01_PdfJs_Source.js';

let pdfjsLibPromise = null;

function pdfjsBlobUrl(source) {
  return URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
}

// A worker that has said "ready" (its first message), or null when it cannot start here.
function startPdfWorker(url) {
  return new Promise((resolve) => {
    let worker;
    try { worker = new Worker(url); } catch (_) { resolve(null); return; }
    const done = (ok) => {
      clearTimeout(timer);
      worker.removeEventListener('message', onMsg);
      worker.removeEventListener('error', onErr);
      if (!ok) worker.terminate();
      resolve(ok ? worker : null);
    };
    const onMsg = () => done(true);
    const onErr = (e) => { if (e && e.preventDefault) e.preventDefault(); done(false); };
    const timer = setTimeout(() => done(false), 15000);
    worker.addEventListener('message', onMsg);
    worker.addEventListener('error', onErr);
  });
}

// No worker: run the worker code on the page (PDF.js then finds globalThis.pdfjsWorker).
function loadPdfWorkerOnPage(url) {
  if (globalThis.pdfjsWorker) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('PDF.js could not start.'));
    document.head.appendChild(s);
  });
}

/** Promise of the pdfjsLib module (getDocument, TextLayer, …), ready to use. */
export function LoadPdfJs() {
  if (pdfjsLibPromise) return pdfjsLibPromise;
  pdfjsLibPromise = (async () => {
    const workerUrl = pdfjsBlobUrl(PDFJS_WORKER_SOURCE);
    const [lib, worker] = await Promise.all([import(pdfjsBlobUrl(PDFJS_MAIN_SOURCE)), startPdfWorker(workerUrl)]);
    if (worker) {
      lib.GlobalWorkerOptions.workerPort = worker;
    } else {
      await loadPdfWorkerOnPage(workerUrl);
      lib.GlobalWorkerOptions.workerSrc = workerUrl;
    }
    return lib;
  })();
  pdfjsLibPromise.catch(() => { pdfjsLibPromise = null; });
  return pdfjsLibPromise;
}

/**
 * Opens a PDF from its bytes. Returns the PDF.js document (numPages, getPage(n), destroy()).
 * The bytes are copied, so the caller's buffer stays usable (PDF.js hands its copy to the worker).
 */
export async function OpenPdfDocument(bytes) {
  const lib = await LoadPdfJs();
  const data = bytes instanceof Uint8Array ? bytes.slice() : new Uint8Array(bytes.slice(0));
  const task = lib.getDocument({ data, isEvalSupported: false, useSystemFonts: true });
  return task.promise;
}
