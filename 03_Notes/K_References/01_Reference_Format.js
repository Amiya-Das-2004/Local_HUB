/**
 * 03_Notes/K_References/01_Reference_Format.js
 * The note's reference list as data (no DOM): which library entries the note cites, in which
 * order, with which number, and each reference's text.
 *
 * One citation style drives both the in-text badges and the list (NotesState.citationStyle):
 *   numeric                  → IEEE-like, in cited order: [1] A. Ask and S. Forest, "Title," Journal, 2018.
 *   authoryear / authortitle → APA-like, alphabetical:   Ask, A., & Forest, S. (2018). Title. Journal.
 * `sort` ('style' | 'cited' | 'alpha') can override the order; numeric numbers always follow the
 * list order, so the badges in the text and the list agree.
 *
 * Reference text uses a tiny markup: *italic* (journal / book titles). The same markup is what a
 * per-note edit stores (02_Reference_Settings.js), so generated and edited text render the same way.
 * Keys that are not in the library get no number: "[?]" in the text, "key — not in the library".
 */

import { FindLibraryEntryByKey, bibDisplayText } from '../03_Library.js';
import { escapeHtml } from '../02_Utils.js';
import { parseBibtex } from '../Writing_Engine/BibTeX_Parser.js';

// Block types whose strings never hold citations (code listings, TikZ source, raw SVG, 3D view code).
const REF_SKIP_BLOCK_TYPES = new Set(['code', 'tikz', 'three']);
const REF_SKIP_KEYS = new Set(['svg', 'src', 'id', 'type', 'members', 'rows', 'assetHash']);
const REF_CITE_RE = /\\cite[tp]?\*?(?:\[[^\]]*\])?\{([^}]*)\}/g;

/** Every string of a block, in field order (callout title before content, table cells, captions). */
function refsBlockStrings(block, out = []) {
  const walk = (v, key) => {
    if (key && REF_SKIP_KEYS.has(key)) return;
    if (typeof v === 'string') { if (v.includes('\\cite')) out.push(v); return; }
    if (Array.isArray(v)) { v.forEach(x => walk(x, '')); return; }
    if (v && typeof v === 'object') Object.keys(v).forEach(k => { if (!k.startsWith('_')) walk(v[k], k); });
  };
  if (block && typeof block === 'object' && !REF_SKIP_BLOCK_TYPES.has(block.type)) {
    // Callouts: the title comes first on screen
    if (typeof block.title === 'string') walk(block.title, '');
    Object.keys(block).forEach(k => { if (k !== 'title' && !k.startsWith('_')) walk(block[k], k); });
  }
  return out;
}

/**
 * Cited keys in reading order (first appearance), lower case, with the spelling first used.
 * @returns {Array<{ key: string, raw: string }>}
 */
export function CollectNoteCitations(blocks = []) {
  const seen = new Map();
  (blocks || []).forEach(block => {
    refsBlockStrings(block).forEach(text => {
      let m;
      REF_CITE_RE.lastIndex = 0;
      while ((m = REF_CITE_RE.exec(text)) !== null) {
        m[1].split(',').map(k => k.trim()).filter(Boolean).forEach(raw => {
          const key = raw.toLowerCase();
          if (!seen.has(key)) seen.set(key, { key, raw });
        });
      }
    });
  });
  return Array.from(seen.values());
}

// ---- names ---------------------------------------------------------------------

/** "Last, First" / "First Last" / "{Org Name}" → { last, first, org } (TeX cleaned). */
function refsSplitName(raw) {
  const s = String(raw || '').trim();
  if (/^\{.*\}$/.test(s)) return { last: bibDisplayText(s), first: '', org: true };
  const clean = bibDisplayText(s);
  if (clean.includes(',')) {
    const [last, ...rest] = clean.split(',');
    return { last: last.trim(), first: rest.join(',').trim(), org: false };
  }
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { last: clean, first: '', org: false };
  // von / van / de particles stay with the surname
  let i = parts.length - 1;
  while (i > 0 && /^(von|van|der|de|da|del|di|du|la|le|ter|ten)$/i.test(parts[i - 1])) i--;
  return { last: parts.slice(i).join(' '), first: parts.slice(0, i).join(' '), org: false };
}

function refsInitials(first) {
  return String(first || '').split(/\s+/).filter(Boolean).map(w =>
    w.split('-').map(p => (/^[A-Za-zÀ-ÿ]/.test(p) ? p[0].toUpperCase() + '.' : p)).join('-')
  ).join(' ');
}

/** Authors (or editors) as [{ last, first, org }], plus whether the list ended with "and others". */
export function ReferenceAuthors(entry) {
  const src = String((entry && (entry.author || entry.editor)) || '').trim();
  if (!src) return { names: [], others: false };
  const parts = src.split(/\s+and\s+/i).map(p => p.trim()).filter(Boolean);
  const others = parts.length > 0 && /^others$/i.test(parts[parts.length - 1]);
  return { names: (others ? parts.slice(0, -1) : parts).map(refsSplitName), others };
}

function refsIeeeAuthors(entry) {
  const { names, others } = ReferenceAuthors(entry);
  const list = names.map(n => (n.org || !n.first ? n.last : `${refsInitials(n.first)} ${n.last}`));
  if (!list.length) return '';
  if (others || list.length > 6) return `${list[0]} *et al.*`;
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
}

function refsApaAuthors(entry) {
  const { names, others } = ReferenceAuthors(entry);
  const list = names.map(n => (n.org || !n.first ? n.last : `${n.last}, ${refsInitials(n.first)}`));
  if (!list.length) return '';
  if (others) return `${list.join(', ')}, et al.`;
  if (list.length === 1) return list[0];
  if (list.length > 20) return `${list.slice(0, 19).join(', ')}, … ${list[list.length - 1]}`;
  return `${list.slice(0, -1).join(', ')}, & ${list[list.length - 1]}`;
}

/** Sort key: first author's surname, year, title. */
function refsSortKey(entry, fallbackKey) {
  const { names } = ReferenceAuthors(entry || {});
  const first = names[0] ? names[0].last : (bibDisplayText(entry && entry.title) || fallbackKey);
  return `${first} ${(entry && entry.year) || ''} ${bibDisplayText(entry && entry.title)}`
    .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// ---- one reference -------------------------------------------------------------

function refsDoi(entry) {
  return String((entry && entry.doi) || '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
}
function refsUrl(entry) {
  const u = String((entry && entry.url) || '').trim();
  return /^https?:\/\//i.test(u) ? u : '';
}
function refsPages(entry) {
  return bibDisplayText(entry && entry.pages).replace(/\s*-+\s*/g, '–');
}
function refsEndDot(s) {
  return /[.?!]$/.test(s) ? s : s + '.';
}
const refsIsBook = (e) => /^(book|inbook|booklet|manual|phdthesis|mastersthesis|techreport)$/i.test(String(e.type || e.entryType || ''));
const refsIsInProc = (e) => /^(inproceedings|conference|incollection)$/i.test(String(e.type || e.entryType || '')) || (!e.journal && e.booktitle);

/** IEEE-like text (without the [n] label, DOI or URL). */
export function FormatReferenceIEEE(entry) {
  const authors = refsIeeeAuthors(entry);
  const title = bibDisplayText(entry.title);
  const year = String(entry.year || '').trim();
  if (refsIsBook(entry)) {
    const pub = bibDisplayText(entry.publisher || entry.school || entry.institution);
    const place = bibDisplayText(entry.address);
    const head = [authors, title ? `*${title}*` : ''].filter(Boolean).join(', ');
    const tail = [entry.edition ? `${bibDisplayText(entry.edition)} ed` : '', place && pub ? `${place}: ${pub}` : pub, year].filter(Boolean).join(', ');
    return refsEndDot([head, tail].filter(Boolean).join('. '));
  }
  const venue = bibDisplayText(entry.journal || entry.booktitle || entry.howpublished);
  const seq = [];
  if (venue) seq.push(refsIsInProc(entry) && !entry.journal ? `in *${venue}*` : `*${venue}*`);
  if (entry.volume) seq.push(`vol. ${bibDisplayText(entry.volume)}`);
  if (entry.number) seq.push(`no. ${bibDisplayText(entry.number)}`);
  const pages = refsPages(entry);
  if (pages) seq.push(/[–,]/.test(pages) ? `pp. ${pages}` : `p. ${pages}`);
  if (year) seq.push(year);
  // A. Ask and S. Forest, "Title," Journal, vol. 1, pp. 2–3, 2018.
  const head = title ? `${authors ? authors + ', ' : ''}"${title}${seq.length ? ',' : ''}"` : authors;
  return refsEndDot([head, seq.join(', ')].filter(Boolean).join(head && !title && seq.length ? ', ' : ' '));
}

/** APA-like text (without DOI or URL). */
export function FormatReferenceAPA(entry) {
  const authors = refsApaAuthors(entry);
  const year = entry.year ? `(${entry.year}).` : '(n.d.).';
  const title = bibDisplayText(entry.title);
  // Ask, A., & Forest, S. (2018). Title. Journal, 30(2), 1–20.   — no authors: Title. (2018). …
  const lead = authors ? [`${refsEndDot(authors)} ${year}`, title ? refsEndDot(title) : ''] : [title ? refsEndDot(title) : '', year];
  if (refsIsBook(entry)) {
    const pub = bibDisplayText(entry.publisher || entry.school || entry.institution);
    if (authors && title) lead[1] = `*${title}*.`.replace(/([.?!])\*\.$/, '$1*');
    else if (title) lead[0] = `*${title}*.`.replace(/([.?!])\*\.$/, '$1*');
    return [...lead, pub ? refsEndDot(pub) : ''].filter(Boolean).join(' ');
  }
  const venue = bibDisplayText(entry.journal || entry.booktitle || entry.howpublished);
  let src = '';
  if (venue) {
    src = refsIsInProc(entry) && !entry.journal ? `In *${venue}*` : `*${venue}*`;
    if (entry.volume) src += `, *${bibDisplayText(entry.volume)}*`;
    if (entry.number) src += `(${bibDisplayText(entry.number)})`;
    const pages = refsPages(entry);
    if (pages) src += `, ${pages}`;
    src = refsEndDot(src);
  }
  return [...lead, src].filter(Boolean).join(' ');
}

// The library record keeps a few fields (journal doubles as booktitle / publisher); its `raw`
// BibTeX has them all. Full entry = fields parsed from raw, then the record's own values on top.
const refsFullCache = new Map();
export function FullReferenceEntry(entry) {
  if (!entry) return null;
  const raw = String(entry.raw || '');
  const ck = entry.key + '\u0000' + raw;
  let fields = refsFullCache.get(ck);
  if (!fields) {
    fields = {};
    try {
      const all = raw ? parseBibtex(raw) : [];
      const hit = all.find(p => String(p.key || '').toLowerCase() === String(entry.key || '').toLowerCase()) || (all.length === 1 ? all[0] : null);
      if (hit) fields = { ...(hit.fields || {}), type: hit.type };
    } catch (_) { fields = {}; }
    if (refsFullCache.size > 500) refsFullCache.clear();
    refsFullCache.set(ck, fields);
  }
  const out = { ...fields };
  ['key', 'type', 'title', 'author', 'year', 'volume', 'pages', 'doi', 'url'].forEach(k => { if (entry[k]) out[k] = entry[k]; });
  // record.journal may be a booktitle or publisher: only use it when raw had none of the three
  if (!out.journal && !out.booktitle && !out.publisher && entry.journal) out.journal = entry.journal;
  return out;
}

/** *italic* markup → safe HTML. */
export function ReferenceMarkupToHtml(text) {
  return escapeHtml(String(text || '')).replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
}

/** *italic* markup → plain text. */
export function ReferenceMarkupToText(text) {
  return String(text || '').replace(/\*([^*\n]+)\*/g, '$1');
}

/**
 * The reference list of a note.
 * @param {Array} blocks note blocks
 * @param {{ style: string, sort: 'style'|'cited'|'alpha', edits?: Object }} opts
 * @returns {Array<{ key, raw, entry, label, number, text, generated, edited, doi, url }>}
 *   entry null = not in the library (label '?', no number).
 */
export function BuildReferenceList(blocks, { style = 'numeric', sort = 'style', edits = {} } = {}) {
  const cited = CollectNoteCitations(blocks);
  const numeric = style === 'numeric';
  const order = sort === 'style' ? (numeric ? 'cited' : 'alpha') : sort;
  const items = cited.map((c, i) => {
    const entry = FindLibraryEntryByKey(c.raw) || null;
    const full = entry ? FullReferenceEntry(entry) : null;
    const generated = full ? (numeric ? FormatReferenceIEEE(full) : FormatReferenceAPA(full)) : '';
    const edit = entry && edits && typeof edits[c.key] === 'string' ? edits[c.key] : null;
    return {
      key: c.key, raw: entry ? entry.key : c.raw, entry, cited: i,
      generated, text: edit !== null ? edit : generated, edited: edit !== null,
      doi: full ? refsDoi(full) : '', url: full ? refsUrl(full) : ''
    };
  });
  const known = items.filter(x => x.entry);
  const unknown = items.filter(x => !x.entry);
  if (order === 'alpha') known.sort((a, b) => refsSortKey(FullReferenceEntry(a.entry), a.key).localeCompare(refsSortKey(FullReferenceEntry(b.entry), b.key)) || a.cited - b.cited);
  known.forEach((x, i) => { x.number = i + 1; x.label = numeric ? String(i + 1) : ''; });
  unknown.forEach(x => { x.number = null; x.label = '?'; });
  return known.concat(unknown);
}

/** lower-case key → number, for the in-text [n] badges (known keys only). */
export function ReferenceNumberMap(list) {
  const map = new Map();
  (list || []).forEach(x => { if (x.number) map.set(x.key, x.number); });
  return map;
}
