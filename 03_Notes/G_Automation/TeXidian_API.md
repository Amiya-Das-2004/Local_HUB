# TeXidian automation API (`window.TeXidianAPI`, version 5)

For scripts and assistants that drive TeXidian in a browser tab (for example the
`texidian-notes` Claude skill through Claude in Chrome). Source: `03_Notes/G_Automation/`.
Every call uses the app's own code paths: block templates, the image asset store,
`SaveNotesState` (unsaved count, crash recovery) and a normal re-render.
Changes are **unsaved** until the user presses Save (Ctrl+S), like any edit.

## Stable globals (do not rename)

| Global | Use |
| :--- | :--- |
| `window.NotesState` | The live vault: `{ notes: [{ id, title, folder, tags, blocks: [...] }], ... }`. |
| `window.SaveNotesState(window.NotesState)` | Call after editing `NotesState` directly (marks unsaved, normalises legacy shapes). |
| `window.initNotesApp()` | Re-render. Since this version it goes through the page router, so Save button and storage chip stay wired. |
| `window.GetNotesUnsavedChangesCount()` | Number of unsaved changes. |
| `window.TeXidianAPI` | The helpers below. |

## Notes and blocks

`noteRef` = a note id, its exact title, or its title in any letter case (or the note object).
`at` = `'end'` (default) · `'start'` · an index · `{ after: blockId }` · `{ before: blockId }`.
Insert/add calls save + re-render and return `{ noteId, index, ids }` (ids of the inserted blocks).

| Call | Does |
| :--- | :--- |
| `listNotes()` | `[{ id, title, folder, blocks }]` (block count only — cheap). |
| `getNote(noteRef)` | The note object (with `blocks`). |
| `blockTypes()` | `['heading','text','equation','tikz','three','image','table','code','block','columns']` (`three` = 3D view). |
| `createNewBlock(type, options)` | One new block with defaults and a fresh id. |
| `createBlockWithMembers(type, options)` | `[block, ...members]`. For `'columns'`: the container plus two empty text blocks it docks. |
| `insertBlock(noteRef, blockOrArray, at, { render })` | Inserts a block or `[container, ...members]`. Blocks without `id` get one. |
| `addBlock(noteRef, type, options, at)` | Create + insert in one call (columns come with their members). |
| `rerender()` | Re-render the current page. |

Options per type (all optional): heading `{ title, level }` (`1`–`3` or `'h1'`–`'h3'`), text `{ content }`
(markdown + `$math$`), equation `{ tex }`, code `{ code, language }`, table `{ content }` (markdown table),
callout `type: 'block'` `{ env: 'Theorem'|'Definition'|'Proof'|'Warning'|'Note', title, content }`,
tikz `{ code }`, columns `{ layout: '50-50' }`.

**Columns format.** A columns block lists member ids: `{ type: 'columns', members: [idA, idB], rows: [[idA, idB]] }`;
the member blocks are ordinary blocks in `note.blocks` right after it. The old `cols: [...]` format is converted
automatically, but empty text children are dropped then — prefer `addBlock(note, 'columns')`.

## Images (no image data passes through the caller)

| Call | Does |
| :--- | :--- |
| `imageInboxStatus()` | `{ supported, connected, name, permission }`. |
| `listInboxImages()` | `[{ name, size, lastModified }]` of image files in the image folder, newest first. |
| `addImageFromInbox(noteRef, fileName, { caption, width, tag, at })` | Reads `fileName` from the image folder and adds an image block. |
| `addImageFromClipboard(noteRef, { caption, width, tag, at })` | Adds the image the user copied (the browser may ask once). |
| `addImageFromDataUrl(noteRef, dataUrl, opts)` | For small images / SVG already available in the page. |

Image calls return `{ noteId, index, ids, blockId, asset, bytes }`. `width` is a percentage (10–100).
Images are resized/compressed like the Upload button (WebP when possible) and stored once in the
asset store; the block holds `url: 'asset:<hash>'`.

**Image folder setup (once, by the user):** storage chip in the header (e.g. "In this HTML" or the
data-file name) → **Connect image folder…** → pick a folder. After the browser restarts it may need
**Allow image folder &lt;name&gt;** (one click, same menu). Needs Chrome/Edge (or Brave with
`brave://flags/#file-system-access-api`). Folder pickers only open from a click, so scripts cannot
connect it themselves; every error message says which menu item to click.

## BibTeX library ↔ PDFs (version 2)

`key` = a citation key (any letter case). Changes are unsaved until Save, like any edit.

| Call | Does |
| :--- | :--- |
| `listBib()` | `[{ key, title, year, hasPdf }]` — short, no abstracts. `hasPdf`: a Drive link or a confirmed local file. |
| `getBibPdf(key)` | The Drive link `{ driveId, name, folderId, folderLabel, linkedAt }` or `null`. |
| `linkPdf(key, driveFileId)` | Links a Drive file (name + folder read from Drive; refused if trashed). Needs a tab signed in to Google (any Drive action by the user once). Returns the link. |
| `unlinkPdf(key)` | Removes the Drive link (the file stays in Drive). `true` when there was one. |
| `findPdfCandidates(key)` | `{ candidates: [{ source: 'local' \| 'drive', name, path \| driveId, folderLabel?, score }], notes }` — score 3 = the owner's exact file name, 2 = title + first author, 1 = cite key in the name. Drive is searched only after the user pressed *Find PDFs → Search Google Drive too* once in this tab; `notes` says what was not searched. |
| `openBibPdf(key, view?)` | No view: opens the paper in a new tab — Drive PDF → local PDF → DOI → URL; returns `'drive' \| 'local' \| 'doi' \| 'url' \| ''`. With `view` = `'beside'` (panel docked next to the note), `'window'` (floating window), `'tab'` or `'download'`: the in-app PDF viewer; returns the view used or `'fallback'` (message + "Open in new tab" shown, or the DOI/link opened). Browsers may block new tabs when not called from a click. |

Naming scheme the owner uses for PDFs: `(Shekhar)_Title.pdf`, `(Shekhar_&_Pillai)_Title.pdf`,
`(Shekhar_&_Pillai_et_al)_Level_Setbased_Topology_Optimization_….pdf` (title words capitalised,
`_` between words, hyphens and punctuation dropped).


## Automatic References (version 3)

Every note that cites library entries ends with a **References** section (not a block — rebuilt from the
note's `\cite{}` keys; only cited papers). The citation style (`NotesState.citationStyle`) drives the
in-text badges and the list: `numeric` → IEEE-like in cited order, `[1] …`; `authoryear` / `authortitle`
→ APA-like, alphabetical. Keys not in the library: `[?]`. All changes are unsaved until Save; call
`rerender()` to redraw the note on screen.

| Function | What it does |
| :--- | :--- |
| `getReferences(note)` | `[{ key, label, number, inLibrary, text, edited, doi, url }]` in list order. `label` is `'1'`… (numeric), `''` (author styles) or `'?'` (not in the library); `text` is plain (edited text when edited). |
| `getReferenceSettings(note?)` | Effective `{ enabled, heading, sort, fontSize, spacing, showDoi, showUrl, showPdf }`. Without a note: the vault defaults. `sort`: `'style' \| 'cited' \| 'alpha'`; `fontSize`: `'small' \| 'normal' \| 'large'`; `spacing`: `'compact' \| 'normal' \| 'relaxed'`. |
| `setReferenceSettings(patch, note?)` | Without a note: patch the vault defaults (`vaultMeta.referenceSettings`). With a note: that note's overrides (`note.references.settings`; a value of `null` removes an override). Returns the effective settings. |
| `editReference(note, key, text)` | This note's text for one reference (`*italic*` markup), kept even while the note stops citing it. `text` `null` → back to the generated text. Returns the reference (as in `getReferences`) or `null` when the note does not cite `key`. |

Writing citations: store them as `$\cite{key}$` (or `$\cite{a, b}$`). A bare `\cite{key}` outside `$…$`
also renders as a badge; typing it in the editor wraps it in `$…$` automatically.

New saved fields: `vaultMeta.referenceSettings` (only non-default fields) and
`note.references = { settings: {…}, edits: { lowerCaseKey: text } }` (absent when empty).


## Callouts (version 4)

A callout block is `{ type: 'block', env, title, content }` (`createNewBlock('block', { env: 'Lemma', title, content })`).
`env` is any name from `calloutTypes()`: Theorem, Lemma, Corollary, Proposition, Definition, Example, Remark,
Note, Proof, Tip, Warning, Important, Info, or a custom type. Numbers ("Theorem 2.1") are computed, never stored
in the block. All changes are unsaved until Save; call `rerender()` to redraw.

| Function | What it does |
| :--- | :--- |
| `calloutTypes()` | `[{ name, icon, numbered, custom, light: { bg, accent }, dark: { bg, accent } }]` in menu order. |
| `setCalloutStyle(name, patch)` | `patch`: `{ light?: { bg?, accent? }, dark?: {…}, icon?, numbered? }` — colours `#rrggbb`, `icon` one of the callout symbols (sigma, layers, branch, target, book-open, flask, message, pin, square-check, lightbulb, alert-triangle, alert-octagon, info, help, star, flag, bookmark, zap, key, eye, compass, puzzle, heart, hash, graduation, shield, quote, pencil, file, check). Vault-wide. |
| `addCalloutType(name, from = 'Note')` | New custom type starting from another type's look; returns its name. |
| `removeCalloutType(name)` | Removes a custom type; its callouts keep their text and show with the Note look. |
| `getCalloutNumbering(note)` / `setCalloutNumbering(note, patch)` | `{ counting: 'none' \| 'shared' \| 'type' \| 'section', format: 'numeric' \| 'alphabetic' \| 'alphabetic_small' \| 'roman' \| 'roman_small' }`, per note (default shared / numeric). |

New saved fields: `vaultMeta.calloutStyles` (only changes from the defaults) and `note.calloutNumbering` (absent = default).


## PDF page breaks (block field)

Any text, image, table, callout or columns block may carry `breakable: false`: in the PDF export it is kept
whole on one page. Without the field (the default) it may continue on the next page, only between its rows
(text lines, image-grid rows, table rows with the header repeated, Columns rows, a callout's text). Set it
with `insertBlock` / by editing the block object, then `rerender()`; unsaved until Save.

## 3D view blocks (block type `three`)

`createNewBlock('three', { code, width, height })` / `addBlock(note, 'three', { code })` makes a three.js block:
`{ type: 'three', code, width (10–100 %), height (px, 120–1200), snapshot?, camera?, hasBorder?, caption?, tag?, allowNumbering? }`.
`code` is JavaScript run (only when the user presses **Run**) with these names ready: `THREE`, `OrbitControls`, `scene`,
`camera`, `renderer`, `controls`, `lights`, `ui` (`slider`, `checkbox`, `button`, `text`), `onFrame(fn(t, dt))`, `view`.
`snapshot` (`asset:<hash>`) and `camera` are written by the block's Snapshot button — do not invent them; a block without a
snapshot shows a "press Run" box and prints as one short line in the PDF. Lessons: the "Learn three.js" note
(button in the block's edit bar). No API version change: this is only a new block type.

## Links into PDFs, highlights, snips (version 5)

The in-app PDF reader (docked panel / floating window) lets the user select lines or snip an area and paste a
link into a note. Each link target is an **annotation** saved with the notes (never in the PDF):
`vaultMeta.pdfAnnotations = [{ id: 'pa_…', key, kind: 'text' | 'area', page, rects: [{ p, x, y, w, h }], text, color, created }]`
— `key` = BibTeX key of the paper, `rects` = boxes in page fractions (0–1, top-left origin, `p` = page),
`color` = `null` or `'yellow' | 'green' | 'blue' | 'red'` (a lasting highlight). Settings:
`vaultMeta.pdfLinkSettings = { style: 'quote-cite' | 'cite' | 'quote', openIn: 'window' | 'beside' }`.

* **Text link** in any text: `\href{pdf:<key>#<id>}{display text}` — works as plain text (no `$…$`; keep
  `{`, `}`, `\` and `$` out of the display text). Clicking it opens the paper at the outlined lines.
* **Snipped image:** an image block with `pdfLink: { id }` (`url`/`content` = `asset:<hash>` of the picture,
  caption e.g. "Smith 2021, p. 5"). Its caption / image / "Open in PDF" button open the paper at the area.
* Annotations are made by the user in the reader (they need the PDF page geometry); scripts read and use them.

| Function | What it does |
| :--- | :--- |
| `listPdfLinks(key?)` | Copies of all annotations, or one paper's (`key` any letter case). |
| `pdfLinkMarkup(id, style?)` | The text to put into a note for annotation `id`: `\href{pdf:key#id}{…}`, in `style` `'quote-cite'` ("“Quote” — Smith 2021, p. 5"), `'cite'` ("Smith 2021, p. 5") or `'quote'` (default: the user's setting). `''` for an unknown id. |
| `openPdfLink(linkOrId, view?)` | Opens the paper at the link (`'pdf:key#id'` or an annotation id); `view` `'window'` \| `'beside'` (default: the setting). Returns the view used or `'fallback'`. Needs the PDF available here (Drive signed in, a stored copy, or the local paper folder). |

Changes to annotations count as unsaved changes. Drive PDFs opened in the reader are kept in this browser's
storage (IndexedDB `tixidian-pdf-cache`, up to 500 MB) and open offline; the copy in Drive is never changed.

## Example

```js
const A = window.TeXidianAPI;
const { ids } = A.addBlock('Optics', 'heading', { title: 'Results', level: 2 });
A.addBlock('Optics', 'text', { content: 'Intensity follows $I = I_0 \\cos^2\\theta$.' }, { after: ids[0] });
await A.addImageFromInbox('Optics', 'malus_plot.png', { caption: 'Measured intensity', width: 70 });
```
