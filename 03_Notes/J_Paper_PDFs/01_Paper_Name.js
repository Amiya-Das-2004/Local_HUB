/**
 * 03_Notes/J_Paper_PDFs/01_Paper_Name.js
 * The owner's PDF naming scheme and tolerant matching of file names to BibTeX entries.
 *   1 author : (Shekhar)_Title_Words.pdf
 *   2 authors: (Shekhar_&_Pillai)_Title_Words.pdf
 *   3+       : (Shekhar_&_Pillai_et_al)_Title_Words.pdf
 * Title: every word capitalised, words joined by "_", punctuation and hyphens dropped
 * ("set-based" → "Setbased"). Example:
 *   (Shekhar_&_Pillai_et_al)_Level_Setbased_Topology_Optimization_Of_Micropolar_Solids_Under_Thermomechanical_Loading.pdf
 * Matching ignores case, accents, spaces, "_", punctuation, and treats "&" and "and" alike.
 */

// TeX accents / braces → plain letters ({\"o} → o, \'{e} → e, {Ó} → Ó).
function stripTex(text) {
  return String(text || '')
    .replace(/\\[a-zA-Z]+\s*\{([^{}]*)\}/g, '$1')   // \emph{x}, \c{c}
    .replace(/\\[`'^"~=.uvHtcdbk]\s*\{?([a-zA-Z])\}?/g, '$1') // \"o, \'{e}
    .replace(/\\[a-zA-Z]+/g, '')                     // other commands (\ss, \o …)
    .replace(/[{}$]/g, '')
    .replace(/~/g, ' ')
    .trim();
}

/** Author surnames in BibTeX order, capitalised as written ("Shekhar", "van der Berg" → "Berg"). */
export function PaperSurnames(entry) {
  const raw = stripTex(entry && (entry.author || entry.editor) || '');
  if (!raw) return [];
  return raw.split(/\s+and\s+/i).map((name) => {
    const n = name.trim();
    if (!n || /^others$/i.test(n)) return '';
    const surname = n.includes(',') ? n.split(',')[0].trim().split(/\s+/).pop() : n.split(/\s+/).pop();
    const clean = String(surname || '').replace(/[^\p{L}\p{N}'-]/gu, '').replace(/^['-]+|['-]+$/g, '');
    return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : '';
  }).filter(Boolean);
}

function titleWords(entry) {
  return stripTex(entry && entry.title || '')
    .replace(/[-‐‑–—]/g, '')                 // hyphens join words: set-based → setbased
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')       // other punctuation separates
    .split(/\s+/).filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1));
}

/** "(Shekhar_&_Pillai_et_al)_Level_Setbased_…" without extension ('' when no title). */
export function PaperBaseName(entry) {
  const s = PaperSurnames(entry);
  const words = titleWords(entry);
  if (!words.length) return '';
  const who = s.length === 0 ? '' : s.length === 1 ? s[0] : s.length === 2 ? `${s[0]}_&_${s[1]}` : `${s[0]}_&_${s[1]}_et_al`;
  return `${who ? `(${who})_` : ''}${words.join('_')}`;
}

/** The PDF file name for an entry (falls back to the cite key). */
export function PaperFileName(entry) {
  return `${PaperBaseName(entry) || String(entry && entry.key || 'paper').replace(/[^\w.-]+/g, '_')}.pdf`;
}

/** Comparable form: lower case letters/digits only, accents removed, & = and, no .pdf. */
export function NormalizePaperName(name) {
  return String(name || '')
    .replace(/\.pdf$/i, '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * How well a file name fits an entry: 3 = the expected name (tolerant), 2 = title + first author,
 * 1 = the cite key in the name, 0 = no match.
 */
export function ScorePaperFile(entry, fileName) {
  const f = NormalizePaperName(fileName);
  if (!f) return 0;
  const expected = NormalizePaperName(PaperBaseName(entry));
  if (expected && f === expected) return 3;
  const title = NormalizePaperName(titleWords(entry).join(''));
  const first = NormalizePaperName((PaperSurnames(entry)[0]) || '');
  if (title.length >= 12 && f.includes(title) && (!first || f.includes(first))) return 2;
  const key = NormalizePaperName(entry && entry.key);
  if (key.length >= 6 && f.includes(key)) return 1;
  return 0;
}

/** Search text for Google's picker: first author + the first title words. */
export function PaperSearchText(entry) {
  const s = PaperSurnames(entry)[0] || '';
  const words = stripTex(entry && entry.title || '').replace(/[^\p{L}\p{N}]+/gu, ' ').split(/\s+/).filter(w => w.length > 2).slice(0, 4);
  return [s, ...words].filter(Boolean).join(' ');
}
