/**
 * 03_Notes/Writing_Engine/Block_Engine.js
 * Headless Block Registry & Creation Engine.
 * Manages block definitions, default data structures, contextual insertion, and global note typography.
 */

import { THREE_DEFAULT_CODE, THREE_DEFAULT_HEIGHT } from '../M_Three_View/00_Three_Defaults.js';

export const GLOBAL_FONT_FAMILIES = {
  serif: { label: 'Serif', css: '"Times New Roman", Times, "Liberation Serif", FreeSerif, serif' },
  sans: { label: 'Sans-Serif', css: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  georgia: { label: 'Georgia', css: 'Georgia, Cambria, serif' },
  garamond: { label: 'Garamond', css: '"EB Garamond", Garamond, "URW Garamond", serif' },
  mono: { label: 'Monospace', css: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' },
  // Backward-compatibility aliases for legacy note data:
  times: { label: 'Serif', css: '"Times New Roman", Times, "Liberation Serif", FreeSerif, serif', hidden: true },
  courier: { label: 'Monospace', css: '"JetBrains Mono", ui-monospace, monospace', hidden: true }
};

export const GLOBAL_FONT_SIZES = {
  tiny: { label: 'Tiny', css: '0.8125rem', lineHeight: '1.45' },
  small: { label: 'Small', css: '0.90625rem', lineHeight: '1.5' },
  medium: { label: 'Medium', css: '1rem', lineHeight: '1.6' },
  large: { label: 'Large', css: '1.125rem', lineHeight: '1.7' },
  // Backward-compatibility aliases for legacy note data:
  sm: { label: 'Small', css: '0.90625rem', lineHeight: '1.5', hidden: true },
  base: { label: 'Medium', css: '1rem', lineHeight: '1.6', hidden: true },
  lg: { label: 'Large', css: '1.125rem', lineHeight: '1.7', hidden: true },
  xl: { label: 'Large', css: '1.125rem', lineHeight: '1.7', hidden: true }
};

/**
 * Heading blocks have three levels, stored as 'h1' | 'h2' | 'h3'. Accepts numbers (2), digit
 * strings ('2', 'H2'); 4–6 become 'h3', anything else 'h1' — so outside edits and older
 * files render correctly.
 */
export function normalizeHeadingLevel(level) {
  const n = parseInt(String(level === undefined || level === null ? '' : level).replace(/[^0-9]/g, ''), 10);
  return `h${Number.isFinite(n) ? Math.min(3, Math.max(1, n)) : 1}`;
}

export const BLOCK_DEFINITIONS = [
  {
    type: 'heading',
    label: 'Heading',
    shortLabel: 'H',
    badge: 'H1-H3',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 12h16M4 6v12M20 6v12"/></svg>`,
    description: 'Document section title with auto-numbering',
    createDefault: (opts = {}) => ({
      type: 'heading',
      level: normalizeHeadingLevel(opts.level || 'h1'),
      title: opts.title || ''
    })
  },
  {
    type: 'text',
    label: 'Text',
    shortLabel: 'T',
    badge: '¶ Math',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>`,
    description: 'Paragraph with inline $math$, **markdown**, & task lists',
    createDefault: (opts = {}) => ({
      type: 'text',
      content: opts.content || '',
      bulletStyle: opts.bulletStyle || 'disc'
    })
  },
  {
    type: 'equation',
    label: 'Equation',
    shortLabel: '∑',
    badge: 'LaTeX',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 4h16l-9 8 9 8H4"/></svg>`,
    description: 'Standalone centered display LaTeX math block',
    createDefault: (opts = {}) => ({
      type: 'equation',
      tex: opts.tex || '\\mathbf{F} = m\\mathbf{a}',
      hasBorder: true
    })
  },
  {
    type: 'tikz',
    label: 'TikZ',
    shortLabel: '⬡',
    badge: 'Vector',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/></svg>`,
    description: 'TikZ vector graphics compiled into SVG',
    createDefault: (opts = {}) => ({
      type: 'tikz',
      code: opts.code || '\\draw[thick, fill=purple!20] (0,0) circle (1.2);\n\\draw[->, thick, purple] (0,0) -- (1.2,0) node[midway, above] {$r$};\n\\node at (0,-1.6) {Circle diagram};',
      width: opts.width || 100
    })
  },
  {
    type: 'three',
    label: '3D view',
    shortLabel: '3D',
    badge: 'three.js',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>`,
    description: 'three.js 3D scene: Run to rotate / zoom, Snapshot keeps the picture (M_Three_View/)',
    createDefault: (opts = {}) => ({
      type: 'three',
      code: opts.code || THREE_DEFAULT_CODE,
      width: opts.width || 100,
      height: opts.height || THREE_DEFAULT_HEIGHT
    })
  },
  {
    type: 'image',
    label: 'Image',
    shortLabel: 'Img',
    badge: 'Media',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    description: 'Linked or uploaded graphic with caption',
    createDefault: (opts = {}) => ({
      type: 'image',
      url: opts.url || '',
      caption: opts.caption || '',
      width: opts.width || 100,
      align: 'center'
    })
  },
  {
    type: 'table',
    label: 'Table',
    shortLabel: '⊞',
    badge: 'Grid',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`,
    description: 'Tabular data with math support in cells',
    createDefault: (opts = {}) => ({
      type: 'table',
      content: opts.content || '| Feature | Description | Math / Symbol |\n| :--- | :--- | :---: |\n| Gauss Law | Electric flux relation | $\\nabla \\cdot \\mathbf{E} = \\frac{\\rho}{\\varepsilon_0}$ |\n| Faraday | Induction equation | $\\nabla \\times \\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t}$ |'
    })
  },
  {
    type: 'code',
    label: 'Code',
    shortLabel: '</>',
    badge: 'Syntax',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    description: 'Syntax-highlighted code block with copy button',
    createDefault: (opts = {}) => ({
      type: 'code',
      code: opts.code || '// Write code here\nconsole.log("Hello LaTeX Hub");',
      language: opts.language || 'javascript',
      title: ''
    })
  },
  {
    type: 'block',
    label: 'Callout',
    shortLabel: '★',
    badge: 'Theorem',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    description: 'Theorem, Lemma, Definition, Proof, Tip, Warning … (Callout styles for colours and custom types)',
    createDefault: (opts = {}) => ({
      type: 'block',
      env: opts.env || 'Theorem',
      title: opts.title || '',
      content: opts.content || ''
    })
  },
  {
    type: 'columns',
    label: 'Columns',
    shortLabel: '⚏',
    badge: 'Layout',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="18" rx="1"/></svg>`,
    description: 'Side-by-side multi-column content layout',
    // Reference model: the container lists member ids (`members`, `rows`); the member blocks
    // live in note.blocks right after it. createDefault alone gives an empty container —
    // use createBlockWithMembers() to get the container plus its starter members.
    createDefault: (opts = {}) => ({
      type: 'columns',
      layout: opts.layout || '50-50',
      members: [],
      rows: []
    }),
    createMembers: (opts = {}) => [
      createNewBlock('text', { content: '' }),
      createNewBlock('text', { content: '' })
    ]
  }
];

export const BLOCK_DEF_MAP = new Map(BLOCK_DEFINITIONS.map(d => [d.type, d]));

/**
 * Creates a new block instance with unique ID and default payload.
 */
export function createNewBlock(type, options = {}) {
  const def = BLOCK_DEF_MAP.get(type) || BLOCK_DEF_MAP.get('text');
  const base = def.createDefault(options);
  return {
    id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ...base
  };
}

/**
 * Creates a block plus the member blocks it starts with (only the Columns container has any).
 * The container references the members (`members` + one row side by side).
 * @returns {Object[]} [block, ...members] — insert them together, in this order
 */
export function createBlockWithMembers(type, options = {}) {
  const block = createNewBlock(type, options);
  const def = BLOCK_DEF_MAP.get(block.type);
  const members = def && typeof def.createMembers === 'function' ? def.createMembers(options) : [];
  if (members.length) {
    const ids = members.map(m => m.id);
    block.members = ids;
    block.rows = [ids.slice()];
  }
  return [block, ...members];
}

/**
 * Inserts several blocks (e.g. a container and its members) at targetIndex, keeping their order.
 * Returns the index of the first inserted block.
 */
export function insertBlocksAt(blocks = [], newBlocks = [], targetIndex = -1) {
  if (!Array.isArray(blocks) || !newBlocks.length) return 0;
  const at = (targetIndex < 0 || targetIndex >= blocks.length) ? blocks.length : targetIndex;
  blocks.splice(at, 0, ...newBlocks);
  return at;
}

/**
 * Inserts a block into the note's block array at targetIndex.
 * If targetIndex is -1, null, or out of range, appends to the end.
 * Returns the index where the block was inserted.
 */
export function insertBlockAt(blocks = [], newBlock, targetIndex = -1) {
  if (!Array.isArray(blocks)) return 0;
  if (targetIndex < 0 || targetIndex >= blocks.length) {
    blocks.push(newBlock);
    return blocks.length - 1;
  }
  blocks.splice(targetIndex, 0, newBlock);
  return targetIndex;
}

/**
 * Orientation containers (Callout + Multi-Column) reference member blocks by ID
 * instead of embedding them — removing a block from a container never touches the block itself.
 */
export function isOrientationContainer(block) {
  return Boolean(block) && (
    block.type === 'block' || block.type === 'theorem' ||
    block.type === 'columns' || block.type === 'multicolumn' || block.type === 'multi-column'
  );
}

/**
 * Normalizes a container's membership/rows: every member id appears in exactly one row,
 * rows only reference live members, and unplaced members are appended as a trailing row.
 * @returns {{ members: string[], rows: string[][] }}
 */
export function normalizeOrientationRows(block) {
  const members = Array.isArray(block?.members) ? block.members.filter(Boolean) : [];
  let rows = (Array.isArray(block?.rows) && block.rows.length)
    ? block.rows.map((r) => (Array.isArray(r) ? r.filter(Boolean) : []))
    : [];

  const seen = new Set();
  rows = rows
    .map((row) => row.filter((id) => {
      if (seen.has(id) || !members.includes(id)) return false;
      seen.add(id);
      return true;
    }))
    .filter((row) => row.length > 0);

  const missing = members.filter((id) => !seen.has(id));
  if (missing.length > 0) rows.push(missing);

  const rawRatios = Array.isArray(block?.rowRatios) ? block.rowRatios : [];
  const rowRatios = rows.map((row, rIdx) => {
    const existing = Array.isArray(rawRatios[rIdx]) ? rawRatios[rIdx] : null;
    if (existing && existing.length === row.length && existing.every((v) => Number(v) > 0)) {
      return existing.map(Number);
    }
    const share = Math.round(100 / Math.max(1, row.length));
    return Array(row.length).fill(share);
  });

  return { members: rows.flat(), rows, rowRatios };
}
