# Tixidian — Handoff for a new session

Read this first, then `03_Notes/Notes.md` (architecture + function tables) and
`03_Notes/Notes_Issues_And_Fixes.md` (open ideas).

**Project:** Tixidian — the Notes tab of Local_HUB (`Amiya-Das-2004/Local_HUB`), a
single-HTML, Overleaf + Obsidian style notes app.

## Working rules (from the owner)

1. Work only on the **`Notes` branch**, only in `03_Notes/` (plus the shared files it needs in
   `00_Components/` and `Standalone/TeXidian.html`). Don't touch `v3` or `main` unless asked.
   Merges to `main` are done by hand: a squash of only the Notes files, never a GitHub merge button.
2. **Vanilla JS, one file per job.** Register every new module in **both bundlers**:
   `03_Notes/Tab_Notes/Tab_Save_Handler.js` (`tabModuleFiles`) and `00_Components/05_Save_Button.js`.
   Top-level names must be unique (the standalone build puts every file into one scope).
3. **Read `03_Notes/Notes.md` before editing and update it after every edit** (folder tree,
   import tables, function tables with line ranges).
4. `03_Notes/Tab_Notes/Notes.html` is the source page; its Save compiles `Standalone/TeXidian.html`
   (the output is named TeXidian, never Notes).
   Both must keep working and both must be tested in a browser.
5. Work in phases: after each phase test → update `Notes.md` → commit and push to `Notes`.
   Only ask the owner when a decision really is theirs.
6. Single-file philosophy: no loose asset folders. Data lives inside the HTML or in **one**
   JSON data file.
7. Keep replies short; explain problems before building on them.

## Done so far (all on `Notes`)

- **Wiki links:** `[[Note]]` opens a popup; Ctrl+click opens a new tab.
- **Task checkboxes:** typing `-[]` creates one; themed and aligned in every mode; toggling no
  longer merges a block's lines.
- **TikZ:** online `@drgrice1/tikzjax` engine from jsdelivr, loaded only when a compile is needed.
  Each block saves its SVG (`block.svg` / `block.svgKey`); fonts are stored in
  `NotesState.tikzFonts`. Compiles only when the code or global preamble changes; a failed or
  offline render keeps the old SVG with a warning. Full Overleaf documents can be pasted in;
  unavailable packages (e.g. tkz-euclide) give a warning. Old `v1` engine and reference folders removed.
- **Macros:** global only; old per-note macros are merged into the global set on load.
- **A1–A3 (`D_Data_File/`):** optional JSON data file via the File System Access API, saved in
  place with backups; falls back to notes inside the HTML when the API isn't available;
  "Move my notes to a data file" plus an app-only HTML.
- **C1–C3 (`E_Note_Ops/`, `Writing_Engine/Structure_History.js`):** notes — duplicate, move to
  folder, merge; blocks — multi-select, copy/cut/paste across notes and tabs, duplicate, move to
  note, delete. Clashing tags/labels get `-2`; links are rewritten when blocks move; everything
  can be undone (toast Undo or Ctrl+Z outside text fields).
- **Issues 1–3 (`Writing_Engine/Asset_Store.js`, `Asset_Migrate.js`):** images stored once by
  content hash; blocks hold `asset:<hash>`; files carry `assets` with only referenced images
  (via `NotesState.toJSON`, so every save path writes them); small recovery snapshots with a
  warning toast when the browser refuses one; old inline images migrate on load; WebP encoding.
- **Copy as source (`E_Note_Ops/10_Rendered_Copy.js`):** copying selected rendered text gives
  `$\Omega$`, `**bold**`, `- ` bullets; a drag no longer flips a block into edit mode.
- **Automation API (`G_Automation/`, reference `G_Automation/TeXidian_API.md`):** `window.TeXidianAPI`
  (blocks, columns, images from a connected image folder or the clipboard). The `texidian-notes`
  Claude skill depends on `NotesState`, `SaveNotesState`, `initNotesApp`,
  `GetNotesUnsavedChangesCount`, `TeXidianAPI` — never rename them; tell the owner when the API
  changes so the skill can be updated. `window.initNotesApp()` now re-renders through the router.
- **Google Drive data file (`H_Google_Drive/`, guide `H_Google_Drive/Google_Drive_Setup.md`):** open the
  notes JSON from Drive, Save writes back; needs `http://localhost` (the storage menu shows the command
  on a file:// page) and the owner's Google client ID. A Drive file is a handle look-alike plugged
  into data-file mode (`RegisterDataFileSource`, `AttachDataFileHandle`). Google's Drive picker (`06_Drive_Picker.js`, needs API key + project number) browses folders
  to open a notes file or choose the folder for a new one. Images from Drive: not yet.
  Tested only against a fake Google (no network to Google in the sandbox).
- **PDF export (`I_PDF_Export/`):** each note → A4 PDF via the browser's "Save as PDF", from the note card
  "⋯" menu or the toolbar PDF button; five embedded LaTeX fonts (Latin Modern, TeX Gyre Termes /
  Pagella, Libertinus, Charter; licences in `I_PDF_Export/Font_Licenses.md`), 10/11/12 pt, LaTeX or
  narrow margins, title block, blocks kept whole. Fonts add ~830 KB to the HTML (owner's choice).
  Test with Playwright's `page.pdf()` after `PrepareNotePdf()` (stub `window.print`).
- **Paper PDFs (`J_Paper_PDFs/`):** BibTeX entries link to their PDF in Drive (`entry.pdf`) or a local
  PDF folder (found by the owner's naming scheme); 📄 opens Drive → local → DOI → URL; Link (picker,
  pre-searched), Upload (renamed), Find PDFs (local + Drive with the extra `drive.metadata.readonly`
  scope), Export .bib / cited .bib with optional `file =`. TeXidianAPI v2. Library and cite popup get
  them through registered extensions. Library edits now count as unsaved changes (they did not before).
  Fixed: the cite popup never opened in a saved TeXidian.html (DOM marker saved into the file).
- **UI polish (Dec 2026, part 1):** one stacking order (modals 200, dialogs over modals 300, toasts 400;
  see Notes.md under `04_Icons.js`); every emoji used as an icon replaced by inline SVG (`04_Icons.js`);
  Library entries are cards with a status chip (Drive / Local / Missing / None), one main button and a ⋯
  menu (extension API: `entryStatusHTML`, `entryPrimaryHTML`, `entryMenuItems`).
- **PDF viewer (Dec 2026, part 2, `J_Paper_PDFs/08_PDF_Viewer.js`):** papers open inside TeXidian —
  beside the note (docked, resizable; the note stays usable), in a floating window, in a new tab, or as
  a download, chosen per click (Library "Open PDF ▾", the cite popup, `openBibPdf(key, view)`). Drive
  PDFs are downloaded with the Drive API (`ReadDriveFileBlob`) and shown as a blob; errors show a message
  + "Open in new tab". BibTeX accents now display as Unicode (`bibDisplayText`). Testing: the default
  headless Chromium has no PDF viewer — launch with `{ channel: 'chromium' }` to render real PDFs.
- **References (Dec 2026, part 3, `K_References/`):** each note ends with an automatic References list
  (only cited papers, live while typing, IEEE-like numeric / APA-like author styles from the one citation
  style, PDF ▾ + DOI/URL, per-note Edit/Reset, ⚙ settings for all notes or this note). In-text numbers now
  follow the list and count citations in callouts/captions/tables; unknown keys show `[?]`. Typing
  `\cite{key}` collapses into `$\cite{key}$`; bare `\cite{}` renders as a badge. Saved fields:
  `vaultMeta.referenceSettings`, `note.references` (passed through `sanitizeNote`, counted as unsaved).
  TeXidianAPI version 3.
- **Callouts (Dec 2026, part 4, `L_Callouts/`):** new look (soft background, thin accent bar, SVG symbol,
  "Theorem 1 (Title)", Proof with ∎), 13 types (+ Tip, Important) and custom types, a "Callout styles" page
  (light/dark colours with live preview and contrast check, symbol, numbered, reset, accent bar), and a Callout
  section in the Numbering popup (None / Shared / Per type / Per section × 1 A a I i). Saved fields:
  `vaultMeta.calloutStyles`, `note.calloutNumbering`. Block data unchanged. TeXidianAPI version 4.
- **PDF page breaks + margins (Dec 2026, `I_PDF_Export/05_Block_Breakable.js`):** every text, image, table,
  callout and columns block has a "Breakable" toggle (default on; `block.breakable: false` keeps it whole). It
  splits only between rows (grid rows, table rows with repeated header, Columns rows, callout text). The PDF
  dialog adds margins Minimal (5 mm) / None (0 mm, no page numbers) and Page breaks: each block's setting /
  break all / keep all whole. Browsers cannot keep a block taller than a page whole, and never split a
  scrolling box (the print CSS opens them up). Breakable means normal flow (less blank space): an image
  grid used to jump to a new page because its `<figure>` wrapper was `break-inside: avoid` — fixed; the test
  checks that the page before a breakable block never leaves room for its first row.
- **Drive picker key per browser (Dec 2026):** the Picker API key + project number are read from this
  browser's localStorage only and stripped from saved notes files (they used to travel in
  `vaultMeta.googlePicker`; on a second computer that key made the picker fail with "The API developer key is
  invalid"). Setup pre-fills an old file copy (marked) and has a troubleshooting fold-out. The sticky
  "move to a data file" toast now sits under dialogs (z 150), and `.df-dialog` scrolls on short screens.
- **3D views (Dec 2026, `M_Three_View/`):** block type `three` — JavaScript that builds a three.js scene. three.js 0.160.0 +
  OrbitControls are embedded as text (`01_Three_Lib_Source.js`, generated, ~710 KB) and turned into modules with Blob URLs only
  when a view is Run, so it works offline from `file://`, `localhost` and `TeXidian.html`. Code runs only on **Run**. A note
  opens with each block's **snapshot picture** (Snapshot = picture + camera angle, stored once like images); the PDF prints
  it. Width % and Height px per block; max 4 live views (oldest stops), off-screen views pause, removed ones are freed;
  errors show inside the block. "Learn three.js" (edit bar) opens/creates a tutorial note with 10 lessons (shapes … bending,
  torsion, shear, grains). Not yet (owner wants to discuss first): a function library / Examples menu, data files.
  Testing: headless Chromium draws WebGL with `--use-angle=swiftshader --enable-unsafe-swiftshader`.
- **PDF links, highlights and snips (Dec 2026, `N_PDF_Reader/`):** like Obsidian's PDF++. The docked panel and the
  floating window now use TeXidian's own reader (PDF.js 4.10.38 embedded as text, generated `01_PdfJs_Source.js`,
  ~1.8 MB, started only when a PDF opens; "New tab" keeps the browser viewer). Select text → **Copy link** (3 looks,
  ▾ picks the default) or a colour dot (lasting highlight + link); paste gives `\href{pdf:<bibkey>#<id>}{…}`, which
  works in plain text (other `\href` still only inside `$…$`). Clicking it opens the paper (floating window by
  default; ⋯ menu: side panel) at the page with the lines outlined. **Snip** → box → Insert into note / Copy: an
  image block with `pdfLink: { id }`; caption / image (reading mode) / corner button open the paper at the area.
  Data: `vaultMeta.pdfAnnotations` + `vaultMeta.pdfLinkSettings` (count as unsaved changes; links keep working when
  the PDF is renamed or re-linked, since they store the BibTeX key). Drive PDFs are stored in this browser's
  IndexedDB after the first download (500 MB, least recently opened go first, "Clear stored PDFs" in ⋯) and open
  offline; a newer Drive version replaces the copy in the background; Drive is never written. The worker is a
  CLASSIC worker: browsers refuse module workers from blob URLs on `file://` (found by the standalone test).
  TeXidianAPI version 5 (`listPdfLinks`, `pdfLinkMarkup`, `openPdfLink`).
- **DOI and web links of papers / books (Dec 2026):** `link = {https://…}` is read like `url` (also
  `howpublished = {\url{…}}`; older entries are read from their own BibTeX text — one paste can hold many
  entries, so only the entry's own part is read). Library ⋯ menu starts with **Open DOI (10.…)** and/or **Open
  link** for every entry. References show `doi: 10.…` (link to doi.org); the web link only when there is no DOI.
  Helpers: `BibEntryDoi` / `BibEntryLink` (`Writing_Engine/BibTeX_Parser.js`).
- **Columns:** new Columns blocks use `members`/`rows` (+ docked text blocks); legacy `cols` from
  outside edits is converted immediately; numeric heading levels are normalised.
- **B1–B2 (`F_Share/`):** share one note as a read-only HTML; export everything as one HTML.
  The shared view's bottom dock shows only Sidebar + Fonts (no empty separators).

## Known gaps

- The real file-picker dialogs and the browser's permission prompt were never tested (headless
  tests used a stand-in). Do one manual round in Chrome: Open data file → Save → close → reopen.
- Brave needs `brave://flags/#file-system-access-api` turned on for data files.
- The demo note in the root `Index.html` still mentions the old `v1` engine.
- Root `README.md` still links `Standalones/Notes.html` (outside `03_Notes/`, left as is).
- The real folder picker for the image folder was only tested with a stand-in (like the data file).
- Next open items in `Notes_Issues_And_Fixes.md`: Issue 4 (save the HTML in place — data-file mode
  already saves the JSON in place) and Issue 6 (storage meter; `GetAssetStats()` is ready).
- Note logos (`note.logo.data`) still keep their image inline (small, one per note).

## How the previous session tested (scripts were in a temporary scratchpad and are gone)

- Serve the repo: `python3 -m http.server 8765 --bind 127.0.0.1`, then drive it with Playwright.
- Use the real Tailwind **v3** Play CDN build for tests (npm `tailwindcss-cdn@3.4.10`, file
  `3.4.10/tailwindcss.js`); Tailwind v4 lays the app out differently and hides real problems
  (the Library-under-search-bar bug only showed with v3).
- `Notes.md` line ranges can be re-checked with a small script: find each table row's function
  (`function|const|let|class NAME`) in the file, count braces to its end; rows naming several
  functions span all of them. Skip hand-checked rows (a `… / styles` row covering an injected style
  block, code `*(inside …)*` another function, module side effects): a brace count gets those wrong.
- The sandbox can't reach CDNs, so route Tailwind, KaTeX and `@drgrice1/tikzjax` (from `npm pack`)
  to local copies.
- Fake File System Access API: handles with `getFile`, `createWritable`, `queryPermission`,
  `requestPermission`, backed by the Node process (`ctx.exposeBinding`). The app's handle store
  uses `window.__TIX_HANDLE_STORE_MEMORY__` (a Map) when present.
- Test ideas that worked: upload a big PNG with `setInputFiles` on `.file-upload-input`; check
  `#NotesData` has no `data:image`; save via `SaveNotesStandalone()` and reopen the download
  over `file://`; fill `sessionStorage` to test the recovery warning. In study view scroll images
  into view before reading `naturalWidth` (they are `loading="lazy"`).
- Rebuild the standalone: open `Tab_Notes/Notes.html` on the server, run its
  `SaveNotesStandalone()`, then copy ONLY the bundled `<script type="module">` into
  `Standalone/TeXidian.html` (keeps its head, styles and data; avoids CDN artifacts from the sandbox).
- PDF reader tests: make a test PDF (e.g. with Chromium `page.pdf()` from generated HTML), put it into the
  IndexedDB store `tixidian-pdf-cache` / `pdfs` under a fake `driveId`, add a BibTeX entry with
  `pdf: { driveId }` — with Drive inactive the stored copy is used, so no Google sign-in is needed. Grant
  `clipboard-read`/`clipboard-write` to read the copied link. Always also test the standalone over `file://`.
- In the standalone the app code sits in a `<script>` inside `<body>`: check rendered blocks, not
  `document.body.textContent` (it contains the code's own strings).
