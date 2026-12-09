# 03_Notes — Architectural & API Reference

Comprehensive modular documentation of the Local_HUB Notes engine. Includes card decks, block-based rich text/LaTeX/TikZ editor, interactive citation manager, knowledge graph view, and multi-shell data synchronization.

---

## Folder Structure

```
03_Notes/
│
├── 00_State.js                             ← Reactive notes state, vault serialization, debounced storage
├── 01_Header.js                            ← Header shell with title, navigation, import/export, and save triggers
├── 02_Utils.js                             ← String escapes, task toggling, raw descriptions, folder extractors
├── 03_Library.js                           ← BibTeX bibliography manager, modal dialog, and citation styler
├── 04_Icons.js                             ← Inline SVG icons for the whole UI (no emoji) + the callout symbol set
├── Notes.js                                ← Master lifecycle orchestrator for card/editor/graph views
├── Notes.md                                ← This architecture & API reference
├── Notes_Issues_And_Fixes.md               ← Known issues (single-file storage limits) and the planned in-file fixes
├── HANDOFF.md                              ← Start here in a new session: working rules, what's done, known gaps, how to test
├── Tab_Notes/                              ← Dedicated standalone single-tab runner and handler adapters
│   ├── Notes.html                          ← Single-tab source page (title "TeXidian"); its Save builds Standalone/TeXidian.html
│   ├── Tab_Import_Export_Handler.js        ← Tab-isolated JSON backup and recovery adapter
│   ├── Tab_Logo_Handler.js                 ← Custom Notes logo branding click router
│   └── Tab_Save_Handler.js                 ← Tab-isolated self-contained standalone HTML bundler
│
├── A_Notes_Card_View/                      ← Card deck gallery and management view
│   ├── 01_Navbar.js                        ← Card view top navigation container
│   ├── 01_Navbar/
│   │   ├── 01_Card_View_Toggle.js          ← Compact vs standard card layout switcher
│   │   ├── 02_Group_Filter.js              ← Folder and tag filtering dropdown / badges
│   │   ├── 03_Search_Bar.js                ← Real-time note search and title/content filter
│   │   ├── 04_Graph_Toggle.js              ← Switch between card gallery and knowledge graph
│   │   ├── 05_Delete_Button.js             ← Batch/card deletion action confirmation
│   │   ├── 06_Add_Edit_Button.js           ← Create new note and edit note metadata modal
│   │   └── 07_Library_Button.js            ← Open BibTeX library manager dialog button
│   ├── 02_Notes_Card.js                    ← Individual note card renderer, tag pills, click routing
│   └── A_Notes_Card_View.js                ← Card view orchestrator and DOM mounter
│
├── B_Editor_View/                          ← Block-based LaTeX & Markdown document editor
│   ├── 01_Doc_Header.js                    ← Note title and metadata bar in editor
│   ├── 02_Floating_Toolbar.js              ← Bottom floating dock toolbar: Back/Sidebar/Reading/Macros/Fonts/Library + Numbering popup (\cite{}, \Fig{}, \eqref{})
│   ├── 03_Study_View.js                    ← Read-only distraction-free study layout
│   ├── 04_LaTeX_Editor.js                  ← Document editor core: block list, reordering, shortcuts
│   │
│   ├── 01_Blocks/                          ← Modular editor block renderers
│   │   ├── Block_Actions.js                ← Move up/down, duplicate, delete block controls
│   │   ├── Block_Block.js                  ← Callout block (look from L_Callouts/: soft bg, accent bar, symbol, "Theorem 1 (Title)")
│   │   ├── Block_Dispatcher.js             ← Routes block data to specific type renderer
│   │   ├── Block_Item.js                   ← Block item model and boundary manager
│   │   ├── Block_Textarea.js               ← Auto-resizing textarea with keyboard navigation
│   │   ├── Code_Block.js                   ← Syntax highlighted code block with copy button
│   │   ├── Equation_Block.js               ← MathJax/KaTeX display equation with live preview
│   │   ├── Figure_Utils.js                 ← Figure numbering, caption labels, subcaptions
│   │   ├── Heading_Block.js                ← Heading 1-6 block with dynamic TOC anchoring
│   │   ├── Image_Block.js                  ← Resizable image embed block with captions
│   │   ├── Multi_Column_Block.js           ← Orientation container (reference model, rows of docked member blocks)
│   │   ├── Orientation_Modal.js            ← Orientation Manager dialog + shared member-row renderer
│   │   ├── Table_Block.js                  ← Interactive markdown table with add/del row/col
│   │   ├── Table_Templates.js              ← Predefined academic table templates
│   │   ├── Table_Templates_Modal.js        ← Visual gallery modal for table templates
│   │   ├── Text_Block.js                   ← Main rich-text / markdown / citation block
│   │   ├── Text_Block/                     ← Specialized text block submodules
│   │   │   ├── Cite_Autocomplete.js        ← Autocomplete popup for \cite{} references
│   │   │   ├── Cite_Preview.js             ← Hover tooltip showing citation bibliography details
│   │   │   ├── Wiki_Link_Autocomplete.js   ← Obsidian-style [[ note + ^block suggester popup
│   │   │   ├── Wiki_Link_Popup.js          ← Draggable reading-mode note reader for [[wiki-links]]
│   │   │   ├── Text_Block_Markdown.js      ← Real-time inline markdown renderer
│   │   │   ├── Text_Keyboard.js            ← Keyboard shortcuts (multiline tab/indent, bullets)
│   │   │   ├── Text_Parser.js              ← Fast markdown AST tokenizer and segmenter
│   │   │   └── Text_Widgets.js             ← Inline widgets (checkboxes, tags, pills)
│   │   ├── Tikz_Block.js                   ← TikZ block: code editor, templates, saved-SVG preview
│   │   ├── Tikz_Render_Panel.js            ← Saved-SVG diagram area: white paper card, compile-on-change, keep-last-good + warnings
│   │   ├── Tikz_Templates.js               ← Predefined academic diagram templates
│   │   └── Tikz_Templates_Modal.js         ← TikZ template selector dialog
│   │
│   ├── 02_Sidebar/                         ← Document outline & TOC navigation sidebar
│   │   ├── 01_Sidebar_Logo.js              ← Sidebar brand logo and quick home link
│   │   ├── 02_Sidebar_TOC.js               ← Dynamic Table of Contents tree with smooth jump
│   │   └── 03_Sidebar_Toggle.js            ← Collapse/expand toggle button for sidebar
│   │
│   └── 03_Floating_ToolBar/                ← Editor formatting & settings floating toolbar
│       ├── 01_Study_View_Toggle.js         ← Switch to presentation/study reading mode
│       ├── 02_Note_Fonts.js                ← Document typography selector (Sans/Serif/Mono)
│       ├── 03_Font_Size.js                 ← Base text size increment/decrement control
│       ├── 04_Macros_Modal.js              ← Global-only LaTeX equation macros & TikZ preamble modal
│       ├── 05_Citation_Style.js            ← Citation format switcher (Numeric/Author-Year)
│       ├── 06_Equation_Numbering.js        ← Equation numbering style selector (1 / a / i)
│       ├── 07_Figure_Numbering.js          ← Figure numbering style + caption visibility (1/A/a/I/i)
│       └── 08_Callout_Numbering.js         ← Callout numbering: None / Shared / Per type / Per section × 1/A/a/I/i
│
├── C_Graph_View/                           ← Interactive 2D knowledge graph
│   ├── Graph_Data.js                       ← Graph model builder: group→note membership + shared-tag links (tags invisible)
│   ├── Graph_Physics.js                    ← Alpha-cooled force simulation: repulsion, springs, collision separation
│   └── Graph_View.js                       ← Canvas renderer: theme-aware orbs/labels, drag, pan/zoom, hover, fit-to-view
│
├── D_Data_File/                            ← Data-file mode: notes in ONE external JSON file (Chrome/Edge/Brave, File System Access API)
│   ├── 01_Data_Payload.js                  ← The shared data format (same JSON as #NotesData): build / serialize / parse
│   ├── 02_Handle_Store.js                  ← IndexedDB: remembered file + backup-folder handles, rolling backups (last 5)
│   ├── 03_Data_File_Mode.js                ← Status machine; open / new / reconnect / save-in-place (+ backup) / disconnect
│   └── 04_Data_File_UI.js                  ← Header chip + menu, one-click reconnect dialog, toasts, Save button + Ctrl+S entry point
│
├── E_Note_Ops/                             ← Copy / move / merge of notes and blocks
│   ├── 01_Block_Clone.js                   ← Deep copies with fresh/kept ids, column-member remap, tag/label clash renames (-2)
│   ├── 02_Wiki_Link_Rewrite.js             ← Retargets [[Note^block]] / [[Note]] links when blocks or notes move
│   ├── 03_Note_Operations.js               ← Duplicate note, move to folder, merge into note (undoable)
│   ├── 04_Note_Picker.js                   ← Note picker (search, position, delete-source) and folder picker modals
│   ├── 05_Note_Menu.js                     ← "⋯" menu on note cards: Duplicate · Move to folder… · Merge into note…
│   ├── 06_Block_Selection.js               ← Shift/Ctrl/Cmd+click block selection, left-edge checkboxes, editor context
│   ├── 07_Block_Clipboard.js               ← Internal block clipboard (memory + localStorage) + plain markdown/LaTeX text
│   ├── 08_Block_Operations.js              ← Copy · Cut · Duplicate · Delete · Move to note… · Paste (undoable)
│   ├── 09_Block_Selection_Bar.js           ← Floating selection bar + Ctrl+C/X/V, Delete, Esc wiring
│   └── 10_Rendered_Copy.js                 ← Copying selected rendered text gives its source ($\Omega$, **bold**, - bullets), across blocks too
│
├── F_Share/                                ← Share / export as standalone HTML
│   ├── 01_Share_Payload.js                 ← One-note payload: note + global macros + used TikZ fonts + cited bibliography
│   ├── 02_Shared_View.js                   ← Read-only route guard + hidden editing controls for shared files
│   └── 03_Share_Export.js                  ← "Share note as HTML" and "Export everything as one HTML" downloads
│
├── G_Automation/                           ← window.TeXidianAPI for scripts/assistants (e.g. the texidian-notes Claude skill)
│   ├── 01_Image_Inbox.js                   ← "Image folder": one connected folder (IndexedDB handle) images are added from by name
│   ├── 02_Image_Insert.js                  ← Note lookup, block insertion (save + re-render), image block from File/data URL
│   ├── 03_TeXidian_API.js                  ← window.TeXidianAPI: notes, blocks, columns, images from folder/clipboard
│   └── TeXidian_API.md                     ← API reference for skill authors (calls, options, setup)
│
├── H_Google_Drive/                         ← The data file in Google Drive (open, Save → back to Drive), via http://localhost
│   ├── 01_Drive_Config.js                  ← Client ID, picker API key + project number, "is this page http(s)?", the "Host locally" command
│   ├── 02_Drive_Auth.js                    ← Google sign-in (GIS, scope drive.file), token kept for the tab
│   ├── 03_Drive_Files.js                   ← Drive REST calls: list, info, read, overwrite, create
│   ├── 04_Drive_Handle.js                  ← A Drive JSON dressed as a file handle + data-file source (remember/recall)
│   ├── 05_Drive_UI.js                      ← Storage-menu items + dialogs: host locally, set up, open, save to Drive
│   ├── 06_Drive_Picker.js                  ← Google's Drive picker: browse all folders to open a notes file / choose a folder
│   └── Google_Drive_Setup.md               ← User guide: host locally, Google client ID, daily use
│
├── I_PDF_Export/                           ← One note → A4 PDF in an Overleaf look (browser "Save as PDF")
│   ├── 01_PDF_Font_Data.js                 ← GENERATED: 5 LaTeX text fonts + LM Mono, Latin-subset WOFF2, base64 (~830 KB)
│   ├── 02_PDF_Fonts.js                     ← The five looks (label, LaTeX line, math scale) + on-demand @font-face
│   ├── 03_PDF_Print_Layout.js              ← Print copy of the note (reading view), A4/LaTeX CSS, page breaks per block, print
│   ├── 04_PDF_Export_Dialog.js             ← Export dialog: font (with samples), 10/11/12 pt, margins (LaTeX/Narrow/Minimal/None), page breaks, title/date
│   ├── 05_Block_Breakable.js               ← "Breakable" per block (default on): toggle in the edit row + print value
│   └── Font_Licenses.md                    ← Font sources, licences, how 01_PDF_Font_Data.js was generated
│
├── J_Paper_PDFs/                           ← BibTeX entry ↔ its PDF (Drive link / local folder) · open order · .bib export
│   ├── 01_Paper_Name.js                    ← Naming scheme "(Shekhar_&_Pillai_et_al)_Title_Words.pdf" + tolerant matching
│   ├── 02_Paper_Folders.js                 ← Drive paper folders (vaultMeta.paperFolders) + the local PDF folder (per browser)
│   ├── 03_Local_PDF_Folder.js              ← Local folder PDF list (all sub-folders), find by name, read a PDF
│   ├── 04_Drive_PDF_Link.js                ← entry.pdf link via picker, upload, "PDF missing" check, Find PDFs on Drive
│   ├── 05_PDF_Open.js                      ← Open a reference: Drive PDF → local PDF → DOI → URL
│   ├── 06_Bib_Export.js                    ← Export .bib (library / cited in a note), verbatim entries, optional file = {Drive link}
│   ├── 07_Library_PDF_UI.js                ← Library bar + per-entry status chip / main button / ⋯ items, dialogs, cite-popup PDF buttons
│   └── 08_PDF_Viewer.js                    ← In-app PDF viewer: beside the note (docked, resizable) / floating window / new tab / download
│
├── K_References/                           ← Automatic References section at the end of each note
│   ├── 01_Reference_Format.js              ← Cited keys in order, IEEE-like / APA-like text, numbers (pure, no DOM)
│   ├── 02_Reference_Settings.js            ← Vault defaults (vaultMeta.referenceSettings) + per-note overrides / edits (note.references)
│   └── 03_References_Section.js            ← The section UI: list, PDF ▾, DOI/URL, Edit/Reset, ⚙ settings, "Go to reference"
│
├── L_Callouts/                             ← Callout types, look, numbering and the Callout styles page
│   ├── 01_Callout_Types.js                 ← 13 built-in types + custom ones; light/dark colours, symbol, numbered (vaultMeta.calloutStyles)
│   ├── 02_Callout_Numbering.js             ← Per-note counting / format (note.calloutNumbering) → "Theorem 2.1"
│   ├── 03_Callout_Render.js                ← The callout box HTML + CSS variables (theme switch without redraw)
│   └── 04_Callout_Styles_Page.js           ← "Callout styles" settings page (colours with live preview, symbols, custom types)
│
├── M_Three_View/                           ← "3D view" blocks with three.js (offline), Run / Snapshot, the "Learn three.js" note
│   ├── 00_Three_Defaults.js                ← A new block's starting code and size limits
│   ├── 01_Three_Lib_Source.js              ← GENERATED: three.js 0.160.0 + OrbitControls as text (~710 KB), run only when needed
│   ├── 02_Three_Loader.js                  ← Text → modules via Blob URLs + import(), once (works on file://, localhost, standalone)
│   ├── 03_Three_Live_View.js               ← One running view: scene/camera/controls/lights/ui for the code, limits, snapshot
│   ├── 04_Three_Block.js                   ← The block (view + edit mode): picture or live view, Width/Height/Border, code editor
│   └── 05_Three_Tutorial.js                ← The "Learn three.js" note (10 lessons) — added on first "Learn three.js" click
│
├── N_PDF_Reader/                           ← TeXidian's own PDF reader (PDF.js, offline) + links / highlights / snips into notes
│   ├── 01_PdfJs_Source.js                  ← GENERATED: PDF.js 4.10.38 library + worker as text (~1.8 MB), run only when a PDF opens
│   ├── 02_PdfJs_Loader.js                  ← Text → module (Blob URL import()) + classic background worker (file://-safe), once
│   ├── 03_Pdf_Cache.js                     ← Drive PDFs stored in this browser (IndexedDB, 500 MB, least-recently-used first out)
│   ├── 04_Pdf_Annotations.js               ← The link / highlight data (vaultMeta.pdfAnnotations), link text in 3 looks, settings
│   ├── 05_Pdf_Reader.js                    ← The reader: pages drawn only near the view, text layer, zoom, find, go to a linked spot
│   ├── 06_Pdf_Reader_Tools.js              ← Select → Copy link / colour; click a highlight; Snip → image block; ⋯ settings
│   └── 07_Pdf_Links.js                     ← \href{pdf:key#id}{…} and snipped images open the paper at the linked spot
│
└── Writing_Engine/                         ← Core text, math, TikZ, and formatting compilers
    ├── Asset_Store.js                      ← Image store: each image once by content hash, blocks hold asset:<hash>, files get only referenced images
    ├── Asset_Migrate.js                    ← Moves older files' inline data-URL images into the asset store (idempotent, on load)
    ├── BibTeX_Parser.js                    ← BibTeX (.bib) tokenizer, parser, and citation formatter
    ├── Block_Engine.js                     ← High-performance block differential updates
    ├── Block_History.js                    ← Undo/redo history stack per block and document
    ├── Structure_History.js                ← Undo for structural changes (note/block copy, move, merge, delete): snapshots + Ctrl+Z + Undo toast
    ├── Bullet_Engine.js                    ← Smart nested list and bullet indentation logic
    ├── Code_Highlighter.js                 ← Lightweight regex-based syntax highlighter
    ├── Highlight_Sync.js                   ← Bi-directional textarea overlay highlight synchronizer
    ├── Link_Parser.js                      ← Internal [[wiki-links]] and external link resolver
    ├── Math_Renderer.js                    ← KaTeX compiler with LaTeX macro expansion support
    ├── Numbering_Engine.js                 ← Heading prefixes, figures, label-gated 3-tier equation numbers (1.a.i), citation order
    ├── Table_Parser.js                     ← Markdown table string parser and serializer
    └── Tikz_Engine/                        ← Online TikZ engine (@drgrice1/tikzjax via jsdelivr) + saved-SVG support
        ├── Tikz_Source_Converter.js        ← Block code + global preamble → engine input; accepts a bare tikzpicture or a full Overleaf document
        ├── Tikz_Engine_Loader.js           ← Loads the CDN engine on demand; queued compile → SVG string or TeX error lines
        ├── Tikz_Font_Store.js              ← Saves the TeX web fonts used by SVGs into the file (NotesState.tikzFonts) for offline viewing
        └── Tikz_Renderer.js                ← Front-end: render key, renderTikzToSvg, mountTikzSvg, healTikzCode
```

---

**00_State.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Writing_Engine/Block_History.js` | `clearAllBlockHistory` | `ClearNotesLocalCache()` |
| `../00_Components/10_Recovery.js` | `OfferRecoverySnapshot`, `WriteRecoverySnapshot`, `ReadRecoverySnapshot`, `ClearRecoverySnapshot`, `PurgeLegacyRecoveryKeys` | `LoadNotesState()`, `persistNotesToStorageImmediate()`, `RestoreNotesFromSnapshot()`, `ClearNotesLocalCache()` |
| `./Writing_Engine/Asset_Store.js` | `InstallAssetSerializer`, `StateWithoutAssets`, `LoadAssets`, `TakeSessionAssetsIfChanged`, `MarkAssetsSaved` | `NotesState` init, `assignNotesPayload()`, `absorbStrayAssets()`, `ApplyNotesPayload()`, `persistNotesToStorageImmediate()`, `RestoreNotesFromSnapshot()`, `SaveNotesState()`, `ClearNotesLocalCache()` |
| `./Writing_Engine/Asset_Migrate.js` | `MigrateInlineImages` | `assignNotesPayload()`, `absorbStrayAssets()`, `RestoreNotesFromSnapshot()` |
| `./Writing_Engine/Block_Engine.js` | `normalizeHeadingLevel` | `sanitizeNote()`, `normalizeLiveBlocks()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `DEFAULT_GLOBAL_MACROS` | 7 - 49 | Default LaTeX macros dictionary containing predefined equation shortcuts (`\mb`, `\cancelto`, `\comment`, `\R`, `\C`, `\N`, `\Z`) and TikZ styles/libraries. |
| `NotesState` | 52 - 52 | Central in-memory reactive state object holding vault metadata, global macros, table templates, tikz templates, saved TikZ fonts (`tikzFonts`: family → woff2 data URI, shared by every saved diagram), bibliography entries, citation style, folders, tags, and notes; hydrated from `window.NotesState` when a prior shell already loaded one and re-synced to `window` on init. Images are NOT part of it (asset store); a non-enumerable `toJSON` (`InstallAssetSerializer`) makes every `JSON.stringify(NotesState)` add `assets` = the images still referenced. |
| `mergeOrderedLists(existing, derived)` | 72 - 76 | Merges a manually curated list (drag-reordered folders/tags — the ordering source of truth) with freshly derived values; existing entries keep their positions, only NEW values are appended. |
| `sanitizeNote(n, idx = 0)` | 79 - 134 | Validates note object schema, fills missing fallback properties (id, slug, title, folder, tags, blocks, macros, autoNumbering), normalizes heading `level` to `'h1'|'h2'|'h3'` (numbers from outside edits / older files), normalizes the Obsidian-style typed `properties` list (legacy `description` migrates in as a `Description` text property), passes through per-note numbering configs (`equationNumbering`, `figureNumbering`, `showFigureCaptions` — objects or legacy strings), prevents data corruption, and runs the orientation-container migration. |
| `migrateOrientationContainers(note)` | 140 - 173 | One-time legacy migration: hoists Multi-Column `cols[]` embedded children to top-level blocks (inserted right after the container; empty padding text blocks are dropped) and rewrites them as non-destructive `members`/`rows` references. |
| `LoadNotesState(forceReload = false)` | 262 - 325 | Reuses in-memory state when not stale to eliminate multi-MB JSON re-parsing on route changes (Object.assign-ing `window.NotesState` data in when it diverged), then reads and parses notes directly from the DOM script vault (#NotesData), purges legacy fixed-key caches, offers this file's path-scoped sessionStorage recovery snapshot (never auto-applied — Restore/Discard banner via `OfferRecoverySnapshot`), and calls `CaptureNotesBaseline(NotesState)` on first load. Also loads `tikzFonts` and runs `mergeNoteMacrosIntoGlobal()` before the baseline is captured. |
| `mergeNoteMacrosIntoGlobal(state)` | 330 - 348 | Macros are global-only: appends every line of older files' per-note macros (`note.macros.equation` / `.tikz`) that the global set does not already contain (under a `% --- merged from note: <title> ---` marker), then clears the note's copy. Idempotent across reloads. |
| `normalizeNotesPayload(parsed)` | 177 - 193 | The ONE data format for both storage modes (embedded `#NotesData` and the external data file): normalizes a parsed vault object (defaults for every field, `sanitizeNote` on every note, `assets` map passed through); `null` for non-objects. Used by `LoadNotesState` and `ApplyNotesPayload`. |
| `assignNotesPayload(payload)` | 196 - 215 | Writes a normalized payload into the live `NotesState` (derives folders/tags when missing), loads `payload.assets` into the asset store (as already-saved), migrates inline data-URL images to `asset:` refs (`MigrateInlineImages`), re-installs the asset serializer and runs `mergeNoteMacrosIntoGlobal`. |
| `absorbStrayAssets(state)` | 239 - 248 | A payload copied straight into `NotesState` (JSON Import, older code) may carry `assets` or inline images: moves them into the asset store. Called on every `LoadNotesState` reuse and before every persist; also runs `normalizeLiveBlocks`. |
| `normalizeLiveBlocks(state)` | 251 - 259 | Cheap idempotent pass for blocks edited from outside (`TeXidianAPI`, skills, older files): legacy `cols` containers → `members`/`rows` (`migrateOrientationContainers`), numeric heading levels → `'hN'`. Also run synchronously by `SaveNotesState`, so the next render already sees the fixed shape. |
| `ApplyNotesPayload(parsed)` | 222 - 233 | Replaces the whole vault with a payload read from the data file: assign, mirror into the DOM `#NotesData`, clear block undo history and re-capture the baseline (unsaved count → 0). Returns `false` for a non-vault object. |
| `baselineLibraryMap` / `libraryFingerprints(state)` / `countLibraryChanges()` | 371 - 398 | Library-level unsaved changes: one per BibTeX entry added/changed/removed (incl. PDF links), plus citation style and `vaultMeta.paperFolders`; also one per link / highlight into a PDF (`vaultMeta.pdfAnnotations`, key `pdfann:<id>`) and `vaultMeta.pdfLinkSettings` (`N_PDF_Reader/`). Before, library edits did not count as unsaved at all. |
| `noteSettingsFingerprint(note)` *(also `note.calloutNumbering`; `libraryFingerprints` also tracks `vaultMeta.calloutStyles`)* | 401 - 403 | `note.references` as JSON: per-note References settings / edits count as one change of that note (`settingsFp` in the note baseline). `libraryFingerprints` also tracks `vaultMeta.referenceSettings`. |
| `getBlockFingerprint(block)` | 405 - 415 | Stable JSON fingerprint of a block for baseline diffing; strips transient `_isEditing`/`_temp` fields and falls back to a string key when the block is not JSON-serializable. |
| `CaptureNotesBaseline(state = NotesState)` | 417 - 458 | Captures initial/committed baseline snapshot of all note blocks (fingerprints via `getBlockFingerprint`) and metadata (title, folder, tags, description, order) for idempotent change diffing; mirrors the maps into `window.__NOTES_BASELINE_*`, resets unsaved status and badge count to 0. |
| `CalculateNotesBlockChanges()` | 460 - 538 | Computes exact count of modified, added, deleted blocks across all notes, plus metadata changes (including deleted notes), comparing current state against the captured baseline snapshot. | Adds `countLibraryChanges()` to the metadata changes.
| `GetNotesUnsavedChangesCount()` | 540 - 543 | Returns the exact number of unsaved block/metadata changes across all notes. |
| `HasUnsavedNotesChanges()` | 545 - 549 | Returns boolean whether any uncommitted block or metadata changes exist. |
| `SetNotesUnsavedChanges(dirty = true)` | 551 - 575 | Computes block diff and syncs unsaved state and count with `window.MarkUnsavedChanges(isDirty, overallCount)` (aggregated across all tabs via `window.HasUnsavedChanges`/`window.GetUnsavedChangesCount` when present) and global window flags. |
| `persistNotesToStorageImmediate()` | 577 - 608 | Cancels any pending debounce, absorbs stray images into the asset store, serializes `NotesState` WITHOUT images into the live DOM `<script id="NotesData">` vault, then refreshes this file's path-scoped crash-recovery snapshots in sessionStorage: `NotesData` (note text only, small) and — only when an image was added — `NotesAssets` (images added this session). A refused write shows a one-time warning toast (`warnRecoveryFailed`) instead of failing silently; localStorage is deliberately never written. |
| `warnRecoveryFailed()` | 612 - 618 | Once per session: "Crash recovery is off for this session …" via `window.ShowStructureToast` (console fallback). |
| `RestoreNotesFromSnapshot(snapData)` | 624 - 646 | Applies a user-approved recovery snapshot (Restore banner): loads the `NotesAssets` snapshot into the asset store, sanitizes snapshot notes into `NotesState` (migrating inline images from older snapshots), persists to the DOM vault, re-renders via `initNotesApp()`. The baseline is deliberately NOT recaptured so restored edits keep counting as unsaved until the next SAVE. |
| `flushNotesSave()` | 649 - 651 | Immediately flushes any pending debounced state writes to DOM #NotesData. |
| `SaveNotesState(newState = null, { immediate = false } = {})` | 678 - 706 | A replacement state gets the asset serializer; outside edits are normalised (`normalizeLiveBlocks`). Re-derives active folder/tag lists through `mergeOrderedLists` (append-only, so drag order and intentionally-empty folders survive saves), updates unsaved change diff count, and persists the active working buffer to the DOM vault with debouncing (~280ms) or immediately. |
| `ClearNotesLocalCache()` | 709 - 728 | Clears pending debounce, the legacy localStorage recovery cache, and this file's recovery snapshots (`NotesData` + `NotesAssets`) after save/export, marks session images as saved (`MarkAssetsSaved`), re-captures the baseline to reset change tracking to 0, and clears all per-block undo/redo history via `clearAllBlockHistory()`. |

Module-level side effects: exports `window.SaveNotesState` / `flushNotesSave` / `ClearNotesLocalCache` / `CaptureNotesBaseline` / `CalculateNotesBlockChanges` / `GetNotesUnsavedChangesCount` / `HasUnsavedNotesChanges` / `SetNotesUnsavedChanges` for flat-bundle/standalone use, installs a one-shot `beforeunload` guard that prompts when `hasUnsavedNotesChanges` (or any tab's unsaved flag) is set, and runs `NotesState = LoadNotesState()` on import.

**01_Header.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_Components/01_Local_HUB_Logo.js` | `GetLogoHTML`, `InitLogoLogic` | `GetHeaderHTML()`, `InitHeader()` |
| `../00_Components/02_Theme_Toggle.js` | `GetThemeToggleHTML`, `InitThemeToggleLogic` | `GetHeaderHTML()`, `InitHeader()` |
| `../00_Components/04_Import_Export.js` | `GetImportButtonHTML`, `GetExportButtonHTML`, `InitImportExport` | `GetHeaderHTML()`, `InitHeader()` |
| `../00_Components/05_Save_Button.js` | `GetSaveButtonHTML`, `InitSaveButtonLogic` | `GetHeaderHTML()`, `InitHeader()` |
| `./D_Data_File/04_Data_File_UI.js` | `GetDataFileSlotHTML` | `GetHeaderHTML()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetCenterTitleHTML()` | 9 - 96 | RESERVED (not rendered): center title component (journal SVG icon + "texidian"). The header center is intentionally empty; deck navigation lives on the floating toolbar's Back button. |
| `InitCenterTitleLogic()` | 99 - 111 | RESERVED (unused): legacy click-binding for the center title (floating-dock cleanup + `#Notes` route). |
| `GetHeaderHTML()` | 114 - 229 | Returns complete sticky app header HTML markup, responsive styles, and slots for the logo (HyperLeaf `notes` variant — "Hyper" in text color/black, "Leaf" in green) and right-side utility buttons; header center intentionally empty. The right-side controls include the data-file slot (`#notes-data-file-slot`, filled by `MountDataFileUI`) just before the Save button. |
| `InitHeader()` | 232 - 260 | Initializes click handlers and logic for all header controls (Logo, Import/Export, Save App, Theme Toggle) and dynamically syncs the header height to the `--notes-header-height` CSS variable. |

**02_Utils.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None — Pure leaf utility; reaches `formatRichTextWithMath` via `window.formatRichTextWithMath`)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `escapeHtml(str)` | 10 - 17 | Sanitizes raw strings by escaping HTML special characters (&, <, >, ", ') to prevent XSS vulnerabilities and markup layout breaks. |
| `toggleTaskInRawText(rawText, targetIndex, isChecked)` | 20 - 31 | Toggles the completion state of a markdown task checkbox ([ ] or [x]) at a specific zero-based index within raw text. |
| `formatNoteDescription(rawText, { fallbackText = '' } = {})` | 34 - 43 | Formats raw markdown and LaTeX math note descriptions with optional fallback placeholder text for live preview rendering (delegates to the global `formatRichTextWithMath`). |
| `getNoteProperties(note)` | 48 - 51 | Returns the sanitized typed property list (`note.properties`) for a note. |
| `formatNotePropertyValue(p)` | 54 - 64 | Renders one property value per type — checkbox tick with rich text, list pills, or rich text with inline $math$ and \href/\url links. |
| `formatNoteProperties(note)` | 67 - 99 | Renders the full Obsidian-style properties block (key: value rows, checkbox rows left) injected into note cards; self-injects its stylesheet once. |
| `getNoteRawDescription(note, { forPreview = false } = {})` | 102 - 149 | Extracts raw string representation of a note's description; falls back to flashcard text, then text/math/callout blocks (non-heading blocks, then block[0]); supports lightweight preview extraction (~300 chars) for card decks to prevent full-document KaTeX compilation. |
| `getAvailableFolders(state)` | 152 - 165 | Extracts and deduplicates all available folder/group names across active notes and state, ensuring "General" is always present. |

**03_Library.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./00_State.js` | `NotesState`, `SaveNotesState` | `GetLibraryEntries()`, `GetCitationStyle()`, `SetCitationStyle()`, `SaveLibraryEntry()`, `DeleteLibraryEntry()`, `ImportBibtexToLibrary()` |
| `./02_Utils.js` | `escapeHtml` | `OpenLibraryModal()` |
| `./04_Icons.js` | `Icon` | header, menus, empty state |
| `./Writing_Engine/BibTeX_Parser.js` | `parseBibtex`, `formatCitationLabel`, `getAuthorSurnames`, `libraryEntryFromParsed` | `ImportBibtexToLibrary()`, `OpenLibraryModal()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetLibraryEntries()` | 29 - 31 | Returns the reactive array of bibliography entries from `NotesState.bibliography`. |
| `GetCitationStyle()` | 33 - 35 | Returns active citation label style (`numeric`, `authoryear`, `authortitle`) with fallback to `'numeric'`. |
| `SetCitationStyle(style)` | 37 - 42 | Sets active citation style, persists changes to state and storage, and returns sanitized style string. |
| `FindLibraryEntryByKey(key)` | 44 - 48 | Finds and returns a bibliography entry matching a given citation key (case-insensitive). |
| `SaveLibraryEntry(entry)` | 54 - 77 | Inserts or updates a bibliography record, rejecting citation keys already used by another entry, and persists to vault. |
| `UpsertLibraryEntry(entry)` | 83 - 85 | Alias of `SaveLibraryEntry()` for call sites that prefer upsert semantics. |
| `DeleteLibraryEntry(idOrKey)` | 91 - 105 | Removes a bibliography entry matched by id OR citation key (case-insensitive) and persists changes. |
| `ImportBibtexToLibrary(rawBibtex)` | 113 - 126 | Parses one or more BibTeX entries from raw text and upserts them into the bibliography vault; returns `{ added, skipped, entries, errors }`. |
| `BIB_ACCENTS` / `BIB_LETTERS` / `bibDisplayText(text)` | 166 - 179 | BibTeX text for display: accents to Unicode (`Beno{\^\i}t` → Benoît, `M{\"u}ller` → Müller, `\ss` → ß, `\&` → &), `---` → —, `--` → –, braces and `~` removed. Used by the Library, the cite popup and the PDF viewer title. |
| `closeLibraryMenu()` / `OpenLibraryMenu(anchor, items)` | 181 - 209 | Small pop-up menu (z 300) next to a button: `[{ label, icon, danger, run } \| 'sep']`; closes on outside click. Used by the ⋯ button and the PDF extension's "Add PDF". |
| `RegisterLibraryExtension(ext)` / `extHtml(fn, …args)` | 212 - 215 | Extensions add to the modal without being imported by it: `{ barHTML(ctx), entryStatusHTML(entry), entryPrimaryHTML(entry), entryMenuItems(entry, ctx), wire(ctx), onOpen(ctx) }` with `ctx = { backdrop, listEl, refresh(), commit() }` (used by `J_Paper_PDFs/07_Library_PDF_UI.js`). |
| `OpenLibraryModal({ onUpdate = null } = {})` | 235 - 528 | Opens an Overleaf-style vault dialog (with `TYPE_BADGE` type chips and `_pendingEntries` import buffering) to search, preview, add via BibTeX, edit raw fields, delete citations, and switch active citation style with live callbacks. | Has an extension bar (`#library-ext-bar`) under the title, extension badges/buttons on each entry, and calls the extensions' `wire` after each render and `onOpen` once. **Look (Dec 2026):** each entry is a card — key, type, PDF status chip, then one main button + ⋯ (extension items, then Copy cite `$\cite{key}$`, Edit BibTeX, Delete in red with a confirm); the title uses the full width; authors · year · journal wrap to two lines (`bibDisplayText`). Header inputs use `var(--card)` (the old `var(--background, #0d0f16)` was undefined in light mode → dark-on-dark Style menu); styles `#library-modal-styles`.

## Tab_Notes
**Tab_Notes/Tab_Save_Handler.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(Deliberately SELF-CONTAINED — no imports from 00_Components; not part of the all-in-one bundler lists)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `TAB_OUTPUT_NAME` | 11 - 11 | Output filename constant (`TeXidian.html`) for the tab standalone bundle (built into `Standalone/TeXidian.html`). |
| `syncTabStatesToDOM(doc)` | 15 - 103 | Local copy of the shared vault-sync logic: flushes pending notes saves, walks every `<script type="application/json" id>` in the CLONED document, resolves each vault's live window state (candidate-key mapping incl. `Bookmarks→BookmarkState`, `NotesData→NotesState`, `LandingPageData→AppState`), falls back to `*_Local_Cache` localStorage slices for non-Notes vaults, stamps `vaultMeta.lastSaved` / `_lastSaved`, and writes the JSON back into both the clone and the live document. The `#NotesData` vault is stamped with the shared data format (`vaultMeta.format = 'tixidian-notes'`, `formatVersion`) so an embedded vault and an external data file are interchangeable. |
| `clearAllTabLocalCaches()` | 106 - 143 | Clears every `*_Local_Cache` localStorage key (plus ProffTrack/RD/Papers keys), resets `window.__NOTES_UNSAVED__`/`__HAS_UNSAVED_CHANGES__`/`__NOTES_UNSAVED_COUNT__`, calls `window.ClearNotesLocalCache()`, and resets the unsaved badge via `MarkUnsavedChanges(false, 0)`. |
| `bundleTabFile(filePath)` | 147 - 171 | Fetches one modular JS file (resolved against the project root via `import.meta.url`), strips `import`/`export` statements, and returns a commented flat code chunk; missing files are skipped with a warning. |
| `bundleTabGroup(files)` | 173 - 177 | Sequentially concatenates `bundleTabFile` output for a file list. |
| `sharedComponentFiles` / `tabHandlerFiles` / `tabModuleFiles` | 179 - 335 | The tab bundler's three registration arrays: 8 shared `00_Components` files, the 3 `Tab_Notes` handler adapters, and the full ordered ordered Notes module graph (dependency-ordered: state → utils → engines → block infra → block renderers → text submodules → editor chrome → card view → graph → header → Notes.js). New Notes modules MUST be added here. `Writing_Engine/Asset_Store.js` and `Asset_Migrate.js` come BEFORE `00_State.js` (it uses them at load); `G_Automation/` and `H_Google_Drive/` come after `D_Data_File/03_Data_File_Mode.js` and before `04_Data_File_UI.js`; `I_PDF_Export/` and `J_Paper_PDFs/` come before `01_Header.js`; `M_Three_View/00_Three_Defaults.js` comes before `Block_Engine.js`, the other `M_Three_View/` files right after `Tikz_Block.js`; `N_PDF_Reader/01`–`06` come right before `J_Paper_PDFs/08_PDF_Viewer.js` and `N_PDF_Reader/07` right after it. |
| `SaveNotesStandalone(options = {})` | 345 - 495 | Bundles the Notes page into a self-contained, standalone single-file HTML document: clones the document, syncs vaults via `syncTabStatesToDOM`, and (when not already standalone) flattens shared components + handlers + tab modules into one inline module that defines `LoadThisPage()` (boots `initNotesApp` + all three tab overrides) and a `handlePageRoute()` hash router, replacing the `#localhub-router` boot script. Inside an already-standalone file it just re-emits itself with fresh vault data. Cleans injected dev/live-reload and TikZ engine tags, empties runtime containers, downloads via blob, clears local caches, and flashes the Save button green for 2s. Before download it strips dev scripts and runtime TikZ elements (`#tikzjax-js`, `#tikzjax-css`, `#tikz-engine-host`, `#tikz-saved-fonts` — saved fonts already live in `#NotesData`). Options: `appOnly` (#NotesData becomes an empty vault marked `vaultMeta.appOnly` + `dataFileName` — the notes live in the data file), `payload` (embed this vault instead of the live one — share/export), `fileName`, `markSaved` (only a full embedded save clears the unsaved state). A full save drops a stale `appOnly` marker. Transient UI (`.df-overlay`, `.df-toast`, `.df-menu`) is stripped from the clone. |
| `InitTabSaveOverride()` | 499 - 553 | Swaps the shared Save-button binding (which would build the all-in-one app) for the per-tab `SaveNotesStandalone` by cloning the button, and provides a standalone implementation of `window.MarkUnsavedChanges(dirty, count)` driving the `.save-badge` unsaved-changes pill (restoring any count present on mount). The Save click goes to `window.HandleNotesSave` (data-file mode decides: overwrite the data file, ask to reconnect, or fall back to `SaveNotesStandalone`); it also exposes `window.SaveNotesStandalone` and calls `window.MountDataFileUI()` after every header mount. |

**Tab_Notes/Tab_Logo_Handler.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `InitTabLogoOverride()` | 10 - 39 | In isolated tab mode, replaces the shared logo click listener (via clone) with a two-level router: inside a note editor (`?id=`) → back to the Notes deck (`#Notes`, cleaning up any floating text dock); on the deck overview → navigate to the master hub (`window.__LOCALHUB_HUB_URL__`) when available, else clear the hash. |

**Tab_Notes/Tab_Import_Export_Handler.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../00_Components/04_Import_Export.js` | `TriggerExport`, `TriggerImport` | `TriggerTabExport()`, `TriggerTabImport()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `TriggerTabExport()` | 8 - 10 | Delegates to canonical `TriggerExport()`, exporting active notes library as `Notes_DATA.json`. |
| `TriggerTabImport(onSuccess = null)` | 13 - 15 | Delegates to canonical `TriggerImport()`, safely isolating imported notes data without polluting other tab caches. |
| `InitTabImportExportOverride()` | 18 - 39 | Re-binds header Import/Export button listeners to ensure single-tab notes handlers execute on `Notes.html`. |

**Notes.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./00_State.js` | `NotesState`, `SaveNotesState` (unused), `LoadNotesState` | `initNotesApp()` |
| `./01_Header.js` | `GetHeaderHTML`, `InitHeader` | `initNotesApp()` |
| `./A_Notes_Card_View/A_Notes_Card_View.js` | `GetNoteModalHTML`, `RenderNotesCardView` | `initNotesApp()` |
| `./B_Editor_View/04_LaTeX_Editor.js` | `RenderLaTeXEditor` | `initNotesApp()` |
| `./C_Graph_View/Graph_View.js` | `renderGraphView` | `initNotesApp()` |
| `../00_Components/03_Scrollbar.js` | `InitScrollbar` | `initNotesApp()` |
| `./F_Share/02_Shared_View.js` | *(side-effect import)* | Read-only route guard for shared-note HTML files (must load before the first route renders). |
| `./E_Note_Ops/10_Rendered_Copy.js` | *(side-effect import)* | Document `copy` handler: selected rendered note text is copied as markdown/LaTeX source (reading mode and inactive blocks). |
| `./G_Automation/03_TeXidian_API.js` | *(side-effect import)* | Installs `window.TeXidianAPI` (automation API). |
| `./I_PDF_Export/04_PDF_Export_Dialog.js` | *(side-effect import)* | Installs `window.OpenPdfExportDialog` (toolbar PDF button). |
| `./J_Paper_PDFs/07_Library_PDF_UI.js` | *(side-effect import)* | Registers the PDF features in the BibTeX library and the cite popup. |
| `./N_PDF_Reader/07_Pdf_Links.js` | *(side-effect import)* | Installs `window.TeXidianOpenPdfLink` / `window.TeXidianDecoratePdfImage`: `pdf:` links in text and snipped images open the paper at the linked spot. |
| `./B_Editor_View/01_Blocks/Text_Block/Wiki_Link_Popup.js` | *(side-effect import)* | Registers `window.openWikiNotePopup` / `window.wikiLinkTabUrl` and the delegated `a.notes-wikilink` click handler before any note renders. |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `initNotesApp()` | 30 - 434 | Master initialization function and route dispatcher for 03_Notes: injects universal 4px opposite-theme scrollbars, heading scroll-margin/scroll-padding offsets, parses hash parameters (`?id=`, `view=graph`, `view=study`), mounts header and modals, renders responsive drawer with clamp/webkit scrollbars, removes leftover floating text docks when outside an individual note, and renders Editor (`RenderLaTeXEditor` in edit or study mode), Graph, or Card Deck view. `window.initNotesApp` is a router-going wrapper (dispatches `hashchange`): outside callers — JSON Import, recovery Restore, the study toggle, `TeXidianAPI`, the texidian-notes skill — re-render through the page router, so the page's Save binding and storage chip are set up again (calling the bare renderer dropped both). Routers call the module function directly. |

**04_Icons.js** *(pure; bundled right after `02_Utils.js` — some modules call `Icon()` at load)*

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ICON_PATHS` | 11 - 72 | SVG bodies (24×24, stroke = currentColor, after the Lucide set): interface icons (book, folder, search, file, cloud, laptop, link, download/upload, x, check, alert-triangle, more, external, copy, pencil, settings, panel-right, window …) and callout symbols (sigma, layers, branch, target, book-open, flask, message, pin, square-check, lightbulb, alert-octagon, info …). |
| `CALLOUT_ICON_NAMES` | 75 - 77 | Icons offered as callout symbols. |
| `HasIcon(name)` | 79 - 81 | Known icon name? |
| `Icon(name, { size, cls, title, stroke })` | 84 - 84 | Inline `<svg class="tix-icon">` markup; unknown names → `help`. |

**UI stacking order (z-index)** — page UI (deck search bar 60, header 70, cite card 70, note toolbar 90–95, `[[ ]]` reader 96) < **modals 200** (Library, Macros, table/TikZ save-template, Orientation, sidebar logo, note picker, storage dialogs, PDF export) < menus (`.df-menu`, `.nm-menu` 150; Library `⋯` menu 300) < **dialogs over a modal 300** (Paper folders, Upload, Find PDFs) < **toasts 400** < Google's picker. The Library used to be 50 — under the deck's search bar.

## Writing_Engine
**Asset_Store.js** *(pure; bundled before `00_State.js`)*

Images are stored ONCE by content hash in memory, outside `NotesState`. Image blocks (`url`/`content`), image-grid cells (`grid.cells[].src`) and 3D view snapshots (`three` blocks' `snapshot`) hold `asset:<hash>`. Files carry `assets: { hash: dataUrl }` next to `notes` (same key in `#NotesData`, the data file, exports and shared notes) with only the images the notes still reference — unused images are dropped on save, while the in-memory copy stays so undo keeps working.

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None — pure module)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ASSET_REF_PREFIX` | 15 - 15 | `'asset:'`. |
| `IsAssetRef(value)` / `AssetRefHash(ref)` | 22 - 28 | Ref test / hash part of a ref. |
| `cyrb53(str, seed)` | 31 - 41 | Fast synchronous 53-bit string hash. |
| `HashAssetData(dataUrl)` | 43 - 45 | Two-seed cyrb53 → 26 hex chars (the asset key). |
| `PutAsset(value, { fromFile })` | 51 - 59 | Stores a data URL once, returns its `asset:<hash>`; any other value passes through. `fromFile` = already saved (migration), so recovery skips it. |
| `LoadAssets(map, { fromFile })` | 65 - 76 | Adds a `{ hash: dataUrl }` map (file, recovery snapshot, block clipboard). |
| `GetAssetData(value)` | 79 - 82 | Data URL of a ref (`''` when unknown); non-refs unchanged. |
| `dataUrlToBlob(dataUrl)` | 84 - 96 | base64 / URL-encoded data URL → `Blob`. |
| `ResolveAssetUrl(value)` | 99 - 113 | `<img src>` for a ref: one cached object URL per image (data-URL fallback); non-refs unchanged. |
| `ForEachBlockImageField(block, fn)` | 116 - 139 | Visits an image block's `url`, `content` and grid-cell `src`, and a 3D view block's `snapshot`; `fn` may return a replacement. |
| `CollectBlockAssets(blocks)` | 142 - 151 | `{ hash: dataUrl }` of the images those blocks reference (share, clipboard). |
| `CollectReferencedAssets(state)` | 154 - 158 | Same over every note (what a save writes). |
| `InstallAssetSerializer(state)` | 161 - 169 | Non-enumerable `toJSON` → `{ ...state, assets: CollectReferencedAssets(state) }`; so Save, data file, Export and the hub's Save button all write images without knowing about the store. |
| `StateWithoutAssets(state)` | 172 - 176 | Shallow copy without `toJSON`/`assets` for hot paths (live `#NotesData`, recovery snapshot). |
| `TakeSessionAssetsIfChanged()` | 179 - 185 | Images added this session, or `null` when none were added since the last call (recovery snapshot `NotesAssets`). |
| `MarkAssetsSaved()` | 188 - 191 | After a save: nothing is session-only any more. |
| `GetAssetStats()` | 193 - 197 | `{ count, bytes, sessionNew }` (for a future storage meter, Issue 6). |

**Asset_Migrate.js** *(bundled before `00_State.js`)*

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Asset_Store.js` | `PutAsset`, `ForEachBlockImageField` | `MigrateInlineImages()`, `MigrateBlockImages()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `MigrateInlineImages(state, { fromFile })` | 12 - 22 | Replaces inline `data:` images in every note's image blocks / grid cells by `asset:` refs (identical images collapse into one). Idempotent; runs before the baseline, so it is not an unsaved change. |
| `MigrateBlockImages(blocks)` | 25 - 28 | Same for a loose block list (block clipboard from an older build). |

**BibTeX_Parser.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `getAuthorSurnames(entry)` | 114 - 134 | Extracts an array of lowercase author/editor surnames for citation label generation and search indexing. |
| `formatCitationLabel(entry, style = 'numeric', num = null)` | 164 - 185 | Computes the formatted citation badge text (e.g. `1`, `einstein_1935`, `(einstein)_can_quantum`) for `'numeric'`, `'authoryear'`, or `'authortitle'` styles. |
| `parseBibtex(raw)` | 196 - 196 | Robust brace-depth parser scanning `@type{key, field = {value}, ...}` blocks, supporting `{...}`, `"..."`, numbers, `#` concatenation, and skipping `@comment`/`@string`/`@preamble`. |
| `BIB_URL_RE` / `bibOwnRawText(entry)` | 234 - 247 | An http(s) address; this entry's own part of `entry.raw` (one paste can hold many entries — the fallbacks below must never read a neighbour's DOI or link). |
| `BibEntryDoi(entry)` | 250 - 258 | The bare DOI (`10.…`): `entry.doi` with any `https://doi.org/` / `doi:` prefix removed, else `doi = {…}` from the entry's own BibTeX text. |
| `BibEntryLink(entry)` | 265 - 277 | The web link (a book's page / free PDF): first http(s) address in `url`, `link` or `howpublished` (`\url{…}`), else from the entry's own BibTeX text (entries added before `link = {…}` was read). `''` when none. Used by the Library ⋯ menu, References, the cite popup and the PDF viewer's "Open in new tab". |
| `libraryEntryFromParsed(parsed, rawText, index = 0)` | 280 - 298 | `url` = `BibEntryLink` of `url` / `link` / `howpublished`; `doi` = `BibEntryDoi`. Shapes one parsed entry into the normalized Library vault record schema; single source of truth for `bibEntryFromRaw()`, the Library modal "Add" flow, and `ImportBibtexToLibrary()`. |
| `bibEntryFromRaw(raw)` | 304 - 308 | Parses raw BibTeX string and shapes the first entry into a normalized vault record via `libraryEntryFromParsed()`. |

**Block_Engine.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../M_Three_View/00_Three_Defaults.js` | `THREE_DEFAULT_CODE`, `THREE_DEFAULT_HEIGHT` | `BLOCK_DEFINITIONS` (the `three` entry) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GLOBAL_FONT_FAMILIES` | 9 - 18 | Constant dictionary defining 5 supported font families (Serif, Sans-Serif, Georgia, Garamond, Monospace) and their CSS font stacks, plus backward-compatibility aliases. |
| `GLOBAL_FONT_SIZES` | 20 - 30 | Constant dictionary defining 4 supported font size presets (Tiny, Small, Medium, Large) with corresponding rem values and line-height ratios, plus legacy aliases. |
| `normalizeHeadingLevel(level)` | 37 - 40 | Heading blocks have three levels stored as `'h1'|'h2'|'h3'`: accepts numbers (`2`) and digit strings (`'2'`, `'H2'`); 4–6 → `'h3'`, anything else → `'h1'`. |
| `BLOCK_DEFINITIONS` | 42 - 185 | Registry array of available block types (heading, text, equation, tikz, three (3D view), image, table, code, callout block, columns) with icons and default constructors. Columns use the reference model: `createDefault` gives `{ type: 'columns', layout, members: [], rows: [] }` and `createMembers` the two starter text blocks (never the legacy `cols`). |
| `BLOCK_DEF_MAP` | 187 - 187 | Fast lookup Map mapping block type string keys to their corresponding block schema definitions. |
| `createNewBlock(type, options = {})` | 192 - 199 | Instantiates a new note block object with a unique timestamped ID, block type, and default payload schema. |
| `createBlockWithMembers(type, options = {})` | 206 - 216 | `[block, ...members]`: a block plus the member blocks its definition starts with (`createMembers`; only Columns has any); the container gets `members` = their ids and one row with all of them. Insert them together, in order. |
| `insertBlocksAt(blocks = [], newBlocks = [], targetIndex = -1)` | 222 - 227 | Inserts several blocks (container + members) at an index (or appends), keeping their order; returns the first index. |
| `insertBlockAt(blocks = [], newBlock, targetIndex = -1)` | 234 - 242 | Inserts a block object into a blocks array at a specified index or appends it to the end if index is out of bounds. |
| `isOrientationContainer(block)` | 248 - 253 | Returns true for Callout ('block'/'theorem') and Multi-Column ('columns'/'multicolumn'/'multi-column') blocks — the orientation container types that reference members by ID. |
| `normalizeOrientationRows(block)` | 260 - 289 | Normalizes a container's `members`/`rows`: every member id appears in exactly one row, rows only reference live members, unplaced members append as a trailing row, and derives proportional `rowRatios` (e.g. 50/50) per row. Returns `{ members, rows, rowRatios }`. |

**Block_History.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `recordBlockSnapshot(blockId, text, cursorStart, cursorEnd, options)` | 46 - 86 | Records debounced (380ms typing) or immediate text snapshots into an isolated undo stack keyed by block ID (80-entry cap, clears redo, no-op when top text is unchanged). |
| `undoBlockHistory(blockId, currentText)` | 95 - 119 | Performs undo by stepping back to previous snapshot, pushing current state to redo stack. |
| `redoBlockHistory(blockId, currentText)` | 128 - 149 | Performs redo by popping from redo stack and pushing back to undo stack. |
| `isEditableSurface(el)` | 153 - 155 | Guard used by the history attachment: only textareas/contenteditable/editing-host surfaces participate. |
| `getCaretTextOffset(rootEl)` | 160 - 173 | Counts the pre-order text-content offset of the current selection caret inside a contenteditable surface; exported for clipboard handlers so cut/paste snapshots use the same caret space as typing. |
| `setCaretAtTextOffset(rootEl, offset)` | 176 - 206 | Inverse mapping: walks a contenteditable surface in pre-order and places the selection at a raw text offset (used to restore carets after undo/redo). |
| `getLiveCaret(el)` | 208 - 216 | Returns the current `{ start, end }` caret offsets of a textarea or contenteditable surface. |
| `attachBlockHistory(element, config)` | 229 - 311 | Binds input listeners and intercepts Ctrl+Z and Ctrl+Y/Ctrl+Shift+Z on an editor/textarea/contenteditable element, restoring text and caret (via `setCaretAtTextOffset`) after each undo/redo. |
| `clearAllBlockHistory()` | 317 - 320 | Clears all in-memory per-block history stacks upon standalone HTML file save and download. |
| `getBlockHistory(blockId)` | 327 - 329 | Retrieves the raw history stack object for a given block ID. |

**Structure_History.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | `RecordStructureUndo()`, `UndoStructureChange()`, `rerenderAfterStructureChange()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `RecordStructureUndo(label)` | 31 - 38 | Call BEFORE a structural change: snapshots `notes`, `folders`, `tags` (last 20 kept). |
| `CanUndoStructure()` | 40 - 42 | True when a snapshot is available. |
| `rerenderAfterStructureChange()` | 45 - 56 | Re-runs the current route; leaves a note route whose note no longer exists. |
| `UndoStructureChange()` | 59 - 71 | Restores the last snapshot, persists immediately, re-renders and toasts "Undone: …". |
| `ShowStructureToast(message, { undo, kind, ms })` | 74 - 91 | Bottom toast (`info` / `warn`) with an Undo button while a snapshot exists. |
| `RefreshAfterStructureChange()` | 97 - 99 | Exported re-render for operation modules. |
| `isEditableTarget(el)` | 101 - 106 | Inputs, textareas and contenteditable keep their own (per-block) undo. |

Module side effects: injects `#structure-history-styles`; sets `window.ShowStructureToast` (used by `00_State.js` warnings without an import cycle); one global Ctrl/Cmd+Z listener that undoes the last structural change when the focus is NOT in an editable field.

**Bullet_Engine.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Math_Renderer.js` | `renderKatex` | `renderBulletMarker()`, `openCustomBulletDialog()` |
| `../02_Utils.js` | `escapeHtml` | `renderBulletMarker()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `BULLET_PRESETS` | 12 - 20 | Array of built-in bullet presets including disc, dash, arrow, star, diamond, numbered list, and task checkbox. |
| `getCustomBullets()` | 28 - 42 | Retrieves list of user-defined custom LaTeX bullets from localStorage, initializing default mathematical seeds if empty. |
| `saveCustomBullets(bullets)` | 47 - 53 | Persists array of unique custom LaTeX bullets into localStorage. |
| `addCustomBullet(latexCode)` | 58 - 67 | Adds a new custom LaTeX bullet string to global storage and persists the updated array. |
| `removeCustomBullet(latexCode)` | 72 - 75 | Deletes a custom LaTeX bullet string from global storage and persists changes. |
| `renderBulletMarker(bulletStyle = 'disc')` | 80 - 105 | Renders HTML marker for preset symbols or compiles custom LaTeX bullet formula using KaTeX into a styled inline span. |
| `openCustomBulletDialog(onSaved)` | 110 - 209 | Displays an interactive modal dialog allowing users to enter, live-preview, and save custom LaTeX bullet markers. |

**Code_Highlighter.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | `highlightCode()`, `createHighlightedCodeBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `syncHighlightTheme()` | 14 - 74 | Dynamically switches between Atom One Dark and Atom One Light Highlight.js stylesheets and injects theme-adaptive code block styles. |
| `ensureHighlightJsLoaded(callback)` | 84 - 105 | Dynamically injects and loads the Highlight.js library script from CDN if not already loaded in the window environment. |
| `highlightCode(code, language = 'javascript')` | 107 - 120 | Highlights source code string using Highlight.js for the specified language with fallback to HTML escaping. |
| `createHighlightedCodeBlock(code, language = 'javascript', title = '')` | 122 - 183 | Creates an Obsidian-grade code block DOM container featuring dynamic theme colors (very light grey in light mode, lighter dark shade in dark mode), no header bar, and an unobtrusive darker disguised copy button on the top-right. |

**Highlight_Sync.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `LATEX_SYMBOL_MAP` | 19 - 45 | Comprehensive dictionary mapping Unicode mathematical symbols (Greek, calculus, operators, relations, set theory) to LaTeX macro equivalents. |
| `REVERSE_SYMBOL_MAP` | 47 - 49 | Reverse lookup dictionary mapping LaTeX macros to their corresponding Unicode math glyphs. |
| `getBalancedBraces(str, openIdx)` | 54 - 67 | Parses balanced curly braces { ... } starting at openIdx, tracking brace depth to extract nested arguments. |
| `findAllFractions(rawVal)` | 72 - 88 | Finds all fraction commands (`\frac`, `\dfrac`, `\cfrac`) and extracts their numerator and denominator character ranges. |
| `findAllSqrts(rawVal)` | 93 - 95 | Finds all square root commands (`\sqrt{...}` or `\sqrt[n]{...}`) and extracts character positions and arguments. |
| `findAllStyledMacros(rawVal)` | 110 - 112 | Finds all styled or accented LaTeX macro units (`\mathbf`, `\vec`, `\hat`, `\mathbb`, `\dot`, `\textcolor`) and their targets. |
| `getLeafNodes(container)` | 123 - 126 | Queries and returns all text leaf elements in document order within a rendered KaTeX or HTML preview container. |
| `getLeafOccurrence(previewEl, targetLeaf)` | 131 - 146 | Computes the occurrence index of a double-clicked leaf node relative to all other leaves containing identical text. |
| `findNthOccurrenceInTextarea(rawVal, targetText, occIndex)` | 151 - 194 | Locates the exact start and end string offsets for the nth occurrence of a target token in the editor textarea. |
| `attachHighlightSync(previewEl, textareaEl)` | 199 - 411 | Attaches bidirectional occurrence-aware double-click synchronization between rendered math/text previews and raw LaTeX in textareas. |

**Link_Parser.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | `parseWikiLinks()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `parseWikiLinks(text = '', allNotes = [])` | 8 - 29 | Parses `[[Note Title]]` / `[[Note^blockRef]]` wiki-link syntax into `a.notes-wikilink` anchors (`href="#Notes?id=…&goto=…"`, `data-note-id`, `data-block-ref`) — plain click opens the reader popup via the delegated handler in `Wiki_Link_Popup.js`, Ctrl/middle click opens a new browser tab — or unresolved indicator spans. |
| `extractOutgoingLinks(note)` | 32 - 34 | Scans all blocks within a note to extract a deduplicated array of outgoing [[wiki-link]] target note titles. |
| `buildGraphData(allNotes = [])` | 47 - 78 | Legacy [[wiki-link]]-based graph data builder; currently has no consumer (the graph view now builds its model via `C_Graph_View/Graph_Data.js → BuildGraphModel` using folders + shared tags). |

**Math_Renderer.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | `renderKatex()`, `parseInlineMarkdownAndLatex()`, `resolveCitationLabels()` |
| `../../00_Components/06_Color_Selector.js` | `resolveThemeColors` | `parseLatexMacrosIntoObject()`, `ensureKatexLoaded()`, `renderKatex()`, `formatRichTextWithMath()`, `parseInlineMarkdownAndLatex()` |
| `../00_State.js` | `NotesState` | `getActiveKatexMacros()`, `resolveCitationLabels()` |
| `../03_Library.js` | `GetCitationStyle`, `FindLibraryEntryByKey` | `resolveCitationLabels()` |
| `./BibTeX_Parser.js` | `formatCitationLabel` | `resolveCitationLabels()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `KATEX_MACROS` | 15 - 22 | Built-in dictionary of common mathematical KaTeX macro definitions (`\dddot`, `\ddddot`, `\bm`, `\argmax`, `\argmin`, `\cancelto`). |
| `setActiveNoteContext(note)` / `getActiveNoteContext()` | 28 - 34 | Sets/returns the active note context object used for note-specific local macro resolution and figure citation mapping. |
| `setActiveFigureTagMap(map)` / `getActiveFigureTagMap()` | 36 - 42 | Sets/returns the active figure tag-to-number citation Map for `\fig{tag}` link resolution. |
| `setActiveCitationMap(map)` / `getActiveCitationMap()` | 48 - 54 | Sets/returns the active citation numbering map (key → first-appearance number, computed by `computeCitationNumbers()`) consumed by `resolveCitationLabels()`. |
| `WrapBareCitations(text)` | 753 - 772 | Bare `\cite{keys}` outside `$…$` / `$$…$$` → `$\cite{keys}$` (escaped `\$` and text inside math untouched). Run first by `formatRichTextWithMath`, so old content without `$` shows badges. |
| `resolveCitationLabels(keysRaw)` | 62 - 76 | Resolves comma-separated citation keys against the library vault + active numbering map and formats badge labels per `NotesState.citationStyle`; consumed by the in-math `\cite` preprocessing in `renderKatex`. |
| `latexTextEscape(s)` | 79 - 83 | LaTeX-escapes plain-text citation labels (`\`, `{`, `}`, `$`, `%`, `_`, `&`, `#`) so they are safe inside `\text{...}`. |
| `ensureCiteMathStyles()` | 87 - 99 | Injects (id-guarded) the `.note-cite-math` / `.note-cite-missing` badge styles used by in-math `\cite` badges. |
| `setActiveEquationTagMap(map)` / `getActiveEquationTagMap()` | 203 - 209 | Sets/returns the active equation tag map (normalized tag → `{ label, blockId, subIndex }`) computed by `computeEquationNumbers()`. Both `\eq{}` render paths (view + live widget) read it. |
| `parseLatexMacrosIntoObject(macroString, targetMacros = {})` | 267 - 701 | Parses `\newcommand`, `\renewcommand`, `\def`, and `\gdef` statements from a macro string into a target KaTeX macro dictionary. |
| `getActiveKatexMacros(_note = null)` | 309 - 315 | Merges built-in KaTeX macros with the global equation macros (macros are global-only; the parameter is kept for call-site compatibility). |
| `ensureKatexLoaded()` | 317 - 349 | Asynchronously injects KaTeX CSS and JS from CDN and re-renders elements with pending math placeholders once loaded. |
| `layoutCanceltoElement(el)` | 354 - 430 | Dynamically measures expression dimensions and renders continuous extended SVG arrow vector with adaptive target value positioning and compact line-height scaling. |
| `getCanceltoElements(root)` | 432 - 446 | Collects all `.lh-cancelto` wrappers (excluding base/val children) under a root element for observer wiring. |
| `initCanceltoLayoutObserver()` | 448 - 485 | Observes the DOM with MutationObserver and ResizeObserver to automatically layout and update `\cancelto` elements. |
| `ensureCanceltoStyles()` | 487 - 598 | Injects CSS rules for `.lh-cancelto`, `.lh-cancelto-base`, `.lh-cancelto-svg`, `.lh-cancelto-val`, optical `.katex` font size normalization (inline 1.0em / display 1.05em, `[data-eq-member]` row margins 0.3em), LaTeX math hyperlink styles (`\url{}`/`\href{}`), and in-math figure/equation citation badge styles; boots observers. |
| `postProcessKatexHtml(html)` | 600 - 617 | Post-processes compiled KaTeX HTML: every external `<a href="http(s)…">` gains `target="_blank"`, `rel="noopener noreferrer"`, and the `note-katex-link` class (themeable dotted-underline styling). |
| `bumpKatexMacroVersion()` | 625 - 628 | Increments the macro version and clears the KaTeX cache so renders made with stale macros are never reused; called by the editor when citation style or equation numbering format changes. |
| `clearKatexCache()` | 630 - 632 | Clears the in-memory KaTeX compilation cache (`katexCache`). |
| `renderKatex(tex, isDisplayMode = false, noteContext = null)` | 634 - 692 | Synchronously compiles a LaTeX formula to HTML/MathML using KaTeX, utilizing a bounded LRU cache (`katexCache`, 800 entries; cache key = theme + note context + display mode + macro version + tex). Preprocessing converts in-math `\fig{tag}` / `\eqref{name}` / `\eq{name}` / `\ref{name}` / `\cite{keys}` into real badges via trusted `\href` + `\htmlData` + `\htmlClass` (`\eqref`/`\eq` render parenthesized, `\ref` bare; `\htmlData{eq-badge=…}` anchors member-level jumps; `\cite` badges carry space-separated `data-cite-keys` since KaTeX `\htmlData` values cannot contain commas) and normalizes `\url{}` targets to `https://`. `\label{}` is always stripped before KaTeX; in DISPLAY math the first label resolves a far-right number badge wrapper (`data-eq-block-id` + `data-eq-badge`) — this is what numbers `$$...$$` equations written inside text blocks. The KaTeX `trust` callback whitelists `\htmlClass`/`\htmlData` plus `\href`/`\url` restricted to `https?://` or `#`-anchors (blocking `javascript:` URLs from imported notes). |
| `parseAndRenderMathInText(rawText = '')` | 737 - 739 | Convenience wrapper calling formatRichTextWithMath to parse and render inline math within text. |
| `formatRichTextWithMath(rawText = '', options = {})` | 778 - 1001 | Full-featured text compiler handling display math ($$...$$), inline math ($...$), task checkboxes ([ ], [x]), bullet lists, and markdown formatting. |
| `parseInlineMarkdownAndLatex(str)` | 1003 - 1009 | Parses inline formatting tokens (bold, italic, strikethrough, code) and LaTeX text styling (`\textcolor`, `\underline`, `\textbf`, `\textit`, `\cancel`). `\fig` / `\eq` / `\eqref` / `\ref` / `\cite` / `\href` / `\url` are deliberately NOT converted here — they only function inside $...$ math (renderKatex preprocessing); bare occurrences stay literal text. |

Module-level document handlers (registered once, guarded by window flags): capturing-phase click handler for KaTeX external hyperlinks (lines 100 - 114), capturing-phase click handler for figure citations `[Fig. X]` / `#fig-` anchors with scroll-to-target + highlight pulse (lines 117 - 195), and capturing-phase click handler for equation reference badges / `.eq-number-badge` with member-row jump via `data-eq-badge` (lines 211 - 259).

**Numbering_Engine.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `toRoman(num, upper)` | 10 - 26 | Converts a positive integer into Roman numeral representation (uppercase I, II, III or lowercase i, ii, iii). |
| `toAlpha(num, upper)` | 28 - 38 | Converts an integer into alphabetic representation (uppercase A, B, C or lowercase a, b, c). |
| `formatSingleNumber(num, style)` | 40 - 47 | Formats an integer using the chosen numbering style (numeric, roman-upper, roman-lower, alpha-upper, alpha-lower). |
| `computeHeadingPrefixes(blocks, autoNumberingConfig)` | 65 - 136 | Calculates hierarchical section numbering prefixes (e.g. 1., 1.1., 1.1.1.) across all heading blocks based on configuration. |
| `computeFigureNumbers(blocks, style = 'numeric', showCaptions = true)` | 149 - 231 | Calculates sequential figure numbers across Image, TikZ and 3D view blocks (recursing into columns), returning a block-to-figure metadata map (numeric `figNumber`, styled `label`, caption `prefix`, `tag`, `showCaptions`) and a tag citation lookup map of formatted labels consumed by `\fig{tag}` chips (first-wins). Each entry carries `usedTags` — tags held by OTHER figure blocks — consumed by the Tag input validation in Image/TikZ/3D view blocks. Style per-note `note.figureNumbering` (numeric/alphabetic/alphabetic_small/roman/roman_small), caption visibility per-note `note.showFigureCaptions`. |
| `normalizeEquationNumbering(style)` | 266 - 277 | Normalizes `note.equationNumbering` into `{ level1, level2, level3 }` (legacy plain strings become level1; defaults numeric / alphabetic_small / roman_small). |
| `computeEquationNumbers(blocks, style)` | 279 - 297 | Overleaf-style, pure-`\label` equation numbering (no `\tag`/`%sub` support). An equation is numbered ONLY when it carries `\label{name}`; unlabeled equations consume no counter. Scans `equation` blocks AND text blocks' display math (each labeled `$$...$$` segment becomes a numbered equation with synthetic anchor `${blockId}__m${i}`). 3-tier hierarchy: group N → labeled part/row N.x → labeled row-in-part N.x.y, per-tier styles via `{ level1, level2, level3 }` (numeric/alphabetic/alphabetic_small/roman/roman_small — e.g. `1.1.1` or `1.a.i`). Conventions: blank lines split parts, a `\label{}` alone on its line = BLOCK/GROUP label (referenceable, badge-less), inline labels name their part — or the row when a part carries 2+ inline labels. Returns `{ eqMap, tagMap }`; tagMap (label → `{ label, blockId }`) feeds `\ref{}`/`\eqref{}`/`\eq{}` badges. |
| `computeCitationNumbers(blocks)` *(kept for compatibility; the editor now uses `K_References` `ComputeNoteCitationMap`)* | 507 - 524 | Traverses note text blocks in document order to assign sequential first-appearance numbers to `\cite{...}` keys for numeric citation formatting. |


Column containers hold no blocks of their own: docked members are top-level blocks in `note.blocks`, so figure, equation and citation numbering reach them in the normal pass (the old `block.cols` loops were removed).
**Table_Parser.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Math_Renderer.js` | `formatRichTextWithMath` | `parseLatexTabular()`, `parseMarkdownTable()` |
| `../02_Utils.js` | `escapeHtml` | (Unused) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `resolveLatexColor(col)` | 17 - 58 | Resolves LaTeX color specifications (hex, named, or tint e.g. purple!15) into standard CSS color strings. |
| `parseColSpec(rawSpec)` | 65 - 133 | Parses LaTeX tabular column alignment and vertical border specifications (e.g. {\|l\|c\|r\|}, *{3}{\|c}, \|p{120px}\|). |
| `splitTabularRows(tabularBody)` | 140 - 190 | Splits tabular rows by double backslash (`\\`) while respecting enclosed braces and inline math delimiters. |
| `splitRowCells(rowStr)` | 197 - 240 | Splits table row cells by ampersand (&) while respecting nested braces and inline math expressions. |
| `parseLatexTabular(input)` | 247 - 258 | Compiles standard LaTeX `\begin{tabular}` and `\begin{table}` environments into responsive, styled HTML tables with cell formatting and math. |
| `parseMarkdownTable(markdown)` | 558 - 597 | Fallback parser converting GitHub-flavored Markdown tables into responsive HTML tables with formatted math cells. |

**Tikz_Engine/Tikz_Source_Converter.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../00_Components/06_Color_Selector.js` | `resolveThemeColors` | `convertTikzSource()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `TIKZ_AVAILABLE_PACKAGES` / `TIKZ_IGNORED_PACKAGES` | 18 - 28 | Packages shipped by the online engine (amsmath/amssymb family, array, etoolbox, expl3, hf-tikz, ifthen, pgfcalendar, pgfplots, tikz-3dplot, tikz-cd, xparse) and packages silently ignored because the engine core already loads them or they are meaningless for one SVG (tikz, xcolor, standalone, graphicx, inputenc…). |
| `stripTexComments(src)` | 31 - 33 | Removes `%` comments (keeps `\%`). |
| `extractTikzPreambleCommands(text, acc)` | 36 - 37 | Pulls `\documentclass`, `\usepackage[opts]{a,b}` and `\usetikzlibrary{…}` out of a text into the accumulator (available packages → `packages`, others → `unavailable`). |
| `convertHexColorsToTikzNames(text, colorDefs)` | 59 - 66 | Rewrites raw `#RRGGBB` / `#RGB` colours (illegal in TikZ keys) to `col_rrggbb` names with matching `\definecolor`s. |
| `convertTikzSource(blockCode, globalPreamble)` | 73 - 122 | Builds the engine input `{ body, packages, libraries, preamble, unavailable }`: global preamble first, then — for a full Overleaf document — the block's own preamble and the `document` body; otherwise the whole block is the body (bare drawing commands are wrapped in a `tikzpicture`). Dual `#Light|#Dark` colours resolve to the light value and `themeColor`/`themeText`/`themeBg` are fixed to the light palette, because saved SVGs sit on white paper in both themes. |

**Tikz_Engine/Tikz_Engine_Loader.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `TIKZ_ENGINE_ID` / `TIKZ_ENGINE_CDN` | 12 - 13 | Engine identity (part of every render key) and its jsdelivr folder (`@drgrice1/tikzjax@1.0.0-beta24/dist/`). |
| `loadTikzEngine()` | 23 - 52 | Injects `fonts.css` + `tikzjax.js` from the CDN once (singleton promise); rejects with an "offline or CDN unreachable" error and resets so a later call retries. |
| `getTikzEngineHost()` | 55 - 63 | Hidden off-screen `#tikz-engine-host` in `<body>` where compile scripts are placed (the engine only scans the body). |
| `summarizeTexErrors(logLines)` | 66 - 79 | Extracts `! …` TeX error lines plus their `l.<n>` context from the captured TeX log. |
| `compileTikzOnce(source)` | 81 - 150 | One compile: builds a `<script type="text/tikz">` with `data-tex-packages` / `data-tikz-libraries` / `data-add-to-preamble`, `data-show-console`, `data-disable-cache` (the engine's IndexedDB write is awaited before its finished event and can stall), captures `console.log` for TeX messages, and resolves with the final SVG (no `<animate>`, unlike the spinner) or rejects with the TeX errors when the engine shows its broken `<img>`. The script is put in its slot BEFORE the slot is attached, and a newly created host is attached one tick earlier: the engine's MutationObserver queues every added node that contains a tikz script, so two such nodes in one batch queue it twice and the SVG never reaches the page. |
| `compileTikzWithEngine(source)` | 157 - 165 | Loads the engine if needed and runs `compileTikzOnce` through a FIFO queue (one compile at a time, so captured log lines belong to one diagram). |

**Tikz_Engine/Tikz_Font_Store.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../00_State.js` | `NotesState` | `applyStoredTikzFonts()`, `storeTikzFontsForSvg()` |
| `./Tikz_Engine_Loader.js` | `TIKZ_ENGINE_CDN` | `storeTikzFontsForSvg()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `getTikzSvgFontFamilies(svg)` | 14 - 20 | Font families (`cmr10`, `cmmi7`, …) referenced by an SVG string. |
| `tikzArrayBufferToBase64(buf)` | 22 - 30 | Chunked ArrayBuffer → base64. |
| `applyStoredTikzFonts()` | 33 - 46 | Writes `@font-face` rules (data URIs) for every font in `NotesState.tikzFonts` into `<style id="tikz-saved-fonts">` (stripped by the save handlers — the fonts already live in `#NotesData`). |
| `storeTikzFontsForSvg(svg)` | 53 - 68 | Downloads from the CDN and stores any font the SVG uses that the file lacks (~10 KB each, once per file); failures are non-fatal. |

**Tikz_Engine/Tikz_Renderer.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../00_State.js` | `NotesState` | `getGlobalTikzPreamble()` |
| `./Tikz_Source_Converter.js` | `convertTikzSource` | `prepareTikzSource()` |
| `./Tikz_Engine_Loader.js` | `compileTikzWithEngine`, `TIKZ_ENGINE_ID` | `renderTikzToSvg()`, `getTikzRenderKey()` |
| `./Tikz_Font_Store.js` | `storeTikzFontsForSvg`, `applyStoredTikzFonts` | `renderTikzToSvg()`, module load |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `setActiveTikzNoteContext(_note)` | 24 - 24 | No-op kept for `04_LaTeX_Editor.js` (macros are global-only). |
| `getGlobalTikzPreamble()` | 27 - 31 | The vault-wide TikZ preamble (`NotesState.globalMacros.tikz`). |
| `tikzHashString(str)` | 34 - 41 | FNV-1a 32-bit hex hash. |
| `getTikzRenderKey(code)` | 44 - 46 | Hash of engine id + global TikZ preamble + trimmed code; stored as `block.svgKey` — a mismatch means the saved SVG is outdated. |
| `healTikzCode(code)` | 52 - 52 | Auto-heals missing backslashes for common TikZ commands while strictly respecting path syntax. |
| `prepareTikzSource(code)` | 69 - 71 | `convertTikzSource(code, getGlobalTikzPreamble())` (also used for the unavailable-package warning). |
| `renderTikzToSvg(code)` | 77 - 83 | Converts, compiles through the engine queue, stores the needed fonts; resolves `{ svg, key, unavailable }` or rejects with the TeX error text. |
| `mountTikzSvg(target, svg)` | 86 - 103 | Inserts a saved SVG scaled to the container width with its natural aspect ratio (max width = natural size). |

Module-level side effect: `applyStoredTikzFonts()` on load, so saved diagrams have their fonts before any engine is loaded.

## D_Data_File
Two storage modes, one data format. **Data-file mode** (Chromium with the File System Access API): the HTML is the app and the notes live in one JSON file that Save overwrites in place. **Embedded mode** (fallback — Firefox, Safari, Brave without its flag, or when the user declines the data file): today's behaviour, notes inside the HTML and Save downloads the whole file. The embedded `#NotesData` JSON and the data file are the same object, so either can be turned into the other.

**01_Data_Payload.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `flushNotesSave` | `BuildNotesPayload()`, `IsAppOnlyHtml()`, `HasEmbeddedNotes()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `NOTES_DATA_FORMAT` | 13 - 13 | `'tixidian-notes'` (written to `vaultMeta.format`, with `formatVersion`). |
| `BuildNotesPayload()` | 17 - 32 | Flushes pending edits and returns a deep copy of the live vault, stamped with format, version and `lastSaved` (drops the `appOnly` marker). Also drops `exportedAt` (a data file is never an export). |
| `SerializeNotesPayload(payload)` | 35 - 37 | JSON text written to the data file (1-space indent). |
| `ParseNotesDataText(text)` | 43 - 54 | Parses data-file text → `{ ok, payload }` or `{ ok: false, error }` (invalid JSON / no `notes` list). |
| `IsAppOnlyHtml()` | 57 - 59 | True when this HTML was saved as app-only (`vaultMeta.appOnly`). |
| `HasEmbeddedNotes()` | 62 - 64 | True when the HTML carries notes of its own. |

**02_Handle_Store.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None — IndexedDB only)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `openDataFileDb()` | 20 - 33 | Opens/creates IndexedDB `tixidian-data-file` (stores `handles`, `backups`). |
| `dataFileTx(storeName, mode, fn)` | 35 - 45 | Runs `fn(store)` in a transaction; resolves on completion. |
| `getTestHandleMap()` | 54 - 58 | Test seam: `window.__TIX_HANDLE_STORE_MEMORY__` (a `Map`) replaces IndexedDB for handles, because automated browsers cannot create real picker handles. |
| `RememberHandle(key, handle)` | 61 - 65 | Stores the `'dataFile'` or `'backupFolder'` handle. |
| `RecallHandle(key)` | 67 - 75 | Returns the remembered handle or `null`. |
| `ForgetHandle(key)` | 77 - 81 | Removes a remembered handle. |
| `AddDataFileBackup(fileName, text)` | 84 - 91 | Stores a previous version of the data file; keeps the newest 5 per file name. |
| `ListDataFileBackups(fileName)` | 94 - 100 | Newest-first backup list (without text). |
| `GetDataFileBackupText(id)` | 102 - 105 | Text of one backup. |

**03_Data_File_Mode.js**

The data file can also be a Google Drive JSON: any object that behaves like a `FileSystemFileHandle` (`name`, `getFile`, `createWritable`, `queryPermission`, `requestPermission`) plus `remember()`, recalled at boot by a registered source. Save, the changed-elsewhere check, backups and reconnect are shared.

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `ApplyNotesPayload`, `HasUnsavedNotesChanges` | `loadDataFileFromHandle()`, `hasUnsavedNotes()` |
| `./01_Data_Payload.js` | `BuildNotesPayload`, `SerializeNotesPayload`, `ParseNotesDataText` | `CreateDataFile()`, `SaveToDataFile()`, `loadDataFileFromHandle()` |
| `./02_Handle_Store.js` | `RememberHandle`, `RecallHandle`, `ForgetHandle`, `AddDataFileBackup` | `InitDataFileMode()`, `loadDataFileFromHandle()`, `ChooseBackupFolder()`, `writeBackupOfCurrentFile()`, `DisconnectDataFile()` |
| `../Writing_Engine/Tikz_Engine/Tikz_Font_Store.js` | `applyStoredTikzFonts` | `rerenderAfterLoad()` |
| `../Writing_Engine/Math_Renderer.js` | `bumpKatexMacroVersion` | `rerenderAfterLoad()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `dataFileState` | 31 - 38 | `{ status, handle, name, lastModified, backupDir, lastError }`. Status: `'unsupported'` (no API → embedded only), `'embedded'` (notes in this HTML), `'needs-permission'` (remembered file, one click to reopen), `'connected'` (Save overwrites the file). |
| `RegisterDataFileSource(source)` / `forgetOtherSources(keep)` | 44 - 52 | Other storages (Google Drive, `H_Google_Drive/04_Drive_Handle.js`) register `{ recall, forget }`; only one data file is remembered at a time. |
| `IsDataFileSupported()` | 54 - 58 | `showOpenFilePicker` + `showSaveFilePicker` exist (Chrome/Edge; Brave only with `brave://flags/#file-system-access-api`). Works for pages opened via `file://`. |
| `GetDataFileState()` / `OnDataFileStateChange(fn)` | 60 - 67 | Snapshot of the state; subscribe to changes (UI re-renders the chip). |
| `rerenderAfterLoad()` | 80 - 85 | After loading a file: apply its saved TikZ fonts, bust the KaTeX macro cache, reset the badge and re-run the current route. |
| `ensureDataFilePermission(handle, { request })` | 87 - 93 | `queryPermission` → `'granted'`, else (when allowed) `requestPermission` (needs a user gesture). |
| `loadDataFileFromHandle(handle)` | 96 - 113 | Reads, validates (`ParseNotesDataText`), `ApplyNotesPayload`, records `lastModified`, remembers the handle, re-renders. | A handle with its own `remember()` (Drive) is remembered by itself; the local IndexedDB handle and other sources are forgotten.
| `InitDataFileMode()` | 120 - 158 | Once per Notes-page load: recall the handle → permission granted ⇒ load silently; otherwise `'needs-permission'`. An "Export everything" HTML (`vaultMeta.exportedAt`, with notes) stays `'embedded'`: it shows the snapshot and never swaps in the live file. | A registered source's remembered file (Drive) comes first and works even without the File System Access API.
| `ReconnectDataFile()` | 161 - 166 | One-click re-grant + load of the remembered file. |
| `AttachDataFileHandle(handle)` | 172 - 177 | Opens a handle handed in by another module (Google Drive file): permission → load → remember. |
| `OpenDataFile()` | 180 - 186 | Picker → (confirm if unsaved changes) → load. |
| `CreateDataFile({ withCurrentNotes, suggestedName })` | 192 - 206 | Save picker → writes the current notes (or an empty vault) → load it. |
| `ChooseBackupFolder()` | 209 - 214 | Optional folder (directory handle) where `<name>.backup.json` is written before every save. |
| `writeBackupOfCurrentFile(handle)` | 216 - 233 | Copies the file's current contents to the IndexedDB backups and, if set, the backup folder. |
| `SaveToDataFile()` | 236 - 260 | Permission → confirm when the file changed elsewhere since it was read (`lastModified`) → backup → `createWritable` write (Chrome swaps a temp file on close) → clear unsaved state. |
| `DisconnectDataFile()` | 263 - 267 | Forgets the file in this browser; Save downloads the HTML again. |
| `SaveNotesSmart()` | 274 - 283 | Save entry: `'data-file'` (written), `'cancelled'`, `'needs-reconnect'` (never writes the notes shown over a file it did not load), or `'embedded'` (caller downloads the HTML). |

Module side effect: registers `window.InitDataFileMode`, `window.SaveNotesSmart`, `window.GetDataFileState`.

**04_Data_File_UI.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../02_Utils.js` | `escapeHtml` | chip, menu, dialog markup |
| `./01_Data_Payload.js` | `HasEmbeddedNotes`, `IsAppOnlyHtml` | `buildDataFileMenuItems()`, `maybeOfferMoveToDataFile()`, `MountDataFileUI()` |
| `../F_Share/03_Share_Export.js` | `ExportEverythingAsHtml` | `RunExportEverything()` |
| `../G_Automation/01_Image_Inbox.js` | `GetImageInboxState`, `GetImageInboxMenuItems` | `openDataFileMenu()`, `buildDataFileMenuItems()` |
| `../H_Google_Drive/05_Drive_UI.js` | `GetDriveMenuItems` | `buildDataFileMenuItems()` |
| `./03_Data_File_Mode.js` | `GetDataFileState`, `OnDataFileStateChange`, `InitDataFileMode`, `ReconnectDataFile`, `OpenDataFile`, `CreateDataFile`, `ChooseBackupFolder`, `DisconnectDataFile`, `SaveNotesSmart` | menu actions, `HandleNotesSave()`, `MountDataFileUI()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `isDriveFile(state)` | 19 - 19 | The open data file is a Google Drive file (chip "☁ name", Drive wording, "Stop using this Google Drive file"). |
| `GetDataFileSlotHTML()` | 70 - 72 | `<span id="notes-data-file-slot">` placed in the header before Save. |
| `ShowDataFileToast(message, kind, ms)` | 74 - 81 | Bottom toast (`ok` / `error` / `info`). |
| `runDataFileAction(fn, okMessage)` | 89 - 99 | Runs a menu action with success/error toasts (closing a picker is silent). |
| `buildDataFileMenuItems(state, inboxState)` | 109 - 151 | Menu per status (+ Google Drive items of `GetDriveMenuItems`, then image-folder items of `GetImageInboxMenuItems`, each after a divider; items that need a local file picker are hidden when the browser has none) — unsupported (no File System Access API, e.g. Brave without the flag, Firefox, Safari): Save this HTML, Export everything, Copy the Brave setting address; connected: Save, Download app-only HTML, Open another, New empty, Export everything as one HTML, backup folder, Stop using; needs-permission: Reconnect, Open another, Stop using; embedded: Move my notes to a data file… (when the HTML carries notes), Open data file, New empty data file, Export everything as one HTML. |
| `copyBraveFlagAddress()` | 154 - 159 | Copies `brave://flags/#file-system-access-api` (pages cannot open `brave://` links) and toasts how to use it. |
| `dataFileMenuHead(state)` | 161 - 167 | One-sentence explanation of where the notes live (incl. the Brave flag hint when unsupported). |
| `openDataFileMenu(chip)` / `closeDataFileMenu()` | 101 - 193 | Dropdown under the chip (async: reads the image-folder state first); closes on outside click. |
| `renderDataFileChip(state)` | 195 - 207 | Chip: green dot + file name (connected), amber "Reconnect <name>", or grey "In this HTML". |
| `ShowDataFileReconnect()` | 210 - 243 | Modal: "Open <name>" (one click), "Open a different file…", "Keep notes in this HTML instead" (declines: `DisconnectDataFile()` → embedded mode, Save downloads the HTML; the file is not asked for again), "Not now"; shows errors inline. |
| `flashSaveButton(title)` | 245 - 258 | Green tick on the Save button after a data-file save. |
| `RunExportEverything()` | 261 - 268 | Menu action: `ExportEverythingAsHtml()` with a toast. |
| `DownloadAppOnlyHtml()` | 271 - 275 | Downloads `TeXidian.html` with NO notes inside (`SaveNotesStandalone({ appOnly: true, dataFileName, markSaved: false })`); the notes stay in the data file. |
| `showDataFileDialog({ title, html, actions })` | 277 - 298 | Generic modal with primary/secondary actions; an action returning `false` keeps it open; errors show inline. |
| `MoveNotesToDataFileFlow()` | 301 - 314 | Migration: writes all notes shown now (including unsaved edits) to a new data file via `CreateDataFile({ withCurrentNotes: true })`, connects to it, then offers "Download app-only HTML". |
| `showAppOnlyWelcome(state)` | 317 - 336 | App-only HTML opened with no remembered data file: "Open your notes" (Open data file… / New empty data file… / Start without a data file); in browsers without the API it explains where the notes are and to use an "Export everything" copy. |
| `maybeOfferMoveToDataFile(state)` | 340 - 352 | One-time, dismissible bar for HTMLs that still carry their notes (embedded mode, API available): "Move my notes to a data file" / "Not now" (remembered per HTML path in `localStorage`). |
| `HandleNotesSave()` | 356 - 375 | Single save entry for the Save button and Ctrl+S: `SaveNotesSmart()` → toast / reconnect dialog / `window.SaveNotesStandalone()` fallback. |
| `MountDataFileUI()` | 379 - 400 | Notes page only: renders the chip after each header mount; the first call subscribes to state, installs Ctrl+S, runs `InitDataFileMode()` and then shows the app-only welcome or the move offer. Skipped entirely in shared read-only files. |

Module side effects: injects `#data-file-ui-styles`; registers `window.HandleNotesSave`, `window.MountDataFileUI`. Also sets `window.ShowDataFileToast` (used by `H_Google_Drive/05_Drive_UI.js`).

## E_Note_Ops
Copy, move and merge of whole notes (C1) and of blocks (C2). Every operation records a structural undo snapshot first (`Writing_Engine/Structure_History.js`). Copies get fresh block ids; moves keep ids so `[[Note^blockId]]` links only need their note retargeted.

**01_Block_Clone.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None — pure helpers)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `NewBlockId()` / `NewNoteId()` | 19 - 25 | `b_<time>_<rand>` / `note_<time>_<rand>`. |
| `IsColumnsBlock(block)` | 28 - 31 | Orientation container that references members by id: multi-column blocks, and callouts (`block`/`theorem`) with members. Equation labels are read from `content`, `tex` (equation blocks), `code`, `caption`, `title`. |
| `ExpandWithColumnMembers(selected, allBlocks)` | 43 - 47 | Adds the member blocks of selected containers, in document order. |
| `CollectFigureTags(blocks)` | 50 - 54 | Lower-cased `block.tag` of image/TikZ blocks. |
| `CollectEquationLabels(blocks)` | 57 - 67 | Lower-cased `\label{…}` names found in block text. |
| `uniqueName(base, taken)` | 71 - 77 | `base-2`, `base-3`, … not yet taken. |
| `renameReferencesInBlock(block, renames)` | 82 - 101 | Rewrites `\label{}` `\fig{}` `\eq{}` `\eqref{}` `\ref{}` in every string of a block (skips SVG/data payloads). |
| `PrepareBlocksForTarget(blocks, targetBlocks, { freshIds })` | 109 - 154 | Deep copies (SVGs/images travel, no re-render), fresh or kept ids, container members remapped (non-included members dropped), clashing figure tags / equation labels renamed with `-2` and references inside the inserted blocks updated. Returns `{ blocks, idMap, renamed }`. |
| `DescribeRenames(renamed)` | 174 - 178 | One-line notice text for renames. |

**02_Wiki_Link_Rewrite.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `RewriteWikiLinks()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `NoteMatchesWikiRef(note, ref)` | 14 - 20 | Link target resolution: title (case-insensitive), id or slug. |
| `mapNoteStrings(obj, fn)` | 23 - 39 | Applies `fn` to every string containing `[[` (skips ids, SVGs, data URLs). |
| `RewriteWikiLinks(fromNote, toNote, { blockIds, wholeNote, idMap })` | 52 - 76 | Across the vault, BEFORE blocks leave `fromNote`: index links (`[[Note^3]]`) are first converted to block ids using the current order; links to moved blocks (or every link when `wholeNote`) are retargeted to `toNote` (new ids via `idMap`). |

**03_Note_Operations.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | all operations |
| `../Writing_Engine/Structure_History.js` | `RecordStructureUndo` | all operations |
| `./01_Block_Clone.js` | `PrepareBlocksForTarget`, `NewNoteId` | `DuplicateNote()`, `MergeNoteInto()` |
| `./02_Wiki_Link_Rewrite.js` | `RewriteWikiLinks` | `MergeNoteInto()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `FindNoteById(id)` | 16 - 18 | Note lookup. |
| `uniqueSlug(base)` | 20 - 27 | Slug not used by another note. |
| `ensureFolderListed(folder)` | 29 - 33 | Adds a new folder to `NotesState.folders`. |
| `DuplicateNote(noteId)` | 36 - 50 | Deep copy with new note + block ids, title "… (copy)", unique slug, placed right after the original. |
| `MoveNoteToFolder(noteId, folder)` | 52 - 61 | Changes the folder (new folders are listed). |
| `MergeNoteInto(sourceId, targetId, { deleteSource })` | 66 - 82 | Appends all source blocks to the target. Kept source ⇒ copies (fresh ids); deleted source ⇒ ids kept and every link to the source (whole note, blocks, index links) retargeted. Tag/label clashes renamed. Returns `{ target, renamed, moved }`. |

**04_Note_Picker.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `PickNote()`, `PickFolder()` |
| `../02_Utils.js` | `escapeHtml` | markup |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `openPickerShell(title)` | 43 - 55 | Modal skeleton (search, list, options, Cancel/OK). |
| `PickNote({ title, confirmLabel, excludeIds, showPosition, showDeleteSource })` | 57 - 111 | Searchable note list (title/folder); optional position (end/start) and "Delete the source note afterwards". Resolves `{ noteId, position, deleteSource }` or `null`. |
| `PickFolder({ title, current })` | 113 - 153 | Existing folders plus a "New folder" entry for the typed name; Enter confirms. Resolves the folder or `null`. |

**05_Note_Menu.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./03_Note_Operations.js` | `DuplicateNote`, `MoveNoteToFolder`, `MergeNoteInto` | `RunDuplicateNote()`, `RunMoveNoteToFolder()`, `RunMergeNote()` |
| `./01_Block_Clone.js` | `DescribeRenames` | `RunMergeNote()` |
| `./04_Note_Picker.js` | `PickNote`, `PickFolder` | `RunMoveNoteToFolder()`, `RunMergeNote()` |
| `../Writing_Engine/Structure_History.js` | `ShowStructureToast`, `RefreshAfterStructureChange` | all actions |
| `../F_Share/03_Share_Export.js` | `ShareNoteAsHtml` | `RunShareNote()` |
| `../I_PDF_Export/04_PDF_Export_Dialog.js` | `OpenPdfExportDialog` | `OpenNoteActionsMenu()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `closeNoteMenu()` / `onNoteMenuOutside(e)` | 28 - 34 | Closes the menu (also on outside click). |
| `RunDuplicateNote(note)` | 36 - 41 | Duplicate + toast with Undo. |
| `RunMoveNoteToFolder(note)` | 43 - 50 | Folder picker → move + toast. |
| `RunMergeNote(note)` | 52 - 60 | Note picker (with "delete source") → merge; toast lists clash renames (warning style). |
| `RunShareNote(note)` | 62 - 69 | "Share note as HTML" → downloads a read-only one-note HTML. |
| `OpenNoteActionsMenu(anchor, note)` | 72 - 96 | Opens the "⋯" menu next to the card button: Duplicate note · Move to folder… · Merge into note… · Share note as HTML. | Items: Duplicate · Move to folder… · Merge into note… · Share note as HTML · **Export as PDF…** (`OpenPdfExportDialog`).

**06_Block_Selection.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None — the editor registers its context)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `SetBlockEditorContext(ctx)` / `GetBlockEditorContext()` / `ClearBlockEditorContext(noteId)` | 34 - 50 | The editor registers `{ note, container, isEditMode, getActiveIndex, rerender }` on every render and clears it on teardown; switching notes resets the selection. |
| `OnBlockSelectionChange(fn)` | 52 - 55 | Subscribe to selection changes (the bar uses it). |
| `ClearBlockSelection()` | 71 - 74 | Empties the selection. |
| `IsBlockSelected(id)` / `GetSelectedBlockIds()` / `GetSelectedBlocks()` | 76 - 92 | Selection in document order. |
| `SetSelectedBlockIds(ids)` | 94 - 98 | Replaces the selection (pasted/duplicated blocks stay selected). |
| `toggleBlock(id)` / `selectRangeTo(id)` | 100 - 117 | Ctrl/Cmd toggle; Shift range from the anchor. |
| `RefreshBlockSelectionMarks(container)` | 120 - 142 | Highlights selected blocks and shows a checkbox on every block's left edge while a selection exists (called after each `renderBlocks`). |
| `onBlockContainerClickCapture(e)` | 146 - 167 | Capture-phase click: modifier click or checkbox → select (stops the click-to-edit); links, buttons, form fields, `[[wiki-links]]` and the block being edited keep their own behaviour; a plain click while selecting clears the selection. |
| `AttachBlockSelection(container)` | 170 - 176 | Installs the handlers once per container (also suppresses Shift+click text selection). |

**07_Block_Clipboard.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../Writing_Engine/Asset_Store.js` | `CollectBlockAssets`, `LoadAssets`, `IsAssetRef` | `SetBlockClipboard()`, `GetBlockClipboard()`, `BlocksToPlainText()` |
| `../Writing_Engine/Asset_Migrate.js` | `MigrateBlockImages` | `GetBlockClipboard()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `BlocksToPlainText(blocks)` | 17 - 43 | Markdown/LaTeX per block type (heading `#`, equation `$$`, code fences, TikZ source, 3D view code as a ```javascript fence, callout `>` quote, image placeholder; containers emit nothing). |
| `SetBlockClipboard(blocks, sourceNote)` | 49 - 64 | Stores `{ format: 'tixidian-blocks', at, sourceNoteId, sourceTitle, blocks, assets, text }` (`assets` = the blocks' images, so another tab or file can paste them) in memory and `localStorage` (other tabs); returns `{ text, storedAcrossTabs }` (false when too large for localStorage). |
| `GetBlockClipboard()` | 67 - 77 | Newest of memory / localStorage; loads its `assets` into the asset store (and migrates inline images from older builds). |
| `ClipboardTextMatchesBlocks(systemText, payload)` | 82 - 86 | A paste inserts blocks only while the system clipboard still holds their text (otherwise the user copied something else). |
| `WriteSystemClipboardText(text)` | 89 - 103 | `navigator.clipboard.writeText` with an `execCommand('copy')` fallback. |

**08_Block_Operations.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | operations |
| `../Writing_Engine/Structure_History.js` | `RecordStructureUndo`, `ShowStructureToast` | operations |
| `./01_Block_Clone.js` | `PrepareBlocksForTarget`, `ExpandWithColumnMembers`, `IsColumnsBlock`, `DescribeRenames` | operations |
| `./02_Wiki_Link_Rewrite.js` | `RewriteWikiLinks` | `MoveSelectedBlocksToNote()` |
| `./04_Note_Picker.js` | `PickNote` | `MoveSelectedBlocksToNote()` |
| `./06_Block_Selection.js` | `GetBlockEditorContext`, `GetSelectedBlocks`, `GetSelectedBlockIds`, `ClearBlockSelection`, `SetSelectedBlockIds` | operations |
| `./07_Block_Clipboard.js` | `SetBlockClipboard`, `GetBlockClipboard`, `WriteSystemClipboardText` | copy / cut / paste |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `selectedWithMembers(note)` | 26 - 28 | Selection plus the member blocks of selected containers. |
| `removeBlocksFromNote(note, ids)` | 31 - 38 | Removes blocks and every container reference (`members`/`rows`) to them. |
| `finishBlockOp(message, renamed)` | 45 - 50 | Persist, re-render the editor (`ctx.rerender`), toast with Undo (warning style + rename list when tags/labels were renamed). |
| `CopySelectedBlocks({ writeSystem, silent })` | 53 - 62 | Internal clipboard + system clipboard text; no undo needed. |
| `CutSelectedBlocks({ writeSystem })` | 64 - 75 | Copy, then remove (undoable). |
| `DuplicateSelectedBlocks()` | 77 - 88 | Fresh-id copies right after the last selected block (same-note tags → `-2`); copies become the selection. |
| `DeleteSelectedBlocks()` | 90 - 99 | Removes the selected blocks (undoable). |
| `MoveSelectedBlocksToNote()` | 101 - 120 | Note picker (start/end) → blocks keep their ids; links are retargeted BEFORE removal (index links resolved first); clashing tags/labels renamed in the target. |
| `PasteBlocksFromClipboard()` | 127 - 143 | Fresh-id copies below the block being edited, else below the last selected block, else at the end; pasted blocks become the selection. |

**09_Block_Selection_Bar.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `./06_Block_Selection.js` | `OnBlockSelectionChange`, `GetSelectedBlockIds`, `ClearBlockSelection`, `GetBlockEditorContext` | bar, key/clipboard handlers |
| `./08_Block_Operations.js` | `CopySelectedBlocks`, `CutSelectedBlocks`, `DuplicateSelectedBlocks`, `DeleteSelectedBlocks`, `MoveSelectedBlocksToNote`, `PasteBlocksFromClipboard` | bar buttons, handlers |
| `./07_Block_Clipboard.js` | `ClipboardTextMatchesBlocks`, `GetBlockClipboard` | paste / copy handlers |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderBlockSelectionBar(ids)` | 37 - 65 | Floating bar under the header: "N selected · Copy · Cut · Duplicate · Move to note… · Delete · ✕". |
| `isEditableElement(el)` / `editorActive()` | 67 - 77 | Guards: shortcuts act only in the edit-mode note editor and outside text fields. |
| `onCopyOrCutSync(e, isCut)` | 111 - 118 | `copy`/`cut` events with a block selection: fills the internal clipboard synchronously and writes its text into `clipboardData`. |

Module side effects (once): subscribes the bar; `keydown` (Esc clears, Delete/Backspace deletes the selection outside text fields); `copy`/`cut`; `paste` — inserts blocks when the clipboard text matches, also while editing a block of the note (fields outside the note keep normal paste). Imported for side effects by `04_LaTeX_Editor.js`.

**10_Rendered_Copy.js**

Copying selected RENDERED text (reading mode, or blocks not being edited) gives the source, like Obsidian: Ω → `$\Omega$`, bold → `**bold**`, • → `- `, task → `- [ ] `. Rendered lines keep their source in `data-raw` widgets (`Text_Parser.js`), so each line is rebuilt from them: plain text is cut at the selection edges, widgets are copied whole (also when the selection starts inside a formula), block lines (display math, headings, code, tables, rules) are copied whole. The block being edited keeps its own copy handler (`Text_Block.js`).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `findBlockById()` |
| `./07_Block_Clipboard.js` | `BlocksToPlainText` | `GetRenderedSelectionSource()` |
| `./06_Block_Selection.js` | `GetSelectedBlockIds` | `onRenderedCopy()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `RENDERED_BODY_SELECTOR` | 16 - 16 | `.obsidian-markdown-body` (rendered text of a text block). |
| `isRenderedWidget(el, line)` / `isPlaceholderLine(line)` | 18 - 25 | Widget = element with `data-raw` / `.live-widget` below the line; empty-block notices are skipped. |
| `atomicLineRaw(line)` | 28 - 33 | Source of lines copied whole (display math, code, tables, rules, headings, expanded raw editors), else `null`. |
| `lineSourceInRange(line, r)` | 36 - 60 | Source of the selected part of one line: `data-indent` when the line start is selected, cut text nodes, whole widgets. |
| `SerializeRenderedSelection(range, bodyEl)` | 63 - 67 | Selected lines of one rendered text body, joined by newlines. |
| `findBlockById(id)` | 69 - 75 | Block object in any note. |
| `isEditableNode(node)` | 77 - 80 | Inside a textarea / input / contenteditable (their own copy wins). |
| `GetRenderedSelectionSource(sel)` | 86 - 107 | Source for the selection or `null` (normal copy). Across several blocks: text blocks give their selected lines, other blocks their `BlocksToPlainText` source, joined by a blank line. |
| `onRenderedCopy(e)` | 109 - 116 | Document `copy` listener (installed once at load); skipped when another handler already handled it or whole blocks are selected. |

## F_Share
**01_Share_Payload.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `BuildSharedNotePayload()` |
| `../E_Note_Ops/02_Wiki_Link_Rewrite.js` | `NoteMatchesWikiRef` | `flattenForeignWikiLinks()` |
| `../Writing_Engine/Tikz_Engine/Tikz_Font_Store.js` | `getTikzSvgFontFamilies` | `CollectNoteTikzFonts()` |
| `../Writing_Engine/Asset_Store.js` | `CollectBlockAssets` | `BuildSharedNotePayload()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `walkShareStrings(obj, fn)` | 14 - 28 | Visits every string (skips ids, SVGs, data URLs, `asset:` refs). |
| `CollectCitedKeys(note)` | 31 - 37 | Citation keys from `\cite{a,b}` (also `\citet`/`\citep`, optional `[...]`). |
| `CollectNoteTikzFonts(note)` | 42 - 46 | Font families used by the note's saved TikZ SVGs. |
| `flattenForeignWikiLinks(note)` | 49 - 57 | `[[Other note]]` / `[[Other note^ref]]` → plain "Other note"; links into the shared note stay links. |
| `BuildSharedNotePayload(noteId)` | 61 - 88 | Full vault object with ONLY that note, all global macros, only its TikZ fonts, only its images (`assets`), only cited bibliography entries, its folder/tags, `vaultMeta.shared = { readOnly: true, noteId, sharedAt }`. |

**02_Shared_View.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `GetSharedInfo()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetSharedInfo()` / `IsSharedReadOnly()` | 11 - 18 | `vaultMeta.shared` when the file is a read-only shared note. |
| `sharedStudyHash(info)` | 20 - 22 | `#Notes?view=study&id=<note>`. |
| `enforceSharedRoute(info)` | 25 - 32 | Any other route (deck, edit, graph) is replaced by the shared note's study view (keeps `&goto=`). |

Module side effects (shared files only): sets `window.__TIX_SHARED_READONLY__`, rewrites the initial route, adds a capture-phase `hashchange` guard (runs before the page router), injects `#shared-readonly-styles` (hides Save, Import/Export, data-file chip, back/macros/library/numbering/edit toggles plus the toolbar dividers and the empty study-toggle / numbering wrappers, so the dock shows only Sidebar + Fonts with no gaps; task checkboxes inert) and a "Shared note · read-only" badge. Data-file mode (`MountDataFileUI`) and TikZ compiling/notices (`Tikz_Render_Panel`) are disabled there. Imported for side effects by `Notes.js`.

**03_Share_Export.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_Share_Payload.js` | `BuildSharedNotePayload` | `ShareNoteAsHtml()` |
| `../D_Data_File/01_Data_Payload.js` | `BuildNotesPayload` | `ExportEverythingAsHtml()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `shareFileName(title)` | 14 - 17 | Safe `<title>.html` file name. |
| `ExportEverythingAsHtml()` | 20 - 31 | Full standalone with ALL notes (incl. unsaved edits), fonts, bibliography and macros — `TeXidian_export_<date>.html` — for backup or other browsers. Marked `vaultMeta.exportedAt` so opening it never auto-attaches to the data file. Data file and unsaved state untouched. |
| `ShareNoteAsHtml(noteId)` | 34 - 40 | `window.SaveNotesStandalone({ payload, fileName, markSaved: false })` — the user's own file, data file and unsaved state stay untouched. |

## G_Automation

`window.TeXidianAPI` for scripts and assistants (the `texidian-notes` Claude skill drives the page through Claude in Chrome). Full call reference for skill authors: **`G_Automation/TeXidian_API.md`**. Stable globals that automation relies on (never rename): `window.NotesState`, `window.SaveNotesState`, `window.initNotesApp`, `window.GetNotesUnsavedChangesCount`, `window.TeXidianAPI`.

**01_Image_Inbox.js**

The "image folder": one folder the user connects once from the storage-chip menu (folder pickers only open from a click). Its handle is remembered in the data-file IndexedDB store (`D_Data_File/02_Handle_Store.js`, key `imageInbox`); read access only.

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../D_Data_File/02_Handle_Store.js` | `RememberHandle`, `RecallHandle`, `ForgetHandle` | `loadImageInboxHandle()`, `ConnectImageInbox()`, `DisconnectImageInbox()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `IMAGE_INBOX_KEY` / `IMAGE_INBOX_EXT` | 14 - 15 | Handle-store key; image file extensions (png, jpg, gif, webp, bmp, svg, avif). |
| `IsImageInboxSupported()` | 20 - 22 | `showDirectoryPicker` exists (Chrome/Edge, Brave with the flag). |
| `loadImageInboxHandle()` | 24 - 30 | Remembered handle, read once per page. |
| `imageInboxPermission(handle, { request })` | 32 - 38 | `queryPermission({ mode: 'read' })`, optionally `requestPermission`. |
| `GetImageInboxState()` | 41 - 48 | `{ supported, connected, name, permission }`. |
| `ConnectImageInbox()` | 51 - 58 | Folder picker (from a click) → remembered; returns the folder name. |
| `AllowImageInbox()` | 61 - 65 | One-click permission after a browser restart. |
| `DisconnectImageInbox()` | 67 - 71 | Forgets the folder. |
| `requireImageInbox()` | 74 - 80 | Connected folder with read access, else an error naming the menu item to click. |
| `ListImageInbox()` | 83 - 92 | `[{ name, size, lastModified }]` of image files, newest first. |
| `ReadImageInboxFile(fileName)` | 95 - 107 | The `File` (exact name, then case-insensitive); readable error when missing. |
| `GetImageInboxMenuItems(state)` | 113 - 123 | Chip-menu items: "Connect image folder…" / "Allow image folder <name>" / "Image folder: <name> (change…)" / "Disconnect image folder"; each `run()` resolves to a toast message. |

**02_Image_Insert.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | `ResolveApiNote()`, `InsertApiBlocks()` |
| `../Writing_Engine/Block_Engine.js` | `createNewBlock`, `insertBlocksAt` | `InsertApiBlocks()`, `AddImageBlock()` |
| `../Writing_Engine/Asset_Store.js` | `PutAsset` | `AddImageBlock()` |
| `../B_Editor_View/01_Blocks/Image_Block.js` | `processAndCompressImage` | `AddImageBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ResolveApiNote(noteRef)` | 16 - 24 | Note by id, exact title, or case-insensitive title (or the note object); throws when missing. |
| `ResolveApiIndex(note, at)` | 30 - 42 | `at`: index, `'start'`, `'end'` (default), `{ after: blockId }`, `{ before: blockId }`. |
| `RerenderNotesApp()` | 49 - 54 | Dispatches `hashchange`, so the page router re-renders with its Save binding and storage chip (every Notes host routes on it). |
| `InsertApiBlocks(noteRef, blockOrBlocks, { at, render })` | 60 - 70 | Inserts one block or `[container, ...members]` (missing ids filled), `SaveNotesState(null, { immediate: true })`, re-render; returns `{ noteId, index, ids }`. |
| `AddImageBlock(noteRef, source, opts)` | 77 - 92 | Same pipeline as the Upload button: `processAndCompressImage` → `PutAsset` → image block (`url`/`content` = `asset:<hash>`, `caption`, `width` 10–100, `tag`) inserted at `opts.at`; returns `{ noteId, index, ids, blockId, asset, bytes }`. |

**03_TeXidian_API.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `listApiNotes()` |
| `../Writing_Engine/Block_Engine.js` | `BLOCK_DEFINITIONS`, `createNewBlock`, `createBlockWithMembers` | `TeXidianAPI` |
| `./01_Image_Inbox.js` | `GetImageInboxState`, `ListImageInbox`, `ReadImageInboxFile` | `TeXidianAPI` |
| `./02_Image_Insert.js` | `ResolveApiNote`, `InsertApiBlocks`, `AddImageBlock`, `RerenderNotesApp` | `TeXidianAPI` |
| `../H_Google_Drive/03_Drive_Files.js` | `GetDriveFileInfo` | `linkApiPdf()` |
| `../J_Paper_PDFs/*` | `SetEntryDrivePdf`, `UnlinkEntryPdf`, `HasDriveSearchPermission`, `FindDrivePdfCandidates`, `FindLocalPdfCandidates`, `GetLocalPaperFolderState`, `OpenEntryPaper` | v2 functions |
| `../N_PDF_Reader/04_Pdf_Annotations.js` | `GetPdfAnnotations`, `PdfAnnotationsForKey`, `GetPdfAnnotation`, `PdfLinkMarkup` | v5 functions |
| `../N_PDF_Reader/07_Pdf_Links.js` | `OpenPdfLink` | `openPdfLink` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `TEXIDIAN_API_VERSION` | 30 - 30 | `5` (v2: BibTeX ↔ PDF calls; v3: References; v4: callouts; v5: links into PDFs). |
| `bibEntryByKey(key)` / `linkApiPdf(key, driveFileId)` / `findApiPdfCandidates(key)` | 33 - 59 | Library entry by key (case-insensitive); link a Drive file (name + folder from `GetDriveFileInfo`, refused when trashed); local + Drive suggestions with notes on what was not searched. |
| `listApiNotes()` | 62 - 64 | `[{ id, title, folder, blocks }]` (block count only). |
| `readClipboardImage()` | 67 - 75 | First image on the system clipboard (`navigator.clipboard.read`), readable errors. |
| `TeXidianAPI` | 77 - 152 | Frozen object: `version`, `listNotes`, `getNote`, `blockTypes`, `createNewBlock`, `createBlockWithMembers`, `insertBlock(note, blockOrArray, at, { render })`, `addBlock(note, type, options, at)`, `rerender`, `imageInboxStatus`, `listInboxImages`, `addImageFromInbox(note, fileName, opts)`, `addImageFromClipboard(note, opts)`, `addImageFromDataUrl(note, dataUrl, opts)`; v2: `listBib()`, `getBibPdf(key)`, `linkPdf(key, driveFileId)`, `unlinkPdf(key)`, `findPdfCandidates(key)`, `openBibPdf(key, view?)` (view `'beside' | 'window' | 'tab' | 'download'` → in-app viewer); v3: `getReferences(note)`, `getReferenceSettings(note?)`, `setReferenceSettings(patch, note?)`, `editReference(note, key, text|null)`; v4: `calloutTypes()`, `setCalloutStyle(name, patch)`, `addCalloutType(name, from)`, `removeCalloutType(name)`, `getCalloutNumbering(note)`, `setCalloutNumbering(note, patch)`; v5: `listPdfLinks(key?)`, `pdfLinkMarkup(id, style?)`, `openPdfLink(linkOrId, view?)`. |

Module side effect: `window.TeXidianAPI = TeXidianAPI` (imported for side effects by `Notes.js`).

## H_Google_Drive

The data file can live in Google Drive: open it from Drive, edit, Save / Ctrl+S write back to Drive (images stay in the notes file / local image folder for now). Google only allows sign-in from `http://localhost` or https, so on a `file://` page the storage menu offers **Use Google Drive (host locally)…** with the terminal command. User guide: **`H_Google_Drive/Google_Drive_Setup.md`** (host locally, one-time Google client ID, daily use). Registered in both bundlers after `D_Data_File/03_Data_File_Mode.js`, before `04_Data_File_UI.js`.

**01_Drive_Config.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `GetDriveClientId()`, `SetDriveClientId()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `DRIVE_CLIENT_ID_KEY` / `DRIVE_LOCAL_PORT` / `DRIVE_LOCAL_SPARE_PORTS` | 15 - 17 | localStorage key; port 8000; spares 8001, 8080. |
| `IsDriveCapableOrigin()` | 20 - 22 | http/https page (Google sign-in impossible on `file://`). |
| `GetDriveClientId()` / `SetDriveClientId(id)` | 24 - 42 | Client ID from localStorage (per address), else `vaultMeta.googleClientId`; setting validates the `…apps.googleusercontent.com` shape and also writes `vaultMeta.googleClientId`. |
| `GetDrivePickerConfig()` / `GetFilePickerSuggestion()` / `MaskApiKey(key)` / `HasDrivePickerConfig()` / `SetDrivePickerConfig(apiKey, projectNumber)` | 53 - 95 | Picker settings from **this browser only** (localStorage `tixidian-google-picker`): API key (`AIza…`) + Cloud project number. A copy in an older notes file (`vaultMeta.googlePicker`) is never used — a key from another computer/project made Google answer "The API developer key is invalid" — it is only pre-filled (marked) in the setup dialog; saving removes it, and `BuildNotesPayload`, the HTML save and "Export everything" strip it. Setting validates both and returns an error message or `''`. |
| `detectOs()` / `pageFileLocation()` | 97 - 112 | Windows / macOS / Linux; the page's folder and file name from its own `file://` path (`/C:/…` → `C:\…`). |
| `GetHostLocallyCommands(port)` | 118 - 124 | `{ os, dir, file, url, command, plainCommand, spare }` — e.g. `cd "<folder>" && python3 -m http.server 8000` (Windows: `cd /d "<folder>" && py -m http.server 8000`) and `http://localhost:8000/<file>`. |

**02_Drive_Auth.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_Drive_Config.js` | `GetDriveClientId`, `IsDriveCapableOrigin` | `readStoredToken()`, `GetDriveToken()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `DRIVE_SCOPE` / `DRIVE_METADATA_SCOPE` / `DRIVE_GIS_SRC` / `DRIVE_TOKEN_KEY` | 13 - 17 | `drive.file` (only files TeXidian created/opened); `drive.metadata.readonly` (file names, for Find PDFs only); GIS script URL; sessionStorage key. |
| `readStoredToken(extraScopes)` / `GetCachedDriveToken(extraScopes)` / `ForgetDriveToken()` | 24 - 43 | Token of this tab (valid > 1 min, same client ID, with the granted scopes recorded); `extraScopes` must all be granted. |
| `LoadGoogleSignIn()` | 46 - 59 | Loads `accounts.google.com/gsi/client` once (preloaded when the menu opens, so a click can open the popup at once). |
| `GetDriveToken({ interactive, extraScopes })` | 67 - 101 | Cached token, or (interactive, from a click) the Google popup; `extraScopes` = incremental authorisation (one GIS client per scope set, `include_granted_scopes`, refuses a grant without the extra scope); readable errors. |

**03_Drive_Files.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./02_Drive_Auth.js` | `GetDriveToken`, `ForgetDriveToken` | `driveFetch()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `driveFetch(url, init, { interactive, extraScopes })` | 17 - 32 | fetch with `Authorization: Bearer`; a 401 drops the token and retries once; 404 / API errors → readable messages. |
| `driveFileInfo(f)` | 34 - 36 | `{ id, name, modifiedTime, lastModified, size, trashed, parentId }`. |
| `ListDriveJsonFiles()` | 39 - 43 | JSON files TeXidian can see, newest first. |
| `GetDriveFileInfo(id)` / `ReadDriveFileText(id)` | 45 - 53 | Metadata / content (`alt=media`). |
| `ReadDriveFileBlob(id, opts)` | 56 - 59 | The file's bytes as a Blob (`alt=media`) — paper PDFs for the in-app viewer (`J_Paper_PDFs/08_PDF_Viewer.js`). |
| `UpdateDriveFileText(id, text)` | 62 - 69 | Overwrites the content (`PATCH upload … uploadType=media`). |
| `CreateDriveJsonFile(name, text, folderId)` | 72 - 83 | Multipart create in My Drive (or a folder). |
| `CreateDriveBinaryFile(name, blob, mimeType, folderId)` | 86 - 99 | Multipart upload of a binary file (paper PDFs). |
| `ListDriveFolderChildren(folderId, opts)` | 106 - 110 | Files and folders directly in a folder (paged); for folders the user did not pick, needs `extraScopes: [DRIVE_METADATA_SCOPE]`. |

**04_Drive_Handle.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../D_Data_File/03_Data_File_Mode.js` | `RegisterDataFileSource` | module load |
| `./02_Drive_Auth.js` | `GetCachedDriveToken`, `GetDriveToken` | `queryPermission`, `requestPermission` |
| `./01_Drive_Config.js` | `IsDriveCapableOrigin`, `GetDriveClientId` | `DriveDataFileSource.recall()` |
| `./03_Drive_Files.js` | `GetDriveFileInfo`, `ReadDriveFileText`, `UpdateDriveFileText` | `MakeDriveFileHandle()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `DriveDataFileSource` | 19 - 27 | Data-file source: `recall()` rebuilds the remembered Drive file (localStorage `tixidian-drive-data-file`, http(s) + client ID only); `forget()`. |
| `MakeDriveFileHandle({ id, name })` | 30 - 70 | File-handle look-alike: `getFile()` (fresh `modifiedTime`, lazy `text()` cached per version — saves never re-download), `createWritable()` (uploads on `close`), `queryPermission()` (`'granted'` while the tab has a token), `requestPermission()` (Google popup), `remember()`; `storage: 'google-drive'`. |
| `IsDriveHandle(handle)` | 72 - 74 | The data file is a Drive file. |

Module side effect: `RegisterDataFileSource(DriveDataFileSource)`.

**05_Drive_UI.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | dialogs |
| `../00_State.js` | `HasUnsavedNotesChanges` | `confirmDiscardUnsaved()` |
| `../D_Data_File/01_Data_Payload.js` | `BuildNotesPayload`, `SerializeNotesPayload` | `ShowDriveCreateDialog()` |
| `../D_Data_File/03_Data_File_Mode.js` | `AttachDataFileHandle`, `GetDataFileState` | `ShowDriveOpenDialog()`, `ShowDriveCreateDialog()` |
| `./01_Drive_Config.js` | `IsDriveCapableOrigin`, `GetDriveClientId`, `SetDriveClientId`, `GetHostLocallyCommands`, `GetDrivePickerConfig`, `SetDrivePickerConfig`, `HasDrivePickerConfig` | dialogs, `GetDriveMenuItems()` |
| `./02_Drive_Auth.js` | `LoadGoogleSignIn`, `GetDriveToken` | dialogs, `GetDriveMenuItems()` |
| `./03_Drive_Files.js` | `ListDriveJsonFiles`, `CreateDriveJsonFile` | `ShowDriveOpenDialog()`, `ShowDriveCreateDialog()` |
| `./04_Drive_Handle.js` | `MakeDriveFileHandle`, `IsDriveHandle` | `openDriveFile()`, `ShowDriveCreateDialog()`, `GetDriveMenuItems()` |
| `./06_Drive_Picker.js` | `PickFromDrive`, `LoadDrivePicker` | `pickWithDialogHidden()`, `GetDriveMenuItems()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `driveToast(message, kind, ms)` | 46 - 48 | Through `window.ShowDataFileToast`. |
| `openDriveDialog(title, bodyHtml, wire)` | 51 - 63 | Modal in the data-file dialog style (`.df-overlay`), with an error line. |
| `driveCopyText(text, btn)` / `cmdRow(text, label)` | 65 - 75 | Copy to clipboard (button shows "Copied"); a command line with a Copy button. |
| `ShowHostLocallyDialog()` | 78 - 99 | `file://` page: OS-detected command (with this folder) + the localhost link, port-busy alternative, how to stop. |
| `ShowDriveSetupDialog()` | 102 - 157 | "Google Drive setup": one-time Google Cloud steps, this page's origin to authorize (copyable), client ID + API key + project number boxes (validated). | Shows which key this browser uses (masked) or that the fields came from the notes file; a fold-out *“The API developer key is invalid”* help (same project, APIs enabled, Websites restriction with this address, 5-minute delay, Brave Shields / cookies).
| `pickWithDialogHidden(overlay, mode)` | 160 - 163 | Hides our dialog while Google's picker is open, restores it after. |
| `confirmDiscardUnsaved(name)` | 165 - 168 | Confirm before replacing unsaved notes. |
| `openDriveFile(file)` | 170 - 176 | Confirm if unsaved → `AttachDataFileHandle(MakeDriveFileHandle(file))` → toast. |
| `ShowDriveOpenDialog()` | 182 - 213 | Sign in → **Browse Google Drive…** (picker over all folders; without API key: a link to setup) plus the notes files TeXidian already used → the chosen one becomes the data file. |
| `ShowDriveCreateDialog()` | 219 - 255 | File name + folder (My Drive, or **Choose folder…** in the picker) → creates the JSON there with the notes shown now (incl. unsaved) → switches to it. |
| `GetDriveMenuItems(state)` | 258 - 270 | `file://`: "Use Google Drive (host locally)…"; no client ID: "Set up Google Drive…"; else "Open notes from Google Drive…", "Save my notes to Google Drive (new file)…", "Google Drive setup…" (preloads the sign-in and picker scripts). |

Module side effect: injects `#drive-ui-styles`.

**06_Drive_Picker.js**

Google's own Drive picker (loaded on demand from `apis.google.com/js/api.js`). Picking a file or folder shares just that item with TeXidian (scope `drive.file`), so notes files inside any folder can be opened and new ones created in a chosen folder.

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_Drive_Config.js` | `GetDrivePickerConfig`, `HasDrivePickerConfig` | `PickFromDrive()` |
| `./02_Drive_Auth.js` | `GetDriveToken` | `PickFromDrive()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `DRIVE_GAPI_SRC` / `DRIVE_FOLDER_MIME` / `DRIVE_JSON_MIMES` | 13 - 16 | Script URL; folder MIME type; JSON-ish MIME types shown in file mode (`application/json`, `text/plain`, `application/octet-stream`). |
| `LoadDrivePicker()` | 21 - 37 | Loads `gapi` and its `picker` module once. |
| `PickFromDrive(mode, opts)` | 47 - 91 | `'file'`: folders + JSON files; `'folder'`: folders, folder selectable; `'pdf'`: PDFs. `opts.folders = [{ id, label }]` → one tab per folder (`setParent`, sub-folders browsable), `opts.query` pre-fills Google's search, `opts.title`. Sets OAuth token, API key, app id and origin; resolves `{ id, name, parentId }` or `null` when cancelled. |

## I_PDF_Export

Each note can be exported as its own PDF (A4) in an Overleaf look: **Export as PDF…** in the note card's "⋯" menu, or the PDF button in the note's bottom toolbar. The dialog offers the five LaTeX text fonts (embedded, offline), 10/11/12 pt, LaTeX-article or narrow margins, and a `\maketitle`-style title block. The note is drawn by the normal reading view into a hidden print copy, styled black-on-white, and printed with the browser's "Save as PDF" (real, selectable text). Equations, tables, figures, TikZ, code and callouts are never split across pages; headings never end a page. Math always uses KaTeX's Computer Modern–style font.

**01_PDF_Font_Data.js** — GENERATED (see `Font_Licenses.md`): `PDF_FONT_DATA = { lmodern, termes, pagella, libertinus, charter: { regular, bold, italic, bolditalic }, lmmono: { regular } }`, base64 Latin-subset WOFF2 (≈ 830 KB). Sources: Latin Modern 2.005 and TeX Gyre Termes/Pagella (Debian `fonts-lmodern` / `fonts-texgyre`, GUST Font License), Libertinus Serif (Fontsource, OFL 1.1), Bitstream Charter (`charter-webfont`, Bitstream licence).

**02_PDF_Fonts.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_PDF_Font_Data.js` | `PDF_FONT_DATA` | `EnsurePdfFont()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `PDF_FONTS` | 12 - 18 | `{ key, label, family, latex, feel, mathScale }` for Default LaTeX (`\usepackage{lmodern}`), Times (`newtxtext,newtxmath`), Palatino (`newpxtext,newpxmath`), Libertinus (`libertinus`), Charter (`[charter]{mathdesign}`); `mathScale` sizes KaTeX math to each text font. |
| `PDF_MONO_FAMILY` | 21 - 21 | Latin Modern Mono, used for code in every look. |
| `GetPdfFont(key)` | 23 - 25 | Font by key (default Latin Modern). |
| `PDF_FONT_FACES` | 27 - 32 | regular / bold / italic / bold italic → weight + style. |
| `EnsurePdfFont(key)` | 35 - 60 | Registers the four `@font-face` rules (data URLs) and LM Mono once, waits until the browser has them. |

**03_PDF_Print_Layout.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `PrepareNotePdf()`, `PrintNotePdf()` |
| `../B_Editor_View/04_LaTeX_Editor.js` | `RenderLaTeXEditor` | `PrepareNotePdf()` |
| `./02_PDF_Fonts.js` | `EnsurePdfFont`, `PDF_MONO_FAMILY` | `PrepareNotePdf()`, `pdfPrintCss()` |
| `../02_Utils.js` | `escapeHtml` | `PrepareNotePdf()` |
| `./05_Block_Breakable.js` | `PdfBreakValue` | `PrepareNotePdf()` (sets `data-pdf-break` on each block) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `PDF_MARGINS` / `PDF_BREAK_MODES` / `PDF_A4_WIDTH_MM` | 19 - 31 | Margins `latex` (≈ article class, a4paper: 35/41/38 mm), `narrow` (20 mm), `minimal` (5 mm, page numbers in 9 pt), `none` (0 mm, no page numbers — `noPageNumbers`); page-break modes `blocks` (each block's setting) / `all` / `none` (keep all whole); A4 width. The block items' side padding is removed in print, so the page margin is exact. |
| `latexToday()` | 33 - 35 | Date like LaTeX's `\today` ("November 30, 2026"). |
| `pdfPrintCss(font, { sizePt, margins })` *(page breaks: `[data-pdf-break="no"]` → `break-inside: avoid`; never cut: display math, figures, images, SVG, table rows `tr`, image-grid cells `.ig-cell`, Columns rows `.orientation-member-row`, a callout's title line (kept with its first lines), references; `thead` repeats; scrolling boxes inside breakable blocks get `overflow: visible`, since browsers never split a scroll box; callouts use `box-decoration-break: clone`. **Breakable = normal flow:** the block starts right after the previous one and continues on the next page — wrappers inside it (`figure`, the image frame `.image-preview-fit-box` / `.overflow-hidden`, callout, table, Columns members) get `break-inside: auto` and `overflow: visible`, so only images, rows and cells stay whole)* | 37 - 113 | `@page` A4 + margins + page number, plus empty top and bottom-corner margin boxes so the browser's own header/footer (date, title, URL, page x/y) is left out even with "Headers and footers" on; only `#tix-print-root` printed; black on white; chosen font everywhere except math/code/SVG; justified, hyphenated paragraphs; LaTeX heading sizes; per-type looks via `data-pdf-type` (equations unboxed, code light grey in LM Mono, plain table headers); keep-whole and keep-with-next rules. |
| `PrepareNotePdf(noteId, opts)` | 121 - 164 | opts gain `breaks` ('blocks' \| 'all' \| 'none'); each `[data-block-id]` gets `data-pdf-break="yes|no"` from `PdfBreakValue(block, breaks)`. The References section comes with the reading view; its ⚙, PDF/Edit/Reset buttons and "edited" marks are removed from the copy. Builds the print copy: stylesheet, title block (title, author unless "User", date), `RenderLaTeXEditor(…, false)` into a hidden root, removes the sidebar/toolbar/doc header copies, tags blocks with `data-pdf-type`, loads every image eagerly and waits for fonts. Returns `CleanupNotePdf`. |
| `CleanupNotePdf()` | 167 - 176 | Removes the print copy (running its editor cleanup) and stylesheet. |
| `PrintNotePdf(noteId, opts)` | 182 - 197 | Prepare → document title = note title (the PDF's default file name) → `window.print()`; on `afterprint`: restore title, clean up, redraw the page (`window.initNotesApp`). |

**04_PDF_Export_Dialog.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `OpenPdfExportDialog()` |
| `../02_Utils.js` | `escapeHtml` | `OpenPdfExportDialog()` |
| `./02_PDF_Fonts.js` | `PDF_FONTS`, `EnsurePdfFont` | `OpenPdfExportDialog()` |
| `./03_PDF_Print_Layout.js` | `PDF_MARGINS`, `PDF_BREAK_MODES`, `PrintNotePdf` | `OpenPdfExportDialog()`, `loadPdfOptions()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `PDF_OPTIONS_KEY` / `PDF_DEFAULT_OPTIONS` | 15 - 16 | localStorage key; defaults Latin Modern, 11 pt, LaTeX margins, page breaks = each block's setting, title + date. |
| `loadPdfOptions()` / `savePdfOptions(opts)` | 53 - 63 | Last choices in this browser (unknown margin / break values fall back to the defaults). |
| `OpenPdfExportDialog(noteId)` | 66 - 151 | Margin chips include Minimal (5 mm) and None (0 mm; an amber hint says there are no page numbers and printers may cut the edges); **Page breaks** chips: Each block's setting · Break all blocks · Keep all blocks whole. Font cards (sample sentence in the real font + LaTeX line + feel), size chips, margin chips, title/date checkboxes, keep-whole note and "Save as PDF / Headers and footers off" hint; Create PDF → `PrintNotePdf`. The hint says to untick "Headers and footers" only if a date/title line still appears. |

Module side effects: injects `#pdf-export-styles`; sets `window.OpenPdfExportDialog`.

**05_Block_Breakable.js** — like LaTeX's breakable boxes. `block.breakable === false` keeps the block whole on one PDF page; absent (the default) = breakable, splitting **only between its rows**: lines of text, image-grid rows, table rows (header repeated), Columns rows, a callout's text (its title line stays with it). Single images, equations, TikZ, code and headings are never split. Injects `#pdf-breakable-styles`.

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | `AttachBreakableToggle()` (scissors) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `BREAKABLE_TYPES` / `IsBreakableBlockType(block)` / `IsBlockBreakable(block)` | 17 - 42 | text, image, table, callout (`block` / `theorem`), columns. |
| `PdfBreakValue(block, mode)` | 48 - 54 | `'yes' \| 'no'` for the print copy; mode `blocks` / `all` / `none`; non-breakable types and one-image blocks are always `'no'`. |
| `BREAK_TITLE_ON` / `BREAK_TITLE_OFF` / `AttachBreakableToggle(wrap, block, onUpdate)` | 56 - 85 | The "Breakable" toggle at the start of the block's `.block-action-tools` row while editing; click toggles `block.breakable` (false / removed) and calls the editor's `onUpdate` (unsaved change). |

## J_Paper_PDFs

Each BibTeX entry can point to its paper PDF. **Open order** (the main button's "New tab", the no-view `openBibPdf(key)`): the linked **Drive PDF** when Google Drive is active (localhost, set up, online, file not missing) → the PDF in the **local PDF folder** (found by name, all sub-folders, offline) → the **DOI** link → the entry's **URL** (books, web pages). **Naming scheme** (owner's): `(Shekhar)_…`, `(Shekhar_&_Pillai)_…`, `(Shekhar_&_Pillai_et_al)_Level_Setbased_Topology_….pdf` — title words capitalised, `_` between words, punctuation/hyphens dropped; matched tolerantly (letters/digits only, case/accents ignored, `&` = `and`). Data: `entry.pdf = { driveId, name, folderId, folderLabel, linkedAt }` (Drive), `entry.localPdf = { name, path }` (a confirmed local file), `vaultMeta.paperFolders = [{ id, label }]`; `url`/`doi` never touched; all ordinary unsaved edits. Google: link/upload/open use `drive.file`; **Find PDFs → Search Google Drive too** asks once for `drive.metadata.readonly` (names only). Without Drive (file://, offline, signed out) links and badges still show and Drive buttons are hidden.

**01_Paper_Name.js** *(pure)*

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `stripTex(text)` | 14 - 14 | TeX accents/commands/braces → plain text. |
| `PaperSurnames(entry)` | 25 - 25 | Author (or editor) surnames in order, capitalised; `Last, First` and `First Last`; `others` skipped. |
| `titleWords(entry)` | 37 - 43 | Title words: hyphens join (`set-based` → `setbased`), punctuation splits, each word capitalised. |
| `PaperBaseName(entry)` / `PaperFileName(entry)` | 46 - 57 | `(Surnames)_Title_Words` and `….pdf` (cite key when there is no title). |
| `NormalizePaperName(name)` | 60 - 67 | Comparable form: no `.pdf`, accents removed, lower case, `&` → `and`, letters/digits only. |
| `ScorePaperFile(entry, fileName)` | 73 - 84 | 3 = expected name; 2 = full title + first author; 1 = cite key in the name; 0 = no match. |
| `PaperSearchText(entry)` | 87 - 91 | First author + first four title words (Google picker search). |

**02_Paper_Folders.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | Drive folder functions |
| `../D_Data_File/02_Handle_Store.js` | `RememberHandle`, `RecallHandle`, `ForgetHandle` | local folder functions |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `OnPaperFoldersChange(fn)` / `notifyPaperFolders()` | 19 - 20 | Change listeners. |
| `GetDrivePaperFolders()` / `setDrivePaperFolders(list)` | 23 - 33 | `vaultMeta.paperFolders` (saved in the notes file; unsaved edit). |
| `AddDrivePaperFolder(folder, label)` / `RenameDrivePaperFolder(id, label)` / `RemoveDrivePaperFolder(id)` | 35 - 49 | Edit the list. |
| `DrivePaperFolderLabel(id)` | 52 - 55 | Label of a paper folder ('' for sub-folders). |
| `IsLocalPaperFolderSupported()` / `GetLocalPaperFolderHandle()` / `GetLocalPaperFolderState()` | 59 - 79 | The local folder handle (IndexedDB key `paperPdfFolder`, per browser) and `{ supported, connected, name, permission }`. |
| `ConnectLocalPaperFolder()` / `DisconnectLocalPaperFolder()` | 82 - 97 | Folder picker (from a click) / forget. |
| `RequireLocalPaperFolder({ request })` | 103 - 110 | Handle with read access (request = ask the browser, needs a click) or null. |

**03_Local_PDF_Folder.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./02_Paper_Folders.js` | `RequireLocalPaperFolder` | `GetLocalPdfIndex()`, `ReadLocalPdfFile()` |
| `./01_Paper_Name.js` | `ScorePaperFile`, `NormalizePaperName` | index + matching |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetLocalPdfIndex({ request, rescan })` | 16 - 37 | Every PDF in the folder and all sub-folders `[{ name, path, norm }]`, built once per session. |
| `PeekLocalPdf(entry)` | 43 - 51 | Without file access: remembered path, else an unambiguous name match from the built list. |
| `ForgetLocalPdfIndex()` | 53 - 56 | Drop the list (rescan). |
| `FindLocalPdfCandidates(entry, opts)` | 59 - 66 | Matches, best first (max 8). |
| `ResolveLocalPdf(entry, opts)` | 72 - 85 | Remembered path if it still exists, else a single score-3 match or a lone score-2 match. |
| `ReadLocalPdfFile(path, opts)` | 88 - 95 | The `File` at a path inside the folder. |

**04_Drive_PDF_Link.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `SaveNotesState` | link / unlink |
| `../H_Google_Drive/06_Drive_Picker.js` | `PickFromDrive` | `LinkPdfWithPicker()`, `PickDriveSubfolder()` |
| `../H_Google_Drive/03_Drive_Files.js` | `GetDriveFileInfo`, `CreateDriveBinaryFile`, `ListDriveFolderChildren` | check, upload, index |
| `../H_Google_Drive/02_Drive_Auth.js` | `GetCachedDriveToken`, `DRIVE_METADATA_SCOPE` | check, search permission |
| `./02_Paper_Folders.js` | `GetDrivePaperFolders`, `DrivePaperFolderLabel` | picker views, labels, index |
| `./01_Paper_Name.js` | `PaperFileName`, `PaperSearchText`, `ScorePaperFile` | upload name, picker search, matching |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `DrivePdfViewUrl(driveId)` | 25 - 27 | `https://drive.google.com/file/d/<id>/view`. |
| `SetEntryDrivePdf(entry, file)` / `UnlinkEntryPdf(entry)` | 30 - 49 | Write / remove `entry.pdf` (unsaved edit). |
| `LinkPdfWithPicker(entry)` | 52 - 59 | Picker: one tab per paper folder (sub-folders browsable), PDFs only, pre-searched. |
| `PickDriveSubfolder(entry)` | 62 - 64 | Folder picker limited to the paper folders (upload target). |
| `UploadPdfToDrive(entry, file, folder)` | 67 - 72 | Upload as `PaperFileName(entry)` into the folder, then link. |
| `CheckDrivePdf(entry, { force })` / `KnownDrivePdfStatus(entry)` | 79 - 98 | `'ok' | 'missing' | 'unknown'` — only with a cached token, never a popup or an error; the library re-checks on every opening. |
| `HasDriveSearchPermission()` | 101 - 103 | The metadata scope is granted in this tab. |
| `GetDrivePdfIndex({ interactive, rescan })` | 109 - 128 | All PDFs under the paper folders (recursive, needs the metadata scope). |
| `FindDrivePdfCandidates(entry, opts)` | 131 - 137 | Drive matches, best first. |

**05_PDF_Open.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../H_Google_Drive/01_Drive_Config.js` | `IsDriveCapableOrigin`, `GetDriveClientId` | `IsDriveActive()` |
| `./04_Drive_PDF_Link.js` | `DrivePdfViewUrl`, `KnownDrivePdfStatus` | open / describe |
| `./03_Local_PDF_Folder.js` | `ResolveLocalPdf`, `ReadLocalPdfFile`, `PeekLocalPdf` | open / describe |
| `./02_Paper_Folders.js` | `GetLocalPaperFolderHandle` | `OpenEntryPaper()` |
| `../Writing_Engine/BibTeX_Parser.js` | `BibEntryDoi`, `BibEntryLink` | `EntryDoiUrl()`, `EntryWebLink()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `IsDriveActive()` | 19 - 21 | http(s) page + client ID + online. |
| `EntryDoiUrl(entry)` / `EntryWebLink(entry)` (aliases `doiUrl` / `plainUrl`) | 24 - 34 | `https://doi.org/<doi>` / the web link (`url`, `link = {…}`, `howpublished`), or `''`. |
| `DescribePaperTarget(entry, { localFolderConnected })` | 40 - 47 | What a click would open (`drive` / `local` / `doi` / `url` / ''), with a tooltip. |
| `openTab()` / `sendTab(tab, url)` | 49 - 56 | A tab opened inside the click and filled later (pop-up blockers). |
| `OpenEntryPaper(entry)` | 62 - 87 | Opens in the order above; local PDFs as a blob URL; returns what was opened. |

**06_Bib_Export.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState` | `CitedEntriesOfNote()`, `CurrentRouteNote()` |
| `../F_Share/01_Share_Payload.js` | `CollectCitedKeys` | `CitedEntriesOfNote()` |
| `./04_Drive_PDF_Link.js` | `DrivePdfViewUrl` | `EntryToBibtex()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `cutEntryText(raw, key)` / `rebuildEntryText(entry)` | 16 - 49 | The entry's own text out of `raw` (which may hold a whole paste; braces like `{C}osserat` kept), else rebuilt from fields. |
| `dropFileField(text)` | 36 - 47 | Removes an existing `file = …` field. |
| `EntryToBibtex(entry, { withFile })` / `LibraryToBibtex(entries, opts)` | 52 - 65 | BibTeX text, optionally with `file = {Drive link}`. |
| `CitedEntriesOfNote(note)` / `CurrentRouteNote()` | 68 - 79 | Entries a note cites; the note on screen. |
| `DownloadBibtex(text, fileName)` | 82 - 91 | Download as `.bib`. |

**07_Library_PDF_UI.js** — imports `Icon` (`../04_Icons.js`), `OpenLibraryMenu` (`../03_Library.js`), `EntryDoiUrl` / `EntryWebLink` (`./05_PDF_Open.js`) and `BibEntryDoi` (`../Writing_Engine/BibTeX_Parser.js`); registers `RegisterLibraryExtension({ barHTML, entryStatusHTML, entryPrimaryHTML, entryMenuItems, wire, onOpen })` and `RegisterCitePreviewExtension({ html, onClick })`; injects `#paper-pdf-styles`.

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ppToast(msg, kind, ms)` / `readFileLinksPref()` / `ppDialog(title, html, wire)` | 95 - 115 | Toasts, the "add file = links" preference, dialog shell. |
| `barHTML()` | 118 - 130 | Paper folders · Find PDFs · Export .bib · Export cited .bib (when a note is open) · add file = links · Drive/Local status. |
| `entryStatusHTML(entry)` | 133 - 144 | Status chips next to the key, colour **and** text: Drive (green, cloud) / Local (blue, laptop) / Missing (red, warning) / None (grey). |
| `entryPrimaryHTML(entry)` / `entryMenuItems(entry, ctx)` | 148 - 179 | One main button: **Open PDF ▾** (linked or found → `PdfViewMenuItems`: Beside the note · Floating window · New tab · Download), **Add PDF ▾** (Link from Drive / Upload; Drive active), or **Open DOI / Open link**. ⋯ items, first for every entry that has them: **Open DOI (10.…)** (`doi = {…}` → `https://doi.org/…`) and **Open link** (`url` / `link = {…}`), then (Drive active) Link/Change PDF, Upload PDF, Unlink PDF. |
| `runEntryAction(act, entry, ctx)` / `wire(ctx)` | 181 - 250 | Click handling (open, link, unlink, upload; bar buttons; export). |
| `refreshBar(ctx)` / `onOpen(ctx)` | 252 - 268 | Local folder state + PDF list, Drive missing checks (forced), redraw. |
| `RegisterCitePreviewExtension({ html, onClick })` | 274 - 293 | Cite popup line: **PDF · Beside note · Floating · New tab · Download** (→ `OpenPdfViewer`) when the entry has a PDF here, or "The linked PDF is missing from Google Drive". |
| `ShowPaperFoldersDialog(ctx)` | 297 - 343 | Drive folders (add with the picker, edit labels, remove) and the local folder (choose, allow, rescan, change, disconnect). |
| `ShowUploadDialog(entry, ctx)` | 346 - 394 | Choose a local PDF → paper folder or a sub-folder (picker) → upload as the scheme's name → link. |
| `ShowFindPdfsDialog(ctx, { searchDrive })` | 401 - 462 | Suggestions (local + Drive after "Search Google Drive too"), nothing ticked by default, "Link ticked". |

**08_PDF_Viewer.js** — injects `#pdf-viewer-styles`. Reading a paper inside TeXidian. Drive PDFs: the copy stored in this browser (`N_PDF_Reader/03_Pdf_Cache.js`, IndexedDB) first — instant and offline — else downloaded with the Drive API (`ReadDriveFileBlob`, `drive.file`) and stored; when online, a stored copy is checked in the background against Drive's `modifiedTime` and replaced when Drive has a newer version (the PDF in Drive is never changed). Local PDFs come from the local paper folder. Shown in **TeXidian's own reader** (`N_PDF_Reader/05_Pdf_Reader.js` + the tools of `06_Pdf_Reader_Tools.js`: select → copy link / highlight, snip); **New tab** keeps the browser's own PDF viewer (blob URL). **Beside the note:** a panel docked on the right below the header (`body.tix-pdf-docked` pads `#root`, so the note shrinks and stays usable; the floating toolbar re-centres), resizable by its left edge (width in `localStorage` `tixidian-pdf-panel-width`). **Floating window:** draggable by its header, resizable from the corner, like a `[[ ]]` preview. Header: swap dock/window (keeps the page), new tab, download, close (Esc closes the top viewer, after the reader's own menus). `opts.target = { page, rects, annId }` (a link from a note) scrolls there and outlines the boxes; when the same paper is already open in that view, it only moves there (no reload). If the PDF cannot be loaded or read, the panel shows a short message and **Open in new tab** (Drive page / DOI / link) — never a blank panel. A closed panel frees its reader (`panel._pdfReader.destroy()`). z-index 97 (above the page, below menus 150 and modals 200).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | `OpenPdfViewer()`, `showPdfFailure()` |
| `../04_Icons.js` | `Icon` | header buttons, menu items |
| `../03_Library.js` | `bibDisplayText` | `entryLabel()`, panel title |
| `../H_Google_Drive/03_Drive_Files.js` | `ReadDriveFileBlob`, `GetDriveFileInfo` | `LoadEntryPdf()`, `refreshStoredDrivePdf()` |
| `./04_Drive_PDF_Link.js` | `DrivePdfViewUrl`, `KnownDrivePdfStatus` | `CanViewEntryPdf()`, `fallbackUrl()` |
| `./03_Local_PDF_Folder.js` | `ResolveLocalPdf`, `ReadLocalPdfFile`, `PeekLocalPdf` | `CanViewEntryPdf()`, `LoadEntryPdf()` |
| `./02_Paper_Folders.js` | `GetLocalPaperFolderHandle` | `LoadEntryPdf()` |
| `./05_PDF_Open.js` | `IsDriveActive`, `OpenEntryPaper` | `CanViewEntryPdf()`, `LoadEntryPdf()`, tab fallback |
| `./01_Paper_Name.js` | `PaperFileName` | download name |
| `../N_PDF_Reader/03_Pdf_Cache.js` | `PdfCacheGet`, `PdfCachePut`, `PdfCacheHas` | `LoadEntryPdf()`, `refreshStoredDrivePdf()`, `CanViewEntryPdf()` |
| `../N_PDF_Reader/05_Pdf_Reader.js` | `CreatePdfReader` | `OpenPdfViewer()` |
| `../N_PDF_Reader/06_Pdf_Reader_Tools.js` | `AttachPdfReaderTools` | `OpenPdfViewer()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `PDF_PANEL_WIDTH_KEY` / `pdfBlobCache` / styles | 32 - 65 | Remembered panel width; loaded PDFs by cite key (`{ url, name, kind, blob }`, one load per session); the injected styles. |
| `entryLabel(entry)` | 67 - 70 | "Surname Year" for the panel header. |
| `CanViewEntryPdf(entry, { localFolderConnected })` | 73 - 78 | True when a PDF can be shown here: a Drive link (Drive active, not missing), a stored copy of the Drive PDF (offline too), or a local-folder file. |
| `LoadEntryPdf(entry)` | 85 - 124 | `{ url, name, kind: 'drive' \| 'local', blob }` — stored Drive copy, then Drive download (stored afterwards, with its `modifiedTime`), then the local folder; throws a readable error. |
| `refreshStoredDrivePdf(entry, storedModified)` | 127 - 137 | Background: Drive's `modifiedTime` differs → download again and replace the stored copy (next open shows it). Offline / signed out: keeps the stored copy. |
| `downloadUrl(url, name)` / `fallbackUrl(entry)` | 139 - 150 | Save the PDF as `PaperFileName(entry)`; Drive page / DOI / URL for "Open in new tab". |
| `removePdfPanel(panel)` / `ClosePdfViewer(which)` | 153 - 166 | Remove a panel and free its reader; close the docked panel, the window, or both. |
| `makeWindowDraggable(panel)` / `makeDockResizable(panel)` | 168 - 202 | Drag the window by its header; drag the docked panel's edge (width saved). |
| `OpenPdfViewer(entry, view, { target })` | 209 - 294 | `view` = `'beside' \| 'window' \| 'tab' \| 'download'`. Tab/download open the blob in a tab opened inside the click (pop-up blockers), falling back to `OpenEntryPaper`. Beside/window: reader + tools, then `reader.goTo(target)`. Returns the view used or `'fallback'`. |
| `showPdfFailure(panel, body, entry, err)` | 296 - 303 | The short message + **Open in new tab** (also when PDF.js cannot read the file). |
| `PdfViewMenuItems(entry)` / `closeLibraryIfOpen()` | 306 - 319 | The four menu items of the Library's **Open PDF ▾** (choosing one closes the Library). |

## K_References

The **References** section at the end of every note that cites library entries. Not a block: it is rebuilt from the note's `\cite{}` keys on every render and while typing (500 ms after the last keystroke), lists only papers the note cites, and is part of the study view and the PDF export. **One citation style drives both** the in-text badges and the list (`NotesState.citationStyle`): numeric → IEEE-like in cited order (`[1] A. Ask and S. Forest, "Title," *Journal*, vol. 30, 2018. doi: …`); author–year / author–title → APA-like, alphabetical (`Ask, A., & Forest, S. (2018). Title. *Journal*, *30*(4), 1–20. https://doi.org/…`). Numeric numbers follow the list order, so `[n]` in the text and the list always agree; citations in callouts, captions and tables count (code / TikZ do not). Keys missing from the library get no number: `[?]` in the text and "`key` — not in the library" in the list.

**Data** (all unsaved until Save, then in the notes file / Diary.json): vault defaults `vaultMeta.referenceSettings` (only fields that differ from `REFERENCE_DEFAULTS`); per note `note.references = { settings: {…overrides}, edits: { lowerKey: text } }` (removed when empty; `sanitizeNote` passes it through). Edits are kept per key while the note no longer cites it, so a re-cited paper comes back with its edited text. Settings: `enabled`, `heading`, `sort` ('style' | 'cited' | 'alpha'), `fontSize` ('small' | 'normal' | 'large'), `spacing` ('compact' | 'normal' | 'relaxed'), `showDoi`, `showUrl`, `showPdf`.

**01_Reference_Format.js** *(no DOM)*

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../03_Library.js` | `FindLibraryEntryByKey`, `bibDisplayText` | `BuildReferenceList()`, name / title cleaning |
| `../02_Utils.js` | `escapeHtml` | `ReferenceMarkupToHtml()` |
| `../Writing_Engine/BibTeX_Parser.js` | `parseBibtex` | `FullReferenceEntry()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `REF_SKIP_BLOCK_TYPES` / `REF_SKIP_KEYS` / `REF_CITE_RE` / `refsBlockStrings(block)` | 22 - 40 | Every string of a block in field order (a callout's title first); code / TikZ / 3D view blocks and ids / SVG / src skipped. |
| `CollectNoteCitations(blocks)` | 46 - 61 | `[{ key (lower case), raw }]` in first-appearance order (`\cite`, `\citet`, `\citep`, optional `[…]`). |
| `refsSplitName(raw)` / `refsInitials(first)` / `ReferenceAuthors(entry)` | 66 - 95 | `Last, First` / `First Last` (von/van/de particles kept), `{Organisation}`, "and others" → `{ names, others }`. |
| `refsIeeeAuthors(entry)` / `refsApaAuthors(entry)` / `refsSortKey(entry, key)` | 97 - 123 | "A. Ask, S. Forest, and K. Ammar" (et al. after 6) / "Ask, A., Forest, S., & Ammar, K." / surname-year-title sort key (accents ignored). |
| `refsDoi` / `refsUrl` / `refsPages` / `refsEndDot` / `refsIsBook` / `refsIsInProc` | 127 - 141 | Field helpers (`BibEntryDoi` / `BibEntryLink` of `BibTeX_Parser.js`: DOI without the doi.org prefix, web link from `url` / `link = {…}` / `howpublished`; `1--20` → `1–20`). In the list a DOI shows as `doi: 10.…` (link to `https://doi.org/…`); the web link shows only when the entry has no DOI (books). |
| `FormatReferenceIEEE(entry)` / `FormatReferenceAPA(entry)` | 144 - 192 | Article / proceedings / book text in `*italic*` markup, without label, DOI or URL. |
| `refsFullCache` / `FullReferenceEntry(entry)` | 196 - 217 | The library record keeps few fields (`journal` doubles as booktitle / publisher): parse its `raw` BibTeX for all fields (number, publisher, booktitle, edition …), then the record's own values on top. Cached. |
| `ReferenceMarkupToHtml(text)` / `ReferenceMarkupToText(text)` | 220 - 227 | `*italic*` → `<em>` (escaped) / plain. |
| `BuildReferenceList(blocks, { style, sort, edits })` | 236 - 257 | `[{ key, raw, entry, cited, number, label, generated, text, edited, doi, url }]`; known keys sorted (cited / alphabetical) and numbered 1…n, unknown keys last with label `?`. |
| `ReferenceNumberMap(list)` | 260 - 264 | lower-case key → number (for the badges). |

**02_Reference_Settings.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | every setter (marks unsaved) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `REFERENCE_DEFAULTS` / `REF_FIELD_CHECK` / `refsCleanSettings(obj)` | 16 - 43 | Built-in defaults (References, follow the style, small, normal spacing, DOI / URL / PDF on) and per-field validation. |
| `GetGlobalReferenceSettings()` / `SetGlobalReferenceSettings(patch)` | 46 - 61 | Vault defaults; only non-default fields are stored in `vaultMeta.referenceSettings`. |
| `refsNoteRecord(note, create)` / `refsTidy(note)` | 63 - 79 | `note.references`, created on demand, removed when empty. |
| `GetNoteReferenceOverrides(note)` / `GetNoteReferenceSettings(note)` / `SetNoteReferenceOverrides(note, patch)` / `ClearNoteReferenceOverrides(note)` | 82 - 111 | Per-note overrides (`null` removes one); effective = defaults + overrides. |
| `GetReferenceEdits(note)` / `SetReferenceEdit(note, key, text)` / `ResetReferenceEdit(note, key)` | 114 - 138 | Edited reference texts by lower-case key. |

**03_References_Section.js** — injects `#note-references-styles`; registers a cite-popup extension; a capture `input` listener (window flag `__TIX_REFS_LIVE__`) refreshes the list 500 ms after typing.

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | HTML builders |
| `../03_Library.js` | `GetCitationStyle`, `SetCitationStyle`, `OpenLibraryMenu` | style, the PDF ▾ menu |
| `../04_Icons.js` | `Icon` | buttons |
| `../B_Editor_View/01_Blocks/Text_Block/Cite_Preview.js` | `RegisterCitePreviewExtension`, `hideCitePreview` | "Go to reference" |
| `../J_Paper_PDFs/08_PDF_Viewer.js` | `PdfViewMenuItems`, `CanViewEntryPdf` | PDF ▾ |
| `../J_Paper_PDFs/02_Paper_Folders.js` | `GetLocalPaperFolderState` | local PDFs count as available |
| `./01_Reference_Format.js` | `BuildReferenceList`, `ReferenceNumberMap`, `ReferenceMarkupToHtml`, `ReferenceMarkupToText` | list, numbers |
| `./02_Reference_Settings.js` | all getters / setters | settings panel, Edit / Reset |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `refsLocalFolderConnected` / `refsLocalChecked` / styles | 28 - 93 | Local PDF folder state (checked once); `.tix-refs` styles (numeric grid / APA hanging indent, font size and spacing classes, print hides buttons). |
| `refsSelectorKey(key)` | 95 - 97 | `CSS.escape` for keys in selectors. |
| `ComputeNoteCitationMap(note)` | 103 - 107 | The in-text numbers for a note (list order, known keys only) — used by the editor instead of `computeCitationNumbers`. |
| `GetNoteReferences(note)` | 110 - 115 | Plain data for `TeXidianAPI.getReferences`. |
| `refsItemHtml(item, s, numeric, isEditMode)` | 117 - 135 | One `<li class="tix-ref" data-ref-key>`: label, text, DOI / URL links, "edited", PDF ▾ (when a PDF can be shown), Edit / Reset (edit mode). |
| `RenderNoteReferences(container, note, opts)` / `RefreshNoteReferences(container)` | 143 - 185 | Draws `<section id="note-references">` (skips identical redraws by signature); empty or disabled (reading view) → nothing; disabled in edit mode → a one-line "hidden" header with ⚙. opts: `{ isEditMode, onNumbersChange, onStyleChange, onTypingRefresh }`. |
| `refsWire(container, note, list)` / `refsStartEdit(li, item, note, container)` / `refsAfterChange(container, numbersChanged)` | 187 - 242 | Buttons; inline editor (textarea, Save / Cancel, Esc, Ctrl+Enter; saving the generated text or nothing = Reset). |
| `refsClosePanel()` / `refsPanelOutside(e)` / `OpenReferenceSettings(anchor, container, scope)` | 246 - 314 | ⚙ panel (z 150): scope **All notes (default)** / **This note** (overridden fields marked •, "Use the defaults"); Show, Heading, Style (the vault citation style), Order, Font size, Spacing, DOI / URL / PDF buttons. Changes apply live. |
| `GoToReference(key)` | 319 - 327 | Scrolls to the reference and flashes it. |
| cite-popup extension / `refsTypingTimer` | 329 - 362 | "Go to reference" in the citation card when the note shows that reference; live refresh while typing. |

## L_Callouts

Callouts (block `type: 'block'`, legacy `'theorem'`; fields `env`, `title`, `content` unchanged). **Look:** soft background, optional thin accent bar on the left, the type's SVG symbol, bold **"Theorem 1 (Title)"**; no card border. Content keeps inline math, markdown and `$\cite{}$`. Proof: "Proof." and ∎ at the end. **Types:** Theorem, Lemma, Corollary, Proposition, Definition, Example, Remark (numbered by default), Note, Proof, Tip, Warning, Important, Info (not numbered) + custom types. **Data** (unsaved until Save): vault `vaultMeta.calloutStyles = { accentBar?: false, types: { Name: { light?: { bg?, accent? }, dark?: {…}, icon?, numbered? } }, custom: [{ name, light, dark, icon, numbered }] }` (built-ins store only differences); per note `note.calloutNumbering = { counting, format }` (absent = Shared / 1). Colours are CSS variables on each box, so a theme switch needs no redraw; the PDF export uses the light colours.

**01_Callout_Types.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | `coSaved()`, `coWrite()` |
| `../04_Icons.js` | `CALLOUT_ICON_NAMES` | `coCleanLook()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `coLook(…)` / `BUILTIN_CALLOUT_TYPES` | 17 - 34 | The 13 built-in types: light bg / accent, dark bg / accent, symbol, numbered. Accents pass 4.5:1 on their background in both modes. |
| `CO_HEX` / `coClone` / `coSaved()` / `coCleanLook(look, base)` | 36 - 53 | Validation (#rrggbb, known symbol, boolean) over a base look. |
| `CleanCalloutTypeName(name)` | 56 - 59 | Letters, digits, spaces, `-`, `_`; ≤ 32 characters. |
| `GetCalloutTypes()` / `GetCalloutType(name)` | 65 - 86 | All types in menu order (`{ name, light, dark, icon, numbered, custom, changed }`); unknown names → the Note look (`unknown: true`). |
| `GetCalloutAccentBar()` / `coWrite(mutator)` / `SetCalloutAccentBar(on)` | 89 - 107 | Accent bar setting; one writer that tidies empty parts and calls `SaveNotesState`. |
| `SetCalloutTypeStyle(name, patch)` / `ResetCalloutTypeStyle(name)` | 113 - 146 | Change / reset a type (built-ins store only the differences). |
| `AddCustomCalloutType(name, from)` / `RemoveCustomCalloutType(name)` | 149 - 162 | Custom types (start from another type's look). Removing one leaves its callouts' text and shows them with the Note look. |

**02_Callout_Numbering.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `SaveNotesState` | `SetCalloutNumbering()` |
| `./01_Callout_Types.js` | `GetCalloutType` | `ComputeCalloutNumbers()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `CALLOUT_NUMBERING_DEFAULT` / `CO_COUNTINGS` / `CO_FORMATS` / `activeCalloutNumbers` | 16 - 20 | Shared / numeric; allowed values; the map of the note on screen. |
| `GetCalloutNumbering(note)` / `SetCalloutNumbering(note, patch)` | 22 - 40 | `{ counting: 'none' \| 'shared' \| 'type' \| 'section', format: 'numeric' \| 'alphabetic' \| 'alphabetic_small' \| 'roman' \| 'roman_small' }`; the default is stored as no field. |
| `coRoman(n)` / `coAlpha(n)` / `FormatCalloutNumber(n, format)` | 42 - 61 | 3 → 3 / C / c / III / iii. |
| `coIsCallout(b)` / `ComputeCalloutNumbers(blocks, cfg)` | 63 - 97 | blockId → label in reading order, numbered types only; Per section restarts at each top-level heading and prefixes its number (`2.1`). |
| `SetActiveCalloutNumbers(map)` / `GetCalloutNumberLabel(blockId)` | 100 - 107 | Set by the editor on each render; read by `Block_Block.js`. |

**03_Callout_Render.js** — injects `#tix-callout-styles` (`.tix-callout`, `.has-bar`, `.is-light` / `.is-dark` forced previews, `[data-theme="light"]` and `#tix-print-root` use the light variables).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | head / box |
| `../04_Icons.js` | `Icon` | `CalloutHeadHTML()` |
| `./01_Callout_Types.js` | `GetCalloutType`, `GetCalloutAccentBar` | all |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `CalloutStyleVars(type)` | 39 - 42 | `--co-bg-l / --co-ac-l / --co-bg-d / --co-ac-d` inline variables. |
| `CalloutHeadHTML({ env, title, label })` | 48 - 56 | Symbol + "Theorem 1" + " (Title)"; `env` is a name or a type object. |
| `CalloutBoxHTML({ env, title, label, contentHtml, extraClass, forceMode, type })` | 63 - 70 | The whole box (`data-callout-type`); `type` draws a type object directly (styles page preview); Proof adds ∎. |

**04_Callout_Styles_Page.js** — injects `#callout-styles-page-styles`; `window.OpenCalloutStylesPage`. Opened from a callout's palette button and Numbering → Callout → "Callout styles…".

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | page HTML |
| `../04_Icons.js` | `Icon`, `CALLOUT_ICON_NAMES` | page HTML, symbol grid |
| `./01_Callout_Types.js` | getters / setters | page actions |
| `./03_Callout_Render.js` | `CalloutBoxHTML` | light + dark previews |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `csNotify()` | 79 - 81 | Fires `tix-callout-styles-changed` on `document` (the open note redraws). |
| `csLum(hex)` / `CalloutContrast(a, b)` | 84 - 91 | WCAG contrast; the page shows the accent-on-background ratio and warns under 3:1. |
| `CS_SAMPLE` / `OpenCalloutStylesPage(selected)` | 93 - 181 | Modal (z 200): type list (custom / changed tags, "New type" field), light + dark previews, colour pickers per mode, symbol grid, Numbered, Reset to default / Delete type, Accent bar toggle; Esc / Done closes. Changes apply live. |

## M_Three_View

**3D view blocks** (block `type: 'three'`) — a three.js scene built by the block's JavaScript code. **three.js 0.160.0 + OrbitControls are inside the app** (`01_Three_Lib_Source.js`, generated from the npm package, MIT licence in its header) and start only when a view is Run, so they work offline, from `file://`, `localhost` and the one-file `TeXidian.html`. Code runs **only after a click on Run**. Saved fields (normal block fields, count as unsaved changes): `code`, `width` (10–100 %), `height` (px, 120–1200, default 400), `snapshot` (`asset:<hash>`, stored once like images — `ForEachBlockImageField` knows it), `camera` (`{ position, target, zoom }` of the snapshot; a later Run starts from it), `hasBorder`, `caption`, `tag`, `allowNumbering` (3D views are numbered figures like images and TikZ). A note opens with each block's **snapshot picture** (or a "press Run" box); the **PDF prints the snapshot** (buttons hidden; a block without a snapshot prints as one short line). At most 4 live views run at once (the oldest stops); an off-screen view stops drawing; a view whose block left the page is freed (2 s sweep). Errors (syntax or run time) show in red under the view; the rest of the note keeps working. Not yet: a function library / Examples menu (to be discussed), loading data files.

**00_Three_Defaults.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(None)* | — | — |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `THREE_DEFAULT_HEIGHT` / `THREE_MIN_HEIGHT` / `THREE_MAX_HEIGHT` | 7 - 9 | 400 / 120 / 1200 px. |
| `THREE_DEFAULT_CODE` | 11 - 21 | A new block's code: a steel-blue cube + axes, with comments. |

**01_Three_Lib_Source.js** — GENERATED; do not edit by hand. Each source is one JSON string on one line with every `<` written as `<` (so it can never close the page's `<script>`, and the bundler's line-based `import`/`export` stripping never touches it). Update steps are in its header.

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `THREE_LIB_VERSION` / `THREE_MODULE_SOURCE` / `THREE_ORBIT_CONTROLS_SOURCE` | 33 - 35 | `'0.160.0'`; `build/three.module.min.js`; `examples/jsm/controls/OrbitControls.js`. |

**02_Three_Loader.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_Three_Lib_Source.js` | `THREE_MODULE_SOURCE`, `THREE_ORBIT_CONTROLS_SOURCE` | `LoadThreeLibrary()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `threeLibPromise` / `threeBlobUrl(source)` | 11 - 15 | One load per page; text → `blob:` URL. |
| `LoadThreeLibrary()` | 18 - 30 | `{ THREE, OrbitControls }`: `import()` of the three.js Blob URL, then of OrbitControls with its `from 'three'` pointed at that URL. A failed load can be retried. |

**03_Three_Live_View.js** — injects `#three-live-view-styles` (`.three-live-canvas`, `.three-ui-panel`).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./02_Three_Loader.js` | `LoadThreeLibrary` | `StartThreeLiveView()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `THREE_MAX_LIVE_VIEWS` / `THREE_DEFAULT_BACKGROUND` / `threeLiveViews` / `threeSweepTimer` / `ThreeAsyncFunction` / `THREE_CODE_NAMES` | 16 - 25 | 4 views at once; background `#f8fafc`; running views; the code runs as an async function (may `await`) with the names `THREE, OrbitControls, scene, camera, renderer, controls, lights, ui, onFrame, view`. |
| `ensureThreeLiveStyles()` | 27 - 47 | Canvas + control panel CSS (panel: dark glass, top-left, z 2 inside the view). |
| `makeThreeUi(panel)` | 50 - 106 | `ui.slider(label, { min, max, step, value }, fn)` (fn also runs once at start), `ui.checkbox(label, checked, fn)`, `ui.button(label, fn)`, `ui.text(text)` → element. The panel is DOM, so it is never in a snapshot. |
| `threeDisposeScene(scene)` | 108 - 117 | Frees geometries, materials and their textures. |
| `threeSweep()` / `StopAllThreeLiveViews()` | 119 - 130 | Frees views whose block left the page; stop every view. |
| `StartThreeLiveView(host, { code, cameraPose, onError, onStopped })` | 139 - 336 | Makes room (stops the oldest beyond 4), loads three.js, builds renderer (pixel ratio ≤ 2) / scene / camera (45°, at 4,3,6) / OrbitControls (damping) / `lights` group (ambient 0.6 + sun 1.3), runs the code; the code's camera is the Reset pose, a saved `cameraPose` wins at start. ResizeObserver keeps the size; IntersectionObserver pauses drawing off screen; `onFrame(fn(t, dt))` callbacks run each frame. Returns `{ ready, isRunning, getCameraPose, resetView, snapshot, stop }`; `snapshot()` draws one frame at pixel ratio ≥ 2 and returns `{ dataUrl (WebP, PNG fallback), camera, width, height }`; `stop()` frees WebGL (`dispose`, `forceContextLoss`). Clicks inside the view never open the block editor. Errors: `ready` rejects (code error), `onError` (error in a frame). |

**04_Three_Block.js** — injects `#three-block-styles` (stage, buttons over the view, red error box, print rules).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | edit-mode HTML |
| `../B_Editor_View/01_Blocks/Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions` | `renderThreeBlock()` |
| `../B_Editor_View/01_Blocks/Figure_Utils.js` | `applyFigureAttributes`, `formatFigureCaptionText`, `appendFigureCaption` | `renderThreeBlock()` |
| `../B_Editor_View/01_Blocks/Block_Textarea.js` | `createCodeEditor` | `renderThreeBlock()` |
| `../Writing_Engine/Asset_Store.js` | `PutAsset`, `ResolveAssetUrl` | `createThreeStage()` |
| `./03_Three_Live_View.js` | `StartThreeLiveView` | `createThreeStage()` |
| `./05_Three_Tutorial.js` | `OpenThreeTutorialNote` | "Learn three.js" button |
| `./00_Three_Defaults.js` | `THREE_DEFAULT_CODE`, height limits | `renderThreeBlock()`, `clampThreeHeight()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `THREE_SVG` | 23 - 30 | Inline SVG icons (cube, play, stop, camera, reset, book). |
| `ensureThreeBlockStyles()` | 32 - 66 | Stage / buttons / error / flash CSS; `@media print` hides the buttons and the error and shrinks a picture-less block to one line. |
| `clampThreeWidth(v)` / `clampThreeHeight(v)` / `threeErrorText(err)` | 68 - 83 | 10–100 %; 120–1200 px; "TypeError: …". |
| `createThreeStage(block, { getCode, save, width, height, hasBorder })` | 89 - 245 | The picture area of both modes: snapshot `<img>` (its own shape) or a placeholder of the chosen height, with ▶ Run; Run → live view (Snapshot / Reset view / Stop over it). Snapshot → `PutAsset` → `save({ snapshot, camera })`, a white flash and a toast. Returns `{ el, run, stop, isLive, setWidth, setHeight, setBorder, cleanup }`. |
| `renderThreeBlock(block, isEditing, onUpdate, options)` | 247 - 438 | View mode: `<figure>` + stage + caption. Edit mode: header (3D view, Run, Width %, Height px, Border, Learn three.js, block actions), stage, code editor (badge "three.js"), the list of ready names, Allow Numbering / Tag (shared figure namespace) / Caption. `__blockCleanup` stops the live view. |

**05_Three_Tutorial.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | `FindThreeTutorialNote()`, `OpenThreeTutorialNote()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `THREE_TUTORIAL_SLUG` / `THREE_TUTORIAL_TITLE` / `threeTx` | 10 - 14 | `learn-three-js` / "Learn three.js"; lesson text is raw (LaTeX backslashes kept) with `` \` `` → `` ` ``. |
| `THREE_LESSONS` | 16 - 475 | 10 lessons `{ title, text, height, code }`: first object; shapes / position / rotation / scale; materials and light; arrows, lines, grid, text labels (beam diagram); sliders and check boxes; animation (mass on a spring); cantilever bending (deformed vertices, stress colours); torsion (twisted bar, helices, τ ∝ r); simple shear; grains (Voronoi voxels, InstancedMesh, cut, boundaries). |
| `THREE_TUTORIAL_INTRO` / `THREE_TUTORIAL_CHEATSHEET` | 477 - 503 | How the block works + the ready names; a one-page summary. |
| `threeTutorialIdCounter` / `threeTutorialBlockId()` | 505 - 509 | Unique block ids. |
| `BuildThreeTutorialBlocks()` | 512 - 527 | Intro, then heading + text + 3D view block per lesson, then the cheat sheet. |
| `FindThreeTutorialNote()` | 529 - 531 | By slug or title. |
| `OpenThreeTutorialNote()` | 534 - 560 | Opens it; adds it first (folder "Tutorials", unsaved until Save) when missing. Afterwards it is an ordinary note. |

## N_PDF_Reader

**Links into papers, highlights and snips** (like Obsidian's PDF++). TeXidian reads PDFs with its own reader built on **PDF.js 4.10.38** (Mozilla, Apache 2.0), stored inside the app (`01_PdfJs_Source.js`) and started only when a PDF is opened, so it works offline, from `file://`, `localhost` and the one-file `TeXidian.html`. Used by both the docked panel and the floating window of `J_Paper_PDFs/08_PDF_Viewer.js`; "New tab" keeps the browser's viewer.

* **Link to lines:** select text → small bar → **Copy link** (or ▾ to pick the look: `"Quote" — Smith 2021, p. 5`, `Smith 2021, p. 5`, `"Quote"`; the pick becomes the default) or a colour dot (yellow / green / blue / red — copies the link and keeps a coloured highlight). Paste into a note: `\href{pdf:<bibkey>#<annId>}{text}` — works as plain text (no `$…$`). Clicking it opens the paper (floating window by default, or the side panel — ⋯ menu) at that page with the lines outlined until the next click in the PDF.
* **Snip:** **Snip** button → drag a box on a page → **Insert into note** (image block after the block last clicked in the open note, else at the end) or **Copy** (block clipboard; Ctrl+V in a note). The picture is drawn from the PDF at ~1600 px wide (WebP/PNG) into the asset store; the block has `pdfLink: { id }` and caption "Smith 2021, p. 5". Clicking the caption, the image (reading mode) or the corner **Open in PDF** button opens the paper at the outlined area.
* **Click a coloured highlight:** Copy link (any look), another colour, remove the colour (links keep working).
* **Data** (saved in the notes data, never in the PDF): `vaultMeta.pdfAnnotations = [{ id, key, kind: 'text'|'area', page, rects: [{ p, x, y, w, h }] (page fractions 0–1, top-left), text, color, created }]`, `vaultMeta.pdfLinkSettings = { style, openIn }`. Each counts as an unsaved change (`00_State.js libraryFingerprints`). A link stores the BibTeX key, so renaming / moving / re-linking the PDF never breaks it; a removed annotation opens the paper at page 1 with a message.
* **Speed:** worker thread; only pages near the view are drawn (others freed beyond 6 pages); canvas ≤ 16 M pixels, pixel ratio ≤ 2; zoom re-draws after 160 ms; the first page of the 40-page test PDF shows in about 0.2–0.7 s.

**01_PdfJs_Source.js** — GENERATED; do not edit by hand (steps in its header). `PDFJS_VERSION` / `PDFJS_MAIN_SOURCE` (`build/pdf.min.mjs`) / `PDFJS_WORKER_SOURCE` (`build/pdf.worker.min.mjs` with its last line `export{X as WorkerMessageHandler};` turned into `globalThis.pdfjsWorker={WorkerMessageHandler:X};`, so it runs as a classic worker). One JSON string per line with every `<` written as `<`.

**02_PdfJs_Loader.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_PdfJs_Source.js` | `PDFJS_MAIN_SOURCE`, `PDFJS_WORKER_SOURCE` | `LoadPdfJs()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `pdfjsLibPromise` / `pdfjsBlobUrl(source)` | 12 - 16 | One load per page; text → `blob:` URL. |
| `startPdfWorker(url)` | 19 - 36 | Classic `Worker` from the Blob URL; resolves with it after its first message ("ready"), or `null` on error / 15 s. (File:// pages refuse module workers from blob URLs.) |
| `loadPdfWorkerOnPage(url)` | 39 - 48 | No worker: the worker code as a `<script>` on the page (sets `globalThis.pdfjsWorker`; PDF.js then reads on the page, slower). |
| `LoadPdfJs()` | 51 - 66 | `import()` of the library + start of the worker in parallel; `GlobalWorkerOptions.workerPort` = the worker. A failed load can be retried. |
| `OpenPdfDocument(bytes)` | 72 - 77 | `getDocument({ data: copy, isEvalSupported: false, useSystemFonts: true })`. |

**03_Pdf_Cache.js** — IndexedDB `tixidian-pdf-cache`, store `pdfs` (key `driveId`): `{ driveId, data: Blob, name, modifiedTime, size, savedAt, usedAt }`. Not in `Diary.json` / the HTML file.

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `PDF_CACHE_LIMIT_BYTES` / db names / `pdfCacheKnown` | 10 - 15 | 500 MB; in-memory index (no bytes). |
| `pdfCacheDb()` / `pdfCacheTx(mode, fn)` / `pdfCacheReq(req)` | 17 - 47 | Open the database once; transaction / request helpers. |
| `LoadPdfCacheIndex()` | 50 - 63 | Reads the list of stored copies once (run at module load). |
| `PdfCacheHas(driveId)` | 67 - 69 | Sync check (used by `CanViewEntryPdf`). |
| `PdfCacheGet(driveId)` | 72 - 86 | `{ blob, name, modifiedTime, size }` or `null`; marks the copy as just used. |
| `PdfCachePut(driveId, blob, { name, modifiedTime })` / `prunePdfCache()` | 89 - 116 | Store / replace, then drop the least recently used copies above the limit. A refused write is ignored (the PDF still opens). |
| `ClearPdfCache()` / `GetPdfCacheStats()` | 119 - 130 | "Clear stored PDFs"; `{ count, bytes, limit }`. |

**04_Pdf_Annotations.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../00_State.js` | `NotesState`, `SaveNotesState` | every change |
| `../03_Library.js` | `FindLibraryEntryByKey`, `bibDisplayText` | `PdfEntryShortLabel()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `PDF_HIGHLIGHT_COLORS` / `PDF_LINK_STYLES` / `PDF_LINK_SCHEME` / `PDF_QUOTE_MAX` | 17 - 29 | 4 colours (`fill` for the PDF, `solid` for the dots); the 3 link looks; `'pdf:'`; quotes cut at 140 characters. |
| `pdfMeta()` / `GetPdfAnnotations()` / `GetPdfAnnotation(id)` / `PdfAnnotationsForKey(key)` | 31 - 51 | The live list in `vaultMeta`; by id; one paper's (key in any letter case). |
| `pdfCleanRects(rects)` / `AddPdfAnnotation({ key, kind, rects, text, color })` | 53 - 77 | Boxes rounded to 4 decimals and clamped to 0–1; a new `pa_…` annotation (saved). |
| `SetPdfAnnotationColor(id, color)` / `RemovePdfAnnotation(id)` | 80 - 96 | Colour or `null`; remove. |
| `GetPdfLinkSettings()` / `SetPdfLinkSettings(patch)` | 98 - 114 | `{ style: 'quote-cite' \| 'cite' \| 'quote', openIn: 'window' \| 'beside' }`. |
| `PdfEntryShortLabel(entryOrKey)` / `PdfAnnotationCitation(ann)` | 117 - 131 | "Smith 2021"; "Smith 2021, p. 5" / "pp. 5–6". |
| `pdfLinkSafe(text)` / `pdfShortQuote(text)` / `PdfLinkMarkup(ann, style)` | 134 - 155 | Text safe inside `\href{…}{…}` (no braces, `\` → `/`, `$` → `S`); the pasted `\href{pdf:key#id}{display}` with curly quotes. |
| `ParsePdfLinkUrl(url)` | 158 - 161 | `{ key, id }` from `pdf:key#id`. |

**05_Pdf_Reader.js** — injects `#pdf-reader-styles` (`.pr-*` classes, the PDF.js text-layer CSS).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./02_PdfJs_Loader.js` | `LoadPdfJs`, `OpenPdfDocument` | `CreatePdfReader()` |
| `./04_Pdf_Annotations.js` | `PdfAnnotationsForKey`, `PDF_HIGHLIGHT_COLORS` | `drawHighlights()` |
| `../04_Icons.js` | `Icon` | toolbar |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `PR_CSS_UNITS` / `PR_ZOOM_STEPS` / `PR_RENDER_MARGIN` / `PR_KEEP_PAGES` / `PR_MAX_CANVAS_PIXELS` | 18 - 22 | 96/72; zoom steps; draw pages within 900 px of the view; free pages more than 6 away; 16 M pixels per canvas. |
| `ensurePdfReaderStyles()` / `prSetPageSize(p, scale)` | 24 - 83 | Styles; page box size + the text-layer CSS variables. |
| `CreatePdfReader(host, { entry, bytes, onReady, onError })` | 90 - 554 | Returns the reader at once: `{ el, entry, doc, lib, scale, pages, scrollEl, pagesEl, barTools, ready, onPageRendered, pageAt, currentPage, goTo, setScale, refreshHighlights, clearTarget, renderRegion, destroy }`. Toolbar: previous / page number / next, zoom − (fit) +, Find (Enter / Shift+Enter), tool slot. Inside: `currentPage` / `fitScale` / `updateZoomLabel` (160 - 179); `renderPage` (canvas + text layer, cancellable, `'ok' \| 'stale' \| 'error'`), `freePage`, `pumpQueue` (nearest visible page first, one at a time), `onIntersect` (182 - 270); `drawHighlights` / `refreshHighlights` (coloured boxes + the outlined link target, 273 - 304); `setScale` / `zoomStep` (keeps the reading position; Ctrl+wheel) / `goTo({ page, rects, annId })` (first box at 30 % from the top) (307 - 358); find: `pageText` / `runFind` / `markFindHits` (361 - 438); `renderRegion(n, frac, width)` → data URL of a page area (snips, 446 - 466); `destroy()` (468 - 475); events (477 - 516); open (`ready`, 518 - 552): page sizes from page 1 (others fixed when drawn), observers. |

**06_Pdf_Reader_Tools.js** — injects `#pdf-tools-styles` (`.pr-float` bars, `.pr-menu`, snip layer).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | bars and menus |
| `../00_State.js` | `NotesState` | `insertSnipIntoNote()`, `copySnip()` |
| `../Writing_Engine/Asset_Store.js` | `PutAsset` | `makeSnipBlock()` |
| `../Writing_Engine/Block_Engine.js` | `createNewBlock` | `makeSnipBlock()` |
| `../G_Automation/02_Image_Insert.js` | `InsertApiBlocks` | `insertSnipIntoNote()` |
| `../E_Note_Ops/07_Block_Clipboard.js` | `SetBlockClipboard`, `WriteSystemClipboardText` | `copySnip()`, `pdfCopyText()` |
| `./04_Pdf_Annotations.js` | `AddPdfAnnotation`, `SetPdfAnnotationColor`, `PdfAnnotationsForKey`, `PdfLinkMarkup`, `PdfAnnotationCitation`, `GetPdfLinkSettings`, `SetPdfLinkSettings`, `PDF_HIGHLIGHT_COLORS`, `PDF_LINK_STYLES` | all tools |
| `./03_Pdf_Cache.js` | `ClearPdfCache`, `GetPdfCacheStats` | `openSettingsMenu()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `pdfLastBlock` + document listeners | 26 - 35 | The block last clicked / focused in the open note (where a snip goes). |
| `CurrentNoteIdFromHash()` | 38 - 41 | The open note's id from `#Notes?id=…` ('' on the card view). |
| `ensurePdfToolStyles()` / `pdfToast()` / `pdfCopyText()` | 43 - 80 | Styles; toasts (`window.ShowStructureToast`); clipboard write. |
| `pdfSelectionRects(reader, range)` | 83 - 121 | The selected text's boxes per page, in page fractions, merged into one box per line. |
| `insertSnipIntoNote(block)` | 124 - 137 | `InsertApiBlocks` after the last-clicked block (or at the end), then scrolls to it. |
| `AttachPdfReaderTools(reader, { entry })` | 140 - 459 | Snip + ⋯ buttons in `reader.barTools`; `copyLink` / `styleMenu` (176 - 199); `showSelectionBar` — one annotation per selection, made on the first action; the selection is cleared after copying (205 - 238); `highlightAt` / `showHighlightBar` (241 - 299); mouse handling: mouseup with a selection → selection bar, without → highlight bar; `setSnip` (drag a box within one page; Esc cancels), `makeSnipBlock` (`renderRegion` → `PutAsset` → area annotation → image block with `pdfLink`), `showSnipBar` (Insert into note / Copy / Cancel), `copySnip` (302 - 409); `openSettingsMenu` — link look, where links open, this paper's count, stored Drive PDFs + **Clear stored PDFs** (412 - 442); Esc closes bars / menus / snip before the viewer. Returns `{ setSnip, closeFloat }`. |

**07_Pdf_Links.js** — injects `#pdf-link-styles` (`.live-pdflink`, `.pdf-linked-caption`, `.pdf-open-btn`; hidden / plain in print). Sets `window.TeXidianOpenPdfLink` and `window.TeXidianDecoratePdfImage` (globals, so the editor files need no import — avoids an import loop).

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | `DecoratePdfImage()` |
| `../03_Library.js` | `FindLibraryEntryByKey` | `OpenPdfLink()` |
| `../J_Paper_PDFs/08_PDF_Viewer.js` | `OpenPdfViewer` | `OpenPdfLink()` |
| `./04_Pdf_Annotations.js` | `GetPdfAnnotation`, `GetPdfLinkSettings`, `ParsePdfLinkUrl`, `PdfAnnotationCitation` | both |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `pdfLinkToast(message)` | 17 - 19 | Warning toast. |
| `OpenPdfLink(urlOrRef, { view })` | 22 - 35 | `pdf:key#id` or `{ key, id }` → `OpenPdfViewer(entry, view \|\| setting, { target })`. Paper missing from the Library: message; annotation removed: message + page 1. |
| `DecoratePdfImage(figureEl, block, options)` | 38 - 67 | Caption → link, image clickable unless `options.isEditMode`, corner **Open in PDF** button (shown on hover; always on touch screens). |

## A_Notes_Card_View
**01_Navbar.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_Navbar/01_Card_View_Toggle.js` | `GetViewToggleHTML`, `InitViewToggle` | `GetNavbarHTML()`, `InitNavbar()` |
| `./01_Navbar/02_Group_Filter.js` | `GetGroupFilterHTML`, `InitGroupFilter` | `GetNavbarHTML()`, `InitNavbar()` |
| `./01_Navbar/03_Search_Bar.js` | `GetSearchBarHTML`, `InitSearchBar` | `GetNavbarHTML()`, `InitNavbar()` |
| `./01_Navbar/04_Graph_Toggle.js` | `GetGraphToggleHTML`, `InitGraphToggleLogic` | `GetNavbarHTML()`, `InitNavbar()` |
| `./01_Navbar/05_Delete_Button.js` | `GetDeleteButtonHTML`, `InitDeleteButton` | `GetNavbarHTML()`, `InitNavbar()` |
| `./01_Navbar/06_Add_Edit_Button.js` | `GetAddNoteButtonHTML`, `InitAddNoteButton` | `GetNavbarHTML()`, `InitNavbar()` |
| `./01_Navbar/07_Library_Button.js` | `GetLibraryButtonHTML`, `InitLibraryButton` | `GetNavbarHTML()`, `InitNavbar()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetNavbarHTML(isGraphActive = false)` | 10 - 570 | Assembles the complete notes toolbar: a fixed header-docked wrapper (`--notes-header-height` offset, blurred backdrop) containing the neon green gradient command bar with left/center/right zones hosting the View Toggle, Folder Filter, Search Bar, Graph Toggle, Delete, BibTeX Library, and Add Note controls, plus all responsive styling and per-child button overrides. |
| `InitNavbar(state, callbacks)` | 573 - 604 | Initializes all toolbar subcomponents and binds their action callbacks (onViewChange, onGroupSelect, onOrderUpdate, onSearch, onDeleteSelected, onAddClick, onLibraryClick). |

**02_Notes_Card.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../00_State.js` | `SaveNotesState` | `CreateCardElement()` |
| `../02_Utils.js` | `escapeHtml`, `toggleTaskInRawText`, `getNoteRawDescription`, `formatNoteProperties` | `CreateCardElement()`, `RenderNotesGrid()` |
| `./01_Navbar/01_Card_View_Toggle.js` | `GetCurrentView` | `RenderNotesGrid()` |
| `./01_Navbar/02_Group_Filter.js` | `GetActiveGroup` | `RenderNotesGrid()` |
| `./01_Navbar/03_Search_Bar.js` | `GetSearchQuery`, `FilterNotesByQuery` | `RenderNotesGrid()` |
| `./01_Navbar/05_Delete_Button.js` | `DeleteNoteById`, `GetSelectedNoteIds`, `ToggleNoteSelection` | `CreateCardElement()`, `RenderNotesGrid()` |
| `./01_Navbar/06_Add_Edit_Button.js` | `OpenNoteModal` | `CreateCardElement()` |
| `../E_Note_Ops/05_Note_Menu.js` | `OpenNoteActionsMenu` | `CreateCardElement()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetNotesCardsContainerStyles()` | 12 - 531 | Returns complete responsive stylesheet for card grid containers, group sections (with collapse chevron animation), section headers, card items, hover animations, and empty state. |
| `GetNotesCardsContainerHTML()` | 534 - 539 | Injects cards stylesheet and returns the #notes-cards-container mounting element. |
| `CreateCardElement(note, options)` | 542 - 682 | Creates an interactive note card DOM element with title, selection checkbox, edit (carrying `data-note-id` for the modal's delegated handler)/delete buttons, Obsidian-style typed properties block, tags, task-checkbox syncing, and navigation to LaTeX editor. The action row has a "⋯" (`.more-btn`) button opening `OpenNoteActionsMenu` (Duplicate · Move to folder… · Merge into note…). |
| `getNotesCollapsedGroups()` / `saveNotesCollapsedGroups(list)` | 687 - 702 | localStorage read/write of the collapsed group-section list (`Notes_Collapsed_Groups`). |
| `toggleGroupCollapsed(groupName, isCollapsed)` | 704 - 713 | Adds/removes a group from the persisted collapsed set. |
| `RenderNotesGrid(container, state)` | 716 - 840 | Groups notes by folder (section order follows `state.folders`, alphabetical fallback), applies search and view filters, renders collapsible group sections (click/Enter toggles collapse; collapsed state persisted per group and auto-expanded while searching) with count badges, and mounts cards into grid or list layouts with empty state handling. |

**A_Notes_Card_View.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_Navbar.js` | `GetNavbarHTML`, `InitNavbar` | `RenderNotesCardView()`, Re-exported |
| `./02_Notes_Card.js` | `GetNotesCardsContainerHTML`, `RenderNotesGrid` | `RenderNotesCardView()`, Re-exported |
| `./01_Navbar/06_Add_Edit_Button.js` | `GetNoteModalHTML`, `OpenNoteModal`, `CloseNoteModal`, `InitNoteModal` | `RenderNotesCardView()`, Re-exported |
| `./01_Navbar/05_Delete_Button.js` | `DeleteNoteById`, `DeleteSelectedNotes`, `ClearSelectedNotes`, `GetSelectedNoteIds` | Re-exported |
| `../03_Library.js` | `OpenLibraryModal` | `RenderNotesCardView()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetNotesCardViewHTML()` | 34 - 39 | Returns HTML skeleton mounting points for the navbar (#navbar-mount) and cards container (#cards-mount). |
| `RenderNotesCardView(mainContainer, state)` | 42 - 104 | Master entry point for Card View; mounts toolbar and cards container, initializes modal dialog, wires toolbar controls including Library modal with auto-refresh callback, and coordinates reactive card deck rendering. |

## A_Notes_Card_View/01_Navbar
**01_Card_View_Toggle.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetCurrentView()` | 4 - 6 | Returns active card layout view mode ('Grid_Card_View' or 'List_Card_View'), initialized once from localStorage. |
| `GetGridCardViewStyles()` / `GetListCardViewStyles()` | 9 - 16 | Backward-compatibility stubs returning empty strings (grid/list styling now lives in `GetNotesCardsContainerStyles()`); still invoked by `GetViewToggleHTML()`. |
| `GetViewToggleHTML()` | 19 - 100 | Renders toolbar toggle button markup with adaptive SVG icons (Grid vs List) and embeds the toggle button's responsive stylesheets. |
| `InitViewToggle(onViewChange)` | 103 - 146 | Attaches click listener to toggle between grid and list modes, persists setting to localStorage, toggles DOM classes on .notes-grid, and triggers callback. |

**02_Group_Filter.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../00_State.js` | `SaveNotesState` | `RenderGroupsDropdownGrid()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetActiveGroup()` | 15 - 17 | Returns the currently selected folder/group filter name (defaults to 'ALL'). |
| `SetActiveGroup(grp)` | 20 - 24 | Updates in-memory active group filter and synchronizes the navbar button's text label. |
| `GetGroupFilterHTML()` | 27 - 333 | Returns HTML markup and responsive styling for the folder dropdown selector button and popup menu container. |
| `ComputeUniformTileWidth(groups)` | 336 - 344 | Computes uniform pixel width for folder dropdown grid tiles based on the longest folder label. |
| `GetMaxPossibleColumns(tileWidth)` | 347 - 353 | Determines maximum allowable dropdown grid columns that fit within the available viewport width. |
| `RenderGroupsDropdownGrid(state, onGroupSelect, onOrderUpdate)` | 356 - 472 | Renders interactive folder tiles with drag-and-drop handles, live FLIP animation, column count controls, and note count badges. |
| `InitGroupFilter(state, onGroupSelect, onOrderUpdate)` | 475 - 546 | Attaches click handlers for dropdown toggle, outside click dismissal, drag reordering persistence via SaveNotesState(), column adjustment, and window resize listeners. |

**03_Search_Bar.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetSearchQuery()` | 5 - 7 | Returns the active raw search input query string. |
| `FilterNotesByQuery(notes, query)` | 10 - 31 | Performs comprehensive search filtering across title, folder, tags, markdown description, and block contents. |
| `GetSearchBarHTML()` | 34 - 139 | Returns search input field markup with embedded magnifying glass SVG and clear ('x') button. |
| `InitSearchBar(onSearch)` | 142 - 185 | Attaches input listener with 180ms debouncing, Escape key shortcut to clear and blur, and clear button click handling. |

**04_Graph_Toggle.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetGraphToggleHTML(isGraphActive = false)` | 6 - 78 | Returns HTML markup and styling for the knowledge graph view SVG icon button with active highlight state. |
| `InitGraphToggleLogic()` | 80 - 92 | Attaches click listener to toggle the URL hash route between #Notes and #Notes?view=graph. |

**05_Delete_Button.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../00_State.js` | `NotesState`, `SaveNotesState` | `DeleteNoteById()`, `DeleteSelectedNotes()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetSelectedNoteIds()` | 6 - 8 | Returns the Set of currently selected note IDs. |
| `ClearSelectedNotes()` | 11 - 14 | Empties note selection Set and resets delete button state to disabled. |
| `ToggleNoteSelection(noteId, isChecked)` | 17 - 24 | Adds or removes a note ID from the selection Set and updates toolbar delete button UI and badge count. |
| `UpdateDeleteButtonState()` | 27 - 58 | Toggles disabled attribute, expands label to Delete (N), and displays floating red count pill badge when cards are selected. |
| `DeleteNoteById(delNoteId, onDeleted)` | 61 - 81 | Prompts with permanent deletion confirmation, removes note from state, persists via SaveNotesState(), and executes callback. |
| `DeleteSelectedNotes(onDeleted)` | 84 - 100 | Prompts with batch deletion confirmation showing exact count, removes all selected notes from state, saves, and executes callback. |
| `GetDeleteButtonHTML()` | 103 - 239 | Returns trash button HTML with animated label expansion and floating red notification count badge. |
| `InitDeleteButton(onDeleteCallback)` | 242 - 249 | Attaches click listener to trigger batch deletion of selected notes with warning confirmation. |

**06_Add_Edit_Button.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../00_State.js` | `NotesState`, `SaveNotesState` | `renderFolderComboDropdown()`, `saveNoteFromModal()` |
| `../../02_Utils.js` | `escapeHtml`, `getAvailableFolders` | `renderFolderComboDropdown()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetNoteModalHTML()` | 23 - 412 | Generates modal dialog markup and styles for creating/editing note cards with Title, Groups, Tags and the Obsidian-style Properties list (+ Add Property, typed value controls). |
| `renderFolderComboDropdown(filterText = '')` | 415 - 446 | Renders interactive combo dropdown list for selecting an existing folder (per-item click handlers) or a "Create new folder" placeholder row when the query matches nothing. |
| `renderModalProperties()` | 450 - 480 | Re-renders the modal's property rows from `ModalProperties` (checkbox rows with left tick + task text, typed rows with key input + value host + remove button). |
| `buildPropertyValueControl(p)` | 485 - 512 | Builds the value control matching the property type (checkbox + text, number/date/datetime-local/text inputs). |
| `closePropTypeMenu()` / `openPropTypeMenu(anchorEl, idx)` | 514 - 540 | Viewport-clamped property TYPE menu (all `PROPERTY_TYPES`, active pre-highlighted); picking one re-types the row and re-renders. |
| `collectModalProperties()` | 543 - 560 | Normalizes `ModalProperties` for storage: `automatic` infers number/checkbox/date from the value, number coercion, empties dropped (keyless checkbox rows with text/tick survive). |
| `OpenNoteModal(note = null)` | 563 - 606 | Opens modal prefilled with existing note data (accepts a full note object OR a note ID string; deep-copies `note.properties` into the editable list; stamps `dataset.mode`/`dataset.editingNoteId`/`dataset.origTitle`/`dataset.origFolder` for strict save-side mode detection) or clean blank fields for a new note. |
| `CloseNoteModal()` | 609 - 625 | Hides modal dialog, clears all dataset mode attributes, hides the folder dropdown, cleans up floating text docks, and resets active editing note ID. |
| `saveNoteFromModal()` | 631 - 715 | Persists the modal: validates title, resolves edit mode strictly (dataset mode → target id → "Edit" header text), locates the existing note by ID or original title+folder fallback and updates title/folder/tags/properties in place (never creating a stray note when the target vanished), or unshifts a genuinely new note (with flashcard seed + default autoNumbering); saves via `SaveNotesState()` and fires `OnModalUpdate()`. |
| `InitNoteModal(onUpdate)` | 717 - 823 | Binds ALL modal interactions via document-level DELEGATION (deck re-renders replace the modal DOM — per-element listeners would go stale): save (button + Ctrl+Enter), close, card edit buttons (`data-note-id`), folder combo, Add/Remove Property, type menu, key/value live binding, and note persistence. |
| `GetAddNoteButtonHTML()` | 826 - 893 | Returns primary "+" toolbar button markup with accent glow styling. |
| `InitAddNoteButton(onAddClick)` | 896 - 908 | Attaches click listener to "+" button to trigger note creation modal. |

**07_Library_Button.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../03_Library.js` | `OpenLibraryModal` | `InitLibraryButton()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetLibraryButtonHTML()` | 10 - 55 | Returns HTML markup and responsive styles for the BibTeX Library toolbar button with book SVG icon. |
| `InitLibraryButton(onLibraryClick)` | 57 - 68 | Attaches click listener to open the shared BibTeX Library vault dialog, executing optional custom callback. |

## B_Editor_View
**01_Doc_Header.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../02_Utils.js` | `escapeHtml` | `CreateDocHeader()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `CreateDocHeader(note, { onTitleClick = null } = {})` | 9 - 46 | Renders academic document header showing note title (styled with dynamic note font-family, clickable to open sidebar outline), folder name, and created date. |

**02_Floating_Toolbar.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./02_Sidebar/03_Sidebar_Toggle.js` | `GetSidebarToggleHTML`, `InitSidebarToggleLogic` | `CreateFloatingToolbar()` |
| `./03_Floating_ToolBar/01_Study_View_Toggle.js` | `GetStudyViewToggleHTML`, `InitStudyViewToggleLogic` | `CreateFloatingToolbar()` |
| `./03_Floating_ToolBar/02_Note_Fonts.js` | `GetNoteFontsHTML`, `InitNoteFontsLogic` | `CreateFloatingToolbar()` |
| `./03_Floating_ToolBar/03_Font_Size.js` | `GetFontSizeHTML`, `InitFontSizeLogic` | `CreateFloatingToolbar()` |
| `./03_Floating_ToolBar/04_Macros_Modal.js` | `OpenMacrosModal` | `CreateFloatingToolbar()` |
| `../03_Library.js` | `OpenLibraryModal` | `CreateFloatingToolbar()` |
| `./03_Floating_ToolBar/05_Citation_Style.js` | `GetCitationStyleHTML`, `InitCitationStyleLogic` | `CreateFloatingToolbar()` |
| `./03_Floating_ToolBar/08_Callout_Numbering.js` | `GetCalloutNumberingOptionsHTML`, `InitCalloutNumberingOptions` | `CreateFloatingToolbar()` (Numbering popup → Callout; option `onCalloutNumberingChange`; panel 300 px wide) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureToolbarStyles()` | 28 - 104 | Injects (id-guarded) the toolbar's shared stylesheet: `.nft-icon-btn` icon buttons with per-accent hovers, dividers, font/size popup menus, the Numbering popup panel + `\cite{}`/`\Fig{}` chips + option sections, and display-specific media queries (tablet ≤768px: 30px buttons, tighter gaps; phone ≤520px: 28px buttons, dividers hidden). |
| `CreateFloatingToolbar(options)` | 106 - 337 | Creates the bottom floating dock toolbar as pure SVG icon buttons (no text labels) in fixed order: Back to Notes (dock cleanup + `#Notes` route) → Sidebar toggle → Reading Mode → Macros → Font Family → Font Size → BibTeX Library → Numbering. The Numbering button opens a popup panel ABOVE the bar with three chips — `\cite{}` (citation style options), `\Fig{}` (figure style + captions options) and `\eqref{}` (3-level equation numbering format pickers + composite preview) — each expanding its own option section (mutually exclusive). `onEqStyleChange` drives the equation format (bumps the KaTeX cache + full re-render). All change callbacks trigger the editor's re-render. | Includes the **Export as PDF** button (`.btn-pdf-export`, after Library) → `window.OpenPdfExportDialog(note.id)` (global, to avoid an import cycle with the PDF layout, which draws the note with the editor).
| `CreateInsertToolbar` | 340 - 340 | Backward-compatibility alias of `CreateFloatingToolbar`. |

**03_Study_View.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./04_LaTeX_Editor.js` | `RenderLaTeXEditor` | `renderStudyView()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderStudyView(activeTag = null, targetNoteId = null)` | 8 - 21 | Renders the note in clean, full read-only study mode by delegating to RenderLaTeXEditor with edit mode disabled. |

**04_LaTeX_Editor.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../00_State.js` | `NotesState`, `SaveNotesState`, `flushNotesSave` | `RenderLaTeXEditor()` |
| `../Writing_Engine/Numbering_Engine.js` | `computeHeadingPrefixes`, `computeFigureNumbers`, `computeEquationNumbers`, `computeCitationNumbers` | `RenderLaTeXEditor()` |
| `../Writing_Engine/Math_Renderer.js` | `bumpKatexMacroVersion`, `setActiveNoteContext`, `setActiveFigureTagMap`, `setActiveEquationTagMap`, `setActiveCitationMap` | `RenderLaTeXEditor()` |
| `../Writing_Engine/Block_Engine.js` | `createBlockWithMembers`, `insertBlocksAt`, `BLOCK_DEFINITIONS`, `normalizeOrientationRows`, `GLOBAL_FONT_FAMILIES`, `GLOBAL_FONT_SIZES` | `RenderLaTeXEditor()` (`insertBlock`, `handlePickBlock`) |
| `./01_Blocks/Text_Block/Text_Parser.js` | `getRawOffsetFromPoint`, `placeCaretAtRawOffset` | `RenderLaTeXEditor()` |
| `./02_Sidebar/02_Sidebar_TOC.js` | `CreateSidebarTOC` | `RenderLaTeXEditor()` |
| `./01_Doc_Header.js` | `CreateDocHeader` | `RenderLaTeXEditor()` |
| `./02_Floating_Toolbar.js` | `CreateFloatingToolbar` | `RenderLaTeXEditor()` |
| `./01_Blocks/Block_Item.js` | `CreateBlockItem` | `RenderLaTeXEditor()` |
| `../02_Utils.js` | `escapeHtml` | `RenderLaTeXEditor()` |
| `../Writing_Engine/Tikz_Engine/Tikz_Renderer.js` | `setActiveTikzNoteContext` | `RenderLaTeXEditor()` |
| `../E_Note_Ops/06_Block_Selection.js` | `AttachBlockSelection`, `SetBlockEditorContext`, `ClearBlockEditorContext`, `RefreshBlockSelectionMarks` | `RenderLaTeXEditor()`, `renderBlocks()` |
| `../E_Note_Ops/09_Block_Selection_Bar.js` | *(side-effect import)* | selection bar + clipboard/keyboard wiring |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| callout numbers / styles *(inside `RenderLaTeXEditor`)* | 730 - 732 | Each render sets `SetActiveCalloutNumbers(ComputeCalloutNumbers(blocks, GetCalloutNumbering(note)))` next to the figure / citation maps; the `tix-callout-styles-changed` event (Callout styles page) redraws the note (listener removed in `__editorCleanup`); `onCalloutNumberingChange` from the toolbar redraws. |
| `drawReferences()` *(inside `RenderLaTeXEditor`)* | 503 - 517 | Draws the References section into `refsContainer` (`[data-refs-container]`, after the blocks) on every `renderBlocks()`; in-text citation numbers come from `ComputeNoteCitationMap(note)` (the list's order). Callbacks: numbers changed → bust the KaTeX cache + redraw; style changed from ⚙ → same as `onCiteStyleChange`; typing → refresh the active citation map. |
| `RenderLaTeXEditor(container, noteId, isEditMode = true)` | 32 - 839 | Master LaTeX editor module connecting sidebar outline, document header, reactive block deck, zero-lag in-place block activation/closing, isolated divider insertion, font customizer, and study mode rendering. Computes and distributes figure + equation + citation numbering maps (`computeEquationNumbers` per `note.equationNumbering`, `computeCitationNumbers` for first-appearance `\cite` numbers; activates them via `setActive*` on Math_Renderer), implements the legacy Wrap-Beside pairing pass (a `wrap: true` figure with Fit ≤ 60% consumes the next text/tikz/image block into a side-by-side `.notes-wrap-row`; the toggle UI was removed from TikZ/Image blocks — new layouts use the Multi-Column orientation container, but legacy `wrap: true` notes still render), uses parent-based single-block replacement for nested rows, and drives orientation containers — docked member blocks are skipped from the reading/study flow (`collectDockedIds()`), badged "⧉ docked" in edit view, and undocked automatically when deleted. The floating toolbar's citation-style/library callback (`onCiteStyleChange`) and equation-format callback bump the KaTeX macro version (`bumpKatexMacroVersion`) before re-rendering so in-math badges re-resolve. Click-to-edit captures the click point, computes the raw-text caret offset (`getRawOffsetFromPoint`), and after the in-place edit re-render restores the caret + scroll (`placeCaretAtRawOffset`) so editing continues exactly where clicked. Multi-block selection: in edit mode the blocks container gets `AttachBlockSelection`, every `renderBlocks()` ends with `RefreshBlockSelectionMarks`, and the editor registers `SetBlockEditorContext({ note, container, isEditMode, getActiveIndex, rerender })` (rerender resets the active block); teardown calls `ClearBlockEditorContext`. |

Inside `RenderLaTeXEditor`: `insertBlock(type, level, targetIndex)` (the "Add Block" picker) inserts `createBlockWithMembers(type)` with `insertBlocksAt`, so a new Columns block arrives with its two docked text blocks; `handlePickBlock()` (legacy column picker, currently unreachable — nothing calls `onStartPicking`) docks by adding the id to `members`/`rows`, never to `cols`.

## B_Editor_View/01_Blocks
**Block_Actions.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `getBlockActionsHTML(options)` | 16 - 39 | Returns HTML markup for standard 25x25px block action buttons (Done tick icon, Move Up, Move Down, Copy icon, + Below, Delete trash icon). |
| `initBlockActions(parentEl, handlers)` | 54 - 110 | Attaches event handlers to block action buttons (Done with selection-preserving mousedown, Move Up, Move Down, Copy with selection-preserving mousedown, Insert Below, Delete). |
| `copyBlockTextWithFeedback(textToCopy, btn, fallbackTitle)` | 119 - 158 | Copies text to clipboard using the Clipboard API with textarea fallback and animated visual feedback (green checkmark icon and "Copied!" tooltip for 2 seconds). |

**Block_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../Writing_Engine/Math_Renderer.js` | `formatRichTextWithMath` | `renderBlockBlock()` |
| `../../Writing_Engine/Link_Parser.js` | `parseWikiLinks` | `renderBlockBlock()` |
| `../../Writing_Engine/Highlight_Sync.js` | `attachHighlightSync` | `renderBlockBlock()` |
| `../../02_Utils.js` | `escapeHtml` | `renderBlockBlock()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions` | `renderBlockBlock()` |
| `../../Writing_Engine/Block_History.js` | `attachBlockHistory` | `renderBlockBlock()` |
| `../../L_Callouts/01_Callout_Types.js` | `GetCalloutTypes` | `calloutTypeOptions()` |
| `../../L_Callouts/02_Callout_Numbering.js` | `GetCalloutNumberLabel` | `renderBlockBlock()` |
| `../../L_Callouts/03_Callout_Render.js` | `CalloutBoxHTML` | `renderBlockBlock()` (view + live preview) |
| `../../L_Callouts/04_Callout_Styles_Page.js` | `OpenCalloutStylesPage` | the palette button in the edit row |
| `../../04_Icons.js` | `Icon` | the palette button |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `BLOCK_THEME_STYLES` | 24 - 36 | **Legacy** Tailwind class sets from before `L_Callouts/` (no longer used for drawing; kept as an export). |
| `calloutTypeOptions(env)` | 39 - 43 | `<option>`s for every type (built-in + custom); a stored unknown type stays selectable. |
| `renderBlockBlock(block, isEditing = false, onUpdate = null, allNotes = [], options = {})` | 45 - 187 | **Look (Dec 2026):** `CalloutBoxHTML` — soft background, thin accent bar, SVG symbol, bold "Theorem 1 (Title)" with the number from `GetCalloutNumberLabel(block.id)`; Proof reads "Proof." and ends with ∎. Edit row: type menu + palette button (Callout styles page). Block fields unchanged. Renders callout/theorem blocks in view mode or interactive edit mode with live preview, environment selector, title input, resizable textarea, highlight synchronization, persistent per-block undo/redo history on content and title inputs (survives Done/reopen cycles), and Orientation container support — reading view renders docked member rows via `renderOrientationMemberRows`, edit mode offers a Configure Layout bar opening the Orientation Manager and a "Reset Widths" button to equalize column widths per row. |

**Block_Dispatcher.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Heading_Block.js` | `renderHeadingBlock` | `renderBlockContent()` |
| `./Text_Block.js` | `renderTextBlock` | `renderBlockContent()` |
| `./Equation_Block.js` | `renderEquationBlock` | `renderBlockContent()` |
| `./Tikz_Block.js` | `renderTikzBlock` | `renderBlockContent()` |
| `../../M_Three_View/04_Three_Block.js` | `renderThreeBlock` | `renderBlockContent()` (`'three'`) |
| `./Image_Block.js` | `renderImageBlock` | `renderBlockContent()` |
| `./Table_Block.js` | `renderTableBlock` | `renderBlockContent()` |
| `./Code_Block.js` | `renderCodeBlock` | `renderBlockContent()` |
| `./Block_Block.js` | `renderBlockBlock` | `renderBlockContent()` |
| `./Multi_Column_Block.js` | `renderMultiColumnBlock` | `renderBlockContent()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderBlockContent(block, isEditing = false, onUpdate = null, allNotes = [], options = {})` | 27 - 67 | Central block dispatcher mapping block type to its dedicated renderer (heading, equation, tikz, image, table, code, block, columns, or text). |

**Block_Item.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Block_Dispatcher.js` | `renderBlockContent` | `CreateBlockItem()` |
| `../../I_PDF_Export/05_Block_Breakable.js` | `AttachBreakableToggle` | `CreateBlockItem()` (edit mode: the PDF "Breakable" toggle in the action row) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `CreateBlockItem(options)` | 9 - 125 | Wraps an individual block in an interactive wrapper element handling selection focus, hover borders, multi-column block picker states, and rendering content via renderBlockContent. The click-to-edit handler forwards the click point (`clientX/clientY`) through `onSelect` so the editor can restore the caret at the clicked position; clicks on interactive controls (`button, input, select, textarea, label, a[href], .live-checkbox`) are ignored so task checkboxes and links act in place instead of flipping the block into edit mode; a click that ends a mouse-drag text selection over the block is ignored too, so the selection survives for copying. Forwards `figureInfo`/`eqInfo` plus the full `figureMap`/`eqMap`/`prefixMap` (for container member rendering) and renders a "⧉ docked" badge when `isDocked` is set. |

**Orientation_Modal.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../02_Utils.js` | `escapeHtml` | `OpenOrientationModal()`, chip rendering |
| `../../Writing_Engine/Block_Engine.js` | `normalizeOrientationRows` | `OpenOrientationModal()`, `renderOrientationMemberRows()` |
| `./Block_Dispatcher.js` | `renderBlockContent` | `renderOrientationMemberRows()` |
| `../../00_State.js` | `SaveNotesState` | `renderOrientationMemberRows()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `OpenOrientationModal(containerBlock, note = null, { onCommit = null } = {})` | 92 - 355 | Opens the Orientation Manager dialog: available (undocked) blocks listed by note index with add buttons, layout rows with per-chip reorder (◀ ▶ within row, ▲ ▼ across rows) and remove (un-dock only), add-row support, per-row percentage width controls (`.row-col-pct-input`) with "Equalize" reset button (`.btn-equalize-row`), and Save/Cancel committing `{ members, rows, rowRatios }` back to the container block. Escape/backdrop dismissible. |
| `CloseOrientationModal()` | 357 - 364 | Removes the modal backdrop and its document key listener. |
| `renderOrientationMemberRows(containerBlock, options = {})` | 371 - 492 | Renders a container's member rows in view/study mode — each row rendered with proportional column widths from `rowRatios` (`flex: ${share} ${share} 0%`), interactive draggable column splitters (`.orientation-col-splitter`) allowing live horizontal resizing per row (with double-click reset to equalize), per-member `figureInfo`/`eqInfo`/`prefix` from options, per-member view persistence (task checkboxes) via scoped onUpdate, and depth guard against circular nesting. |

**Block_Textarea.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../Writing_Engine/Block_History.js` | `attachBlockHistory`, `recordBlockSnapshot` | `createBlockTextarea()`, `createCodeEditor()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `createBlockTextarea(options)` | 47 - 106 | Creates and returns a smoothly resizable editor textarea element with soft text-wrapping, input/change/keydown listeners, and per-block undo/redo history attachment. |
| `findFoldableBlocksTikz(text = '')` | 118 - 266 | Parses LaTeX/TikZ code to locate multiline foldable regions — `\begin{env}...\end{env}`, `{...}`, `[...]`, `(...)` — respecting escapes and `%` comments; feeds the code editor's fold gutter. |
| `getFoldedDisplayLine(text, folds, cursorLine)` | 280 - 292 | Computes the collapsed placeholder rendering of folded regions (excluding the line under the caret so the active fold always shows its body). |
| `ensureCodeEditorStyles()` | 332 - 476 | Injects (id-guarded) the full code-editor stylesheet: gutter, fold markers, drawer chrome, sticky-below-header focus mode, pop-out window framing. |
| `createCodeEditor(options)` | 478 - 1189 | Creates an Obsidian/VS-Code grade code editor featuring multi-line Tab/Shift+Tab indentation with immediate undo snapshots, soft-wrapping without horizontal scroll, dynamic line-numbered gutter height synchronization via offscreen measurer, ResizeObserver adaptation, safe non-destructive multiline code folding for TikZ ({...}, [...], (...), \begin...\end), a folded-state Ctrl+C clipboard handler that maps the visible selection back onto the real code (never copies "..." placeholders), drawer collapse toggle, sticky-below-header editing (focus pins the editor under the app header; `overscroll-behavior: contain` keeps the wheel scrolling the code area, not the page), and a detachable writing area ("Pop out" moves gutter+textarea into a browser mini-window via `document.adoptNode` while typing keeps syncing to the main-window preview; Reattach button or popup-close poll restores it). |

**Code_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../Writing_Engine/Code_Highlighter.js` | `highlightCode`, `ensureHighlightJsLoaded` | `renderCodeBlock()` |
| `../../Writing_Engine/Block_History.js` | `attachBlockHistory`, `recordBlockSnapshot` | `renderCodeBlock()` |
| `../../02_Utils.js` | `escapeHtml` | (Unused) |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions`, `copyBlockTextWithFeedback` | `renderCodeBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderCodeBlock(block, isEditing = false, onUpdate = null, options = {})` | 126 - 459 | Renders syntax-highlighted code block with language selection dropdown, custom title input, copy-to-clipboard button, live preview, and Tab/Shift+Tab indentation recorded as immediate undo snapshots. |

**Equation_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../Writing_Engine/Math_Renderer.js` | `renderKatex` | `renderEquationBlock()` |
| `../../Writing_Engine/Highlight_Sync.js` | `attachHighlightSync` | `renderEquationBlock()` |
| `../../../00_Components/06_Color_Selector.js` | `CreateColorSelector` | `renderEquationBlock()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions`, `copyBlockTextWithFeedback` | `renderEquationBlock()` |
| `./Block_Textarea.js` | `createCodeEditor` | `renderEquationBlock()` |
| `../../Writing_Engine/Block_History.js` | `recordBlockSnapshot` | `renderEquationBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderEquationBlock(block, isEditing = false, onUpdate = null, options = {})` | 22 - 40 | Renders standalone centered display LaTeX equation block with live KaTeX preview, alignment selector (left/center/right, `block.align`), `\label{name}` stripping before KaTeX (`\tag` passes through to KaTeX's native renderer for legacy files), label-gated numbering render (unlabeled → plain; single → (N); alignedGroup/memberSegments → (N.x) rows; parts → per-part (N.x) or grouped (N.x.y) rows, each badge carrying a `data-eq-badge` anchor for `\eqref{}` jumps), click-to-jump anchor (`id="eq-<blockId>"` + `data-eq-block-id`), error preview freeze during editing, border toggle, color selector (insertions recorded as immediate undo snapshots), integrated monospace code editor with line numbering, line spacing, AST highlight synchronization, and clipboard copy. |

**Figure_Utils.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../02_Utils.js` | `escapeHtml` | `renderInlineMathCaption()` |
| `../../Writing_Engine/Math_Renderer.js` | `renderKatex` | `renderInlineMathCaption()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `applyFigureAttributes(figureEl, options)` | 19 - 32 | Applies scientific figure attributes (tag, ID, figure number) to a container element for cross-referencing (`data-fig-tag`, `data-fig-num`, `fig-<label\|num>` anchor id). |
| `formatFigureCaptionText(options)` | 44 - 51 | Formats standard scientific caption text: "Fig: X: Caption" or "Fig: X" (styled `label` overrides the numeric `figNumber` for display). |
| `renderInlineMathCaption(text)` | 60 - 70 | Renders caption text as safe HTML with inline math: $...$ segments compile via KaTeX (`renderKatex`), all other text stays HTML-escaped. Shared by Image/TikZ captions and grid cell subcaptions. |
| `appendFigureCaption(figureEl, captionText, extraClass)` | 80 - 87 | Creates and appends a styled <figcaption> element to the figure container if captionText is non-empty; content rendered via `renderInlineMathCaption` so captions support $inline math$. |
| `setupFigureElement` | 90 | Backward-compatibility alias of `applyFigureAttributes`. |
| `getFigureCaptionText(caption, figNumber, allowNumbering)` | 91 - 93 | Convenience alias function for formatFigureCaptionText. |

**Heading_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../02_Utils.js` | `escapeHtml` | `renderHeadingBlock()` |
| `../../Writing_Engine/Math_Renderer.js` | `formatRichTextWithMath` | `renderHeadingBlock()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions` | `renderHeadingBlock()` |
| `../../Writing_Engine/Block_History.js` | `attachBlockHistory` | `renderHeadingBlock()` |
| `../../Writing_Engine/Block_Engine.js` | `normalizeHeadingLevel` | `renderHeadingBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderHeadingBlock(block, isEditing = false, onUpdate = null, options = {})` | 12 - 184 | Renders section heading block (H1, H2, H3; level read through `normalizeHeadingLevel`, so `2` works like `'h2'`) with container anchor ID, dynamic note font-family, proportional font-size scaling, hierarchical numbering prefix, KaTeX inline math rendering, level dropdown, auto-numbering format menu (numeric, roman, alpha, off), persistent per-block undo history on the title input, and anchor ID generation. |

**Image_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../02_Utils.js` | `escapeHtml` | `renderImageBlock()` |
| `./Figure_Utils.js` | `applyFigureAttributes`, `formatFigureCaptionText`, `appendFigureCaption` | `renderImageBlock()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions` | `renderImageBlock()` |
| `../../Writing_Engine/Asset_Store.js` | `PutAsset`, `ResolveAssetUrl` | `renderImageBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `processAndCompressImage(fileOrDataUrl)` | 17 - 66 | Downsamples and compresses raster images (PNG/JPG) using an off-screen canvas, keeping vector SVGs intact. |
| `compressRasterDataUrl(dataUrl, maxDim, quality)` | 68 - 108 | Images over 1600 px or ~320 KB are redrawn on a canvas (max 1600 px) and encoded as WebP when the browser can (keeps transparency), else JPEG; PNG sources also try lossless PNG; the smallest result wins. |
| `renderImageBlock(block, isEditing = false, onUpdate = null, options = {})` | 110 - 1097 | New images (single or grid cell) go through `PutAsset`, so the block stores `asset:<hash>`; every `<img>` resolves its ref with `ResolveAssetUrl` (cached object URL). Renders image figure block supporting file upload, clipboard paste, URL linking, Canva-style draggable edge handle on image preview to resize width percentage in real-time (double-click reset), a Grid Collage mode (`block.grid`: N×M cells; rectangular multi-select merge — click cells or use the Multi-select toggle (Shift/Ctrl+click adds to selection), Merge validates the selection spans a full rectangle via `validateRectangularSelection` and folds it into one cell carrying the first source image + caption + fit, Unmerge restores merged regions cell-by-cell; per-column/row `1:2:1` ratio inputs with a "Reset Ratios" button; cover/contain cell fit; per-cell `fitPercent` image scaling (10-100%, edited via the shared Fit input when cells are selected); per-cell subcaption inputs matching cell width with global figure caption intact below; per-cell upload/paste/drop/clear targeting the first selected cell; persisted via `block.gridOn`), surrounding border toggle, scientific captioning (block caption + grid cell subcaptions support $inline math$), and figure numbering. Grid-only blocks (no single url) render their collage in view mode. A snip from a PDF (`block.pdfLink = { id }`) gets, in view mode, a clickable caption, a corner **Open in PDF** button and (reading mode, `options.isEditMode` false) a clickable image, via `window.TeXidianDecoratePdfImage` (`N_PDF_Reader/07_Pdf_Links.js`). All mutations persist through the shared `commitFields()` helper. |

**Multi_Column_Block.js** *(reference-model orientation container)*

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Block_Dispatcher.js` | `renderBlockContent` | via `renderOrientationMemberRows()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions` | `renderMultiColumnBlock()` |
| `../../Writing_Engine/Block_Engine.js` | `normalizeOrientationRows` | `renderMultiColumnBlock()` |
| `../../02_Utils.js` | `escapeHtml` | `renderMultiColumnBlock()` |
| `./Orientation_Modal.js` | `OpenOrientationModal`, `renderOrientationMemberRows` | `renderMultiColumnBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `getGridTemplate(layout, colCount)` | 19 - 33 | Parses legacy ratio keys ('50-50', '33-33-33', '70-30', '25-25-25-25', …) into grid-template-columns values for single-row layouts. |
| `renderMultiColumnBlock(block, isEditing = false, onUpdate = null, allNotes = [], options = {})` | 38 - 145 | Orientation container (reference model): reading/study view renders member rows via `renderOrientationMemberRows` with proportional column widths (`rowRatios`), live draggable column splitters between columns, and per-member rendering; edit mode renders a compact card (block/row summary, a "Reset Widths" button to equalize row ratios, and a Configure Layout button opening the Orientation Manager) while docked members stay editable in the main flow. Legacy `cols[]` data is migrated by `00_State.js`. |

**Table_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../Writing_Engine/Table_Parser.js` | `parseLatexTabular`, `parseMarkdownTable` | `renderTableHtml()` |
| `../../Writing_Engine/Highlight_Sync.js` | `attachHighlightSync` | `renderTableBlock()` |
| `../../02_Utils.js` | `escapeHtml` | `renderTableHtml()` |
| `./Block_Textarea.js` | `createCodeEditor` | `renderTableBlock()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions`, `copyBlockTextWithFeedback` | `renderTableBlock()` |
| `./Table_Templates_Modal.js` | `GetTableTemplatesModalHTML`, `InitTableTemplatesLogic` | `renderTableBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderTableHtml(rawTable)` | 23 - 45 | Compiles raw table input (LaTeX Tabular or Markdown) into HTML markup via parseLatexTabular or parseMarkdownTable. |
| `renderTableBlock(block, isEditing = false, onUpdate = null, options = {})` | 50 - 248 | Main table block renderer supporting live LaTeX/Markdown table preview, template browser modal, monospace code editor with line numbering, 1.6x line spacing, code folding, drawer collapse, highlight synchronization, and clipboard copy. |

**Table_Templates.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../00_State.js` | `NotesState`, `SaveNotesState` | `GetCustomTableTemplates()`, `SaveCustomTableTemplate()`, `DeleteCustomTableTemplate()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetCustomTableTemplates()` | 124 - 143 | Retrieves custom table templates saved in NotesState or localStorage. |
| `GetAllTableTemplates()` | 148 - 154 | Returns combined list of built-in table presets (`BUILTIN_TABLE_TEMPLATES`, lines 8 - 123) and custom user templates. |
| `SaveCustomTableTemplate(template)` | 159 - 191 | Saves a new custom table template into NotesState and localStorage. |
| `DeleteCustomTableTemplate(id)` | 196 - 214 | Deletes a custom table template by ID from state and storage. |

**Table_Templates_Modal.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `./Table_Templates.js` | `GetAllTableTemplates`, `SaveCustomTableTemplate`, `DeleteCustomTableTemplate` | `InitTableTemplatesLogic()` |
| `../../02_Utils.js` | `escapeHtml` | `InitTableTemplatesLogic()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetTableTemplatesModalHTML()` | 17 - 85 | Returns HTML markup for table template browser modal and template saving dialog. |
| `InitTableTemplatesLogic(parentEl, options)` | 90 - 306 | Binds event listeners for filtering, previewing, inserting, saving, and deleting table templates. |

**Text_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../02_Utils.js` | `escapeHtml` | `renderTextBlock()` |
| `../../../00_Components/06_Color_Selector.js` | `CreateColorSelector` | `renderTextBlock()` |
| `../../Writing_Engine/Math_Renderer.js` | `renderKatex` | `renderTextBlock()` |
| `../../Writing_Engine/Block_History.js` | `attachBlockHistory`, `recordBlockSnapshot`, `getCaretTextOffset` | `renderTextBlock()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions` | `renderTextBlock()` |
| `./Text_Block/Text_Parser.js` | `LINE_SPACING_OPTIONS`, `getSpacingValue`, `getSpacingLabel`, `getNumberForLineAtIndent`, `serializeElement`, `parseTextToFragment`, `renderSingleLineToDom`, `serializeSelection`, `getLineCaretSplit`, `deleteSelectionAndHeal`, `setCaretAtOffsetInLine` | `renderTextBlock()` |
| `./Text_Block/Text_Widgets.js` | `renderBulletIcon`, `createLiveWidget` | `renderTextBlock()` |
| `./Text_Block/Text_Keyboard.js` | `getContainingLine`, `checkAutoCollapseTokensNearCaret`, `checkAutoBulletConversion`, `handleTextBlockKeyDown`, `scanAndCompileCompletedBlocks` | `renderTextBlock()` |
| `./Text_Block/Text_Block_Markdown.js` | `renderObsidianMarkdown`, `createLiveBlockElement`, `lexMarkdownBlocks` | `renderTextBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderTextBlock(block, isEditing = false, onUpdate = null, allNotes = [], options = {})` | 70 - 70 | Main rich text block component featuring permanent Live Preview mode, top floating window formatting dock (`#notes-text-floating-dock`) with streamlined color, text formatting, and bullet preset controls, in-place click-to-expand raw code, auto-collapse on navigating away, 5-icon block action toolbar, clean KaTeX-safe cut with a raw-block guard (cuts inside `data-is-raw-block` editors fall back to native behavior to protect the expanded surface), fully isolated raw block editors — the surface input pipeline (token hydration, bullet/heading conversion, cite autocomplete, DOM integrity) skips them, and their Enter/paste handlers insert literal newline text nodes because Chrome's `execCommand('insertText', '\n')` paragraph-splits OUT of nested editing hosts, cloning empty `data-is-raw-block` siblings, clean copy serialization (`serializeSelection`), context-aware single & multiline paste splitting and instant inline markdown token hydration, explicit undo snapshots via `recordClipboardSnapshot()` for all cut/paste DOM surgery, pure HTML/Unicode bullet markers, interactive checkboxes, and keyboard navigation. |

**Tikz_Block.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../Writing_Engine/Tikz_Engine/Tikz_Renderer.js` | `healTikzCode` | `renderTikzBlock()` |
| `./Tikz_Render_Panel.js` | `createTikzRenderPanel` | `renderTikzBlock()` |
| `../../02_Utils.js` | `escapeHtml` | `renderTikzBlock()` |
| `../../../00_Components/06_Color_Selector.js` | `CreateColorSelector` | `renderTikzBlock()` |
| `./Tikz_Templates_Modal.js` | `GetTikzTemplatesModalHTML`, `InitTikzTemplatesLogic` | `renderTikzBlock()` |
| `./Block_Actions.js` | `getBlockActionsHTML`, `initBlockActions` | `renderTikzBlock()` |
| `./Figure_Utils.js` | `applyFigureAttributes`, `formatFigureCaptionText`, `appendFigureCaption` | `renderTikzBlock()` |
| `./Block_Textarea.js` | `createCodeEditor` | `renderTikzBlock()` |
| `../../Writing_Engine/Block_History.js` | `recordBlockSnapshot` | `renderTikzBlock()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `renderTikzBlock(block, isEditing = false, onUpdate = null, options = {})` | 76 - 587 | TikZ block. View mode: a `<figure>` with the saved-SVG panel (`createTikzRenderPanel` → `autoRender()`) plus caption/numbering. Edit mode: toolbar (Border, Fit %, Templates, Save Template, ▶ compile = forced render, dual-colour inserter — dual colours resolve to their light value), the saved-SVG preview panel, the code editor (auto-render 1.5 s after typing stops, only when the render key changed), and tag/caption/numbering controls. Code may be a bare `tikzpicture` (global preamble applies) or a full Overleaf document. Heal-on-compile is recorded as an undo step; `__blockCleanup` clears the auto-render timer. |

**Tikz_Render_Panel.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../00_State.js` | `SaveNotesState` | `createTikzRenderPanel()` |
| `../../02_Utils.js` | `escapeHtml` | `createTikzRenderPanel()` |
| `../../Writing_Engine/Tikz_Engine/Tikz_Renderer.js` | `renderTikzToSvg`, `mountTikzSvg`, `getTikzRenderKey`, `prepareTikzSource` | `createTikzRenderPanel()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `tikzAutoRenderAttempts` | 18 - 18 | Session set of `blockId:renderKey` versions already auto-compiled (prevents retry loops when offline or failing). |
| `createTikzRenderPanel(block, { fitPercent, hasBorder, getCode, onSaved })` | 57 - 181 | Diagram area of a TikZ block: shows `block.svg` on a white `.tikz-paper` card (white in both themes; optional border) and a status line. `compile({ force })` renders the current code and, ONLY on success, stores `block.svg` + `block.svgKey`, saves state and calls `onSaved`; a failure keeps the saved SVG and shows `⚠ Render failed — showing the last saved diagram` with the TeX error lines and ↻ Retry (or `nothing could be drawn` when there is no saved SVG). `autoRender()` compiles once per version when the SVG is missing or outdated. Also shows an outdated notice with ↻ Re-render and a warning listing packages the online engine does not have. Returns `{ el, compile, autoRender, refreshStatus, setFit, setBorder }`. Injects `#tikz-render-panel-styles` once. In a shared read-only copy (`window.__TIX_SHARED_READONLY__`) it only shows the saved SVG: no notices, no auto-render. |

**Tikz_Templates.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../00_State.js` | `NotesState`, `SaveNotesState` | `GetCustomTikzTemplates()`, `SaveCustomTikzTemplate()`, `DeleteCustomTikzTemplate()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetCustomTikzTemplates()` | 122 - 143 | Retrieves all custom user TikZ templates from NotesState or localStorage. |
| `GetAllTikzTemplates()` | 148 - 154 | Returns merged array of built-in TikZ template presets (`BUILTIN_TIKZ_TEMPLATES`, lines 8 - 121) and custom templates. |
| `SaveCustomTikzTemplate(options)` | 159 - 195 | Saves a new custom TikZ template into NotesState and localStorage. |
| `DeleteCustomTikzTemplate(templateId)` | 200 - 217 | Deletes a custom TikZ template by ID from state and storage. |

**Tikz_Templates_Modal.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `./Tikz_Templates.js` | `GetAllTikzTemplates`, `SaveCustomTikzTemplate`, `DeleteCustomTikzTemplate` | `InitTikzTemplatesLogic()` |
| `../../02_Utils.js` | `escapeHtml` | `InitTikzTemplatesLogic()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetTikzTemplatesModalHTML()` | 17 - 84 | Returns HTML markup for TikZ template browser modal and save template dialog. |
| `InitTikzTemplatesLogic(parentEl, options)` | 89 - 305 | Binds event listeners for previewing, filtering, inserting, saving, and deleting TikZ templates. |

## B_Editor_View/01_Blocks/Text_Block
**Text_Keyboard.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Text_Widgets.js` | `createLiveWidget` | `checkAutoCollapseTokensNearCaret()`, `checkAutoBulletConversion()`, `tryCollapseTokenAtCaretOnEnter()`, `handleTextBlockKeyDown()` |
| `./Text_Parser.js` | `getContainingLine`, `getLineRawText`, `parseTextToFragment`, `renderSingleLineToDom`, `getNumberForLineAtIndent`, `isBulletMathSymbol`, `deleteSelectionAndHeal` | `checkAutoBulletConversion()`, `handleTextBlockKeyDown()`, `scanAndCompileCompletedBlocks()`, Re-exported (`parseTextToFragment` unused) |
| `./Text_Block_Markdown.js` | `createLiveBlockElement` | `handleTextBlockKeyDown()`, `scanAndCompileCompletedBlocks()` |
| `../../../Writing_Engine/Math_Renderer.js` | `renderKatex` | `checkAutoBulletConversion()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `getContainingLine`, `getLineRawText` | 16 | Re-exported from `./Text_Parser.js` for backwards compatibility. |
| `renumberSubsequentListItems(startLineEl)` | 22 - 73 | Renumbers downstream ordered list items sequentially when an item is added, indented, or deleted. |
| `countMathDollars(s)` / `resolveCiteInMath(text, start, end)` | 77 - 93 | **\cite auto-wrap:** typing `\` opens `$\|$`, so a finished `\cite{key}` sits alone in its own `$…$`; that whole `$\cite{key}$` (and spaces before the closing `$`) collapses as one math token. A cite inside a longer formula is left to the math token. Used by both collapse paths. |
| `checkAutoCollapseTokensNearCaret(options)` | 95 - 121 | Automatically converts Markdown and LaTeX tokens near caret (e.g. **bold**, \textbf{bold}, *italic*, `code`, $math$) into live formatted inline widgets. |
| `checkAutoBulletConversion(options)` | 192 - 317 | Automatically detects list prefixes (e.g. - , * , 1. , [ ], or HTML/Unicode bullets •○■▸–➔✦◆) and heading markers (# to ######) and converts the line into a list item widget or styled heading with dimmed marker. |
| `tryCollapseTokenAtCaretOnEnter(options)` | 319 - 501 | Handles Enter key behavior by collapsing uncollapsed tokens at or before the caret before inserting a new line. |
| `handleTextBlockKeyDown(e, ctx)` | 536 - 536 | Master keydown handler for text blocks managing Enter, Backspace (including empty \textbf{} deletion), Delete, multi-line Tab & Shift+Tab indentation/outdentation across selected lines, in-place raw block editor key isolation, \textbf{} space-collapse and empty wrapper jump-out, navigation shortcuts, live closing code fence compilation, opening code fence auto-completion, display math, horizontal rules, heading Enter/Backspace navigation, and solitary line / Line 1 unwrap protection. |
| `scanAndCompileCompletedBlocks(liveSurface, editModeOptions, triggerUpdate)` | 1698 - 1874 | Scans and compiles any completed closed blocks (fenced code blocks, display math, horizontal rules, headings) that are not currently focused by the caret. |

**Text_Block_Markdown.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../Writing_Engine/Math_Renderer.js` | `renderKatex` | `createLiveBlockElement()` |
| `../../../Writing_Engine/Code_Highlighter.js` | `createHighlightedCodeBlock` | `createLiveBlockElement()` |
| `../../../Writing_Engine/Table_Parser.js` | `parseMarkdownTable` | `createLiveBlockElement()` |
| `./Text_Widgets.js` | `createLiveWidget` | `createLiveBlockElement()` |
| `./Text_Parser.js` | `parseTextToFragment`, `renderSingleLineToDom` | `createLiveBlockElement()` |
| `../../../02_Utils.js` | `escapeHtml` | `createLiveBlockElement()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `CALLOUT_CONFIGS` | 26 - 147 | Obsidian callout presets, colors, and vector SVG icons (Note, Info, Todo, Tip, Hint, Important, Warning, Caution, Danger, Error, Bug, Success, Question, Example, Quote). |
| `lexMarkdownBlocks(rawText)` | 166 - 370 | Tokenizes raw markdown into discrete blocks: fenced code blocks, display math ($$, single or multi-line), LaTeX environments (\begin{...}→display_math), horizontal rules, markdown tables, callouts, blockquotes, headings, tasks, and lines. |
| `createLiveBlockElement(blk, options)` | 383 - 604 | Renders ONE lexed markdown block into styled DOM: interactive task checkbox widgets (with `onCheckboxToggle` + `data-raw` bookkeeping; in reading mode the task text is wrapped in one `.obsidian-task-label` span so spaces around inline math survive the flex row), highlighted code blocks, KaTeX display math, tables, callouts, blockquotes, and lines; in edit (non-view) mode attaches click-to-reveal-raw handlers for code/math/table/callout/blockquote/horizontal-rule blocks (skipping copy buttons and anchor links). |
| `renderObsidianMarkdown(markdownText, options)` | 613 - 668 | Thin orchestrator: lexes the raw text via `lexMarkdownBlocks` and appends each block's element from `createLiveBlockElement` into a font/line-height-configured container; view mode gets an "Empty text block" placeholder when empty. In view mode it wraps `onCheckboxToggle` so a task toggle passes the rebuilt markdown (lexed blocks' `raw` joined by `\n`, the toggled task having rewritten its own `raw`) to the caller — falling back to patching only the changed task line if the lexer would not round-trip — instead of the caller serializing the rendered view DOM (which dropped every newline). |

**Text_Parser.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./Text_Widgets.js` | `createLiveWidget` | `parseTextToFragment()`, `renderSingleLineToDom()` |
| `../../../Writing_Engine/Math_Renderer.js` | `renderKatex` | `renderSingleLineToDom()` |
| `../../../Writing_Engine/Bullet_Engine.js` | `getCustomBullets` | `isBulletMathSymbol()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `isBulletMathSymbol(mathCode)` | 10 - 21 | Determines whether a LaTeX math snippet represents a valid bullet symbol. |
| `getSpacingValue(key)` / `getSpacingLabel(key)` | 29 - 37 | Line-spacing option accessors over `LINE_SPACING_OPTIONS` (CSS line-height multiplier / human-readable label). |
| `getNumberForLineAtIndent(lineEl, targetIndent)` | 39 - 62 | Finds the previous numbered list item at the same indentation level to determine the next sequence number. |
| `serializeElement(rootEl)` | 64 - 189 | Serializes rendered DOM line elements, inline widgets, and selection fragments back into a clean plain text/markdown string while accurately ignoring solitary/trailing BR placeholders and distinguishing inline text from block-level lines. |
| `parseTextToFragment(text, options)` | 191 - 287 | Parses text into a DocumentFragment containing styled line elements, inline widgets (including LaTeX \textbf{bold}, \underline, \textcolor, \fig citations), and HTML formatting tags (<u>, <b>, <i>, <mark>, <code>). A `\href{pdf:…}{…}` outside math becomes a working link into a paper (`href` widget); other `\href` outside math stay inert `littex`. |
| `renderSingleLineToDom(rawLine, options)` | 290 - 389 | Parses and renders a single line of text with styled headings (# with subtle dimmed marker), solid 1px dividers (---), bullet icons (HTML/Unicode •○■▸–➔✦◆ or standard markers), tasks, leading space data-indent extraction, inline math, HTML tags, and live widgets into a DOM <div>. |
| `getContainingLine(node, rootEl, offset)` | 394 - 417 | Locates the containing top-level line element within rootEl for any DOM node or selection point, with root fallback and loose text node healing. |
| `getLineRawText(node)` | 422 - 446 | Extracts raw markdown text from any DOM subtree or line element preserving data-raw tokens. |
| `setCaretAtOffsetInLine(lineEl, targetCharOffset)` | 451 - 520 | Accurately positions the selection caret at a specific character offset within a rendered line element. |
| `getLineCaretSplit(lineEl, anchorNode, anchorOffset)` | 525 - 594 | Splits a line's raw markdown text into beforeCaret and afterCaret strings at the anchor point. |
| `serializeSelection(range, rootEl)` | 600 - 631 | Extracts clean, pure markdown from any selection range across single or multiple lines, eliminating KaTeX DOM/MathML leakage. |
| `deleteSelectionAndHeal(range, rootEl, editModeOptions, triggerUpdate)` | 637 - 677 | Deletes a selection range cleanly across single or multiple lines, merging line boundaries and re-rendering to heal formatting. |
| `childRawLength(node)` | 681 - 686 | Sums the raw text length of a DOM node's children (helper for caret offset mapping). |
| `getRawCaretOffsetInSurface(surface, node, offset)` | 694 - 711 | Computes the raw-text caret offset inside a live/view surface for a DOM caret point — descends container wrappers, resolves live lines via `getLineCaretSplit`, snaps block-level raw elements to their raw end. |
| `getRawOffsetFromPoint(x, y)` | 717 - 734 | Resolves a viewport point to the raw-text caret offset of the live/view surface under it (`caretRangeFromPoint`/`caretPositionFromPoint`); returns null when no caret/surface. |
| `placeCaretAtRawOffset(surface, rawOffset, viewportY = null)` | 741 - 777 | Inverse mapping: places the editable caret at a raw offset (focusing with `preventScroll`) and scrolls the caret line to the original click's viewport Y so editing continues exactly where clicked. |

**Text_Widgets.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../Writing_Engine/Math_Renderer.js` | `renderKatex`, `getActiveFigureTagMap`, `getActiveEquationTagMap` | `renderBulletIcon()`, `createLiveWidget()` |
| `../../../02_Utils.js` | `escapeHtml` | `renderBulletIcon()`, `createLiveWidget()` |
| `../../../../00_Components/06_Color_Selector.js` | `resolveThemeColors` | `createLiveWidget()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| *(module side effect)* | 10 - 157 | Injects the shared `#note-code-style` stylesheet once: inline code, widget vertical centering, and the **task checkbox** rules — the `.live-checkbox` wrapper is exactly one text line tall (`1lh`) with a `0.5em` right margin so the box is centred on the first line of the task text identically in edit (block line) and reading (flex row) mode; the box itself is a themed custom checkbox (`appearance: none`, `--card` fill, `--text-dim` border, `--accent` fill + white CSS tick when checked, `--accent-glow` focus ring), so it follows light/dark through the theme variables. |
| `renderBulletIcon(prefix)` | 159 - 169 | Compiles and renders bullet icon markup for unordered, ordered, or custom LaTeX list markers. |
| `createLiveWidget(type, raw, contentHtml, options)` | 171 - 388 | A `cite` token (a `\cite{}` typed or stored outside math) becomes a math widget with raw `$\cite{…}$` — the next save stores it wrapped and it shows as a badge (before: an inert literal). Creates live interactive inline DOM widgets with seamless text selection (select-text) for math ($...$), formatting (**bold**, *italic*, <u>underline</u>), code (`code`), or inert literal tokens (`littex`). `wikilink` (`[[Note]]` / `[[Note^blockRef]]`) renders a purple chip with a ¶index badge — click opens the draggable reading-mode popup (`window.openWikiNotePopup`, registered by `Wiki_Link_Popup.js`), Ctrl/Cmd+Click or middle-click opens the note in a new browser tab synchronously (keeps the user gesture so the popup blocker allows it), Alt+Click expands to raw. \fig, \eq, \cite, \href, \url function ONLY inside $...$ math (rendered by renderKatex preprocessing as real links/badges with data attrs for the delegated navigation/preview handlers); bare occurrences render as dim literal `littex` tokens — except `\href{pdf:key#id}{text}`, a link into a paper: a `.live-pdflink` (file icon, dotted underline) whose click calls `window.TeXidianOpenPdfLink(url)` (`N_PDF_Reader/07_Pdf_Links.js`); Alt+Click in edit mode expands it to raw. In edit mode a click on a widget expands it to raw text, except a click on the task checkbox input itself, which only toggles it (its `change` listener updates `data-raw` and calls `onUpdate`). |

**Cite_Autocomplete.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../03_Library.js` | `GetLibraryEntries` | `renderMatches()`, `maybeShowCiteAutocomplete()` |
| `./Text_Keyboard.js` | `checkAutoCollapseTokensNearCaret` | `acceptActive()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensurePopup()` | 23 - 43 | Lazily creates the module-singleton caret-anchored suggestion popup element. |
| `hideCiteAutocomplete()` | 45 - 49 | Closes and hides the citation autocomplete suggestion list. |
| `readCiteContext(liveSurface)` | 52 - 80 | Inspects text before the caret for a `\cite{` trigger and returns the active key-query segment. |
| `renderMatches(editModeOptions, hideKatexPill, triggerUpdate, liveSurface)` | 82 - 115 | Renders the caret-anchored popup listing library entries filtered in real time by key, author, and title. |
| `highlightActive()` | 124 - 132 | Syncs the popup's active-row highlight and scroll-into-view during keyboard navigation. |
| `acceptActive(liveSurface, editModeOptions, hideKatexPill, triggerUpdate)` | 134 - 156 | Inserts the selected citation key into the raw `\cite{...}` token (consuming the auto-closed `}` so there is no `}}`) and re-collapses it — inside its `$…$` wrapper as math. |
| `maybeShowCiteAutocomplete(liveSurface, editModeOptions, hideKatexPill, triggerUpdate)` | 162 - 190 | Entry point: shows/refreshes the floating autocomplete popup when the caret sits inside a `\cite{` token. |
| `positionPopup(anchorRect)` | 192 - 213 | Viewport-clamped positioning of the popup above/below the caret anchor. |
| `handleCiteAutocompleteKeydown(e, liveSurface, editModeOptions, hideKatexPill, triggerUpdate)` | 219 - 258 | Intercepts keyboard navigation (ArrowUp, ArrowDown, Enter, Tab, Escape) while the citation autocomplete popup is open. |

**Cite_Preview.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../03_Library.js` | `FindLibraryEntryByKey`, `GetCitationStyle`, `bibDisplayText` | `buildEntryHtml()` (title, authors, journal shown without TeX markup), `showDockFor()` |
| `../../../02_Utils.js` | `escapeHtml` | `buildEntryHtml()` |
| `../../../Writing_Engine/BibTeX_Parser.js` | `formatCitationLabel`, `BibEntryDoi`, `BibEntryLink` | `buildEntryHtml()` ("Open source ↗": the DOI, else the web link) |
| `../../../Writing_Engine/Math_Renderer.js` | `getActiveCitationMap` | `buildEntryHtml()` (the style badge shows the note's number, e.g. `[1]`) |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `RegisterCitePreviewExtension(ext)` | 19 - 21 | Extensions add a line to the dock: `{ html(entry), onClick(event, entry) }` (J_Paper_PDFs: PDF · Beside note · Floating · New tab · Download); `dockEntry` = the entry shown. The dock is `z-index: 120` (above the PDF viewer panels, below modals). |
| `ensureDock()` | 28 - 60 | Lazily creates the shared floating preview dock element. |
| `buildEntryHtml(entry, keysRaw)` | 62 - 109 | Renders an entry's metadata card: title, styled citation badge, authors, journal, volume/pages, year, URL/DOI link, and abstract. |
| `showDockFor(citationEl, pin)` | 111 - 140 | Positions the dock adjacent to a hovered or pinned `.note-bib-citation` chip and fills it from the referenced Library entry. Keys resolve from the chip's `data-cite-keys` or the nearest `[data-cite-keys]` ancestor (in-math KaTeX badges nest class and data spans), split on whitespace/commas. |
| `hideCitePreview()` | 142 - 144 | Hides the floating citation details dock. |

Module side effect: the delegated hover/click listeners are registered once per page with a window flag (`__TIX_CITE_PREVIEW_LISTENERS__`). It used to be a DOM marker element, which Save copied into the saved HTML — so in a saved `TeXidian.html` the listeners never registered and the popup never opened (fixed; an old marker is removed).

Delegated document-level `mouseover`/`click` listeners (registered once, marker-guarded, lines 133 - 175) drive hover previews and click-to-pin behavior across edit and view/study modes.

**Wiki_Link_Autocomplete.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../00_State.js` | `NotesState` | `findNoteByName()`, `renderWikiAcMatches()` |
| `./Text_Keyboard.js` | `checkAutoCollapseTokensNearCaret` | `acceptWikiAcActive()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureWikiAcPopup()` / `hideWikiAutocomplete()` | 30 - 54 | Caret-anchored suggestion popup (module singleton) + state reset. |
| `findNoteByName(name)` | 57 - 66 | Case-insensitive note lookup: exact title > slug > id > title startsWith. |
| `blockSnippet(note, blockId)` / `blockRefFor(note, blockId)` | 68 - 75 | Build the ^block-ref suggestion list: block preview snippet and 1-based index/id resolution. |
| `readWikiContext(liveSurface)` | 78 - 78 | Detects `[[query` / `[[Note^blockQuery` before the caret; resolves the target note for the `^` stage. |
| `renderWikiAcMatches(...)` | 105 - 167 | Note list (title + folder) and block list (index, type, snippet) rendering. |
| `highlightWikiAcActive()` | 169 - 177 | Active-row highlight + scroll sync during keyboard navigation. |
| `acceptWikiAcActive(...)` | 179 - 195 | Note accept inserts `[[Title]]` with the caret inside (typing `^` opens the block list), block accept inserts the reference and auto-hydrates the widget via `checkAutoCollapseTokensNearCaret`. |
| `positionWikiAcPopup(...)` | 216 - 237 | Viewport-clamped caret anchoring of the popup. |
| `maybeShowWikiAutocomplete(...)` | 243 - 268 | Input-event entry point (skips raw block editors). |
| `handleWikiAutocompleteKeydown(...)` | 274 - 312 | ArrowUp/Down navigation, Enter/Tab accept, Escape dismiss. |

**Wiki_Link_Popup.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../../00_State.js` | `NotesState` | `findWikiTargetNote()`, `renderWikiNoteBody()` |
| `../../../02_Utils.js` | `escapeHtml` | chip markup |
| `../Block_Dispatcher.js` | `renderBlockContent` | `renderWikiNoteBody()` |
| `../../../Writing_Engine/Numbering_Engine.js` | `computeHeadingPrefixes`, `computeFigureNumbers`, `computeEquationNumbers` | `renderWikiNoteBody()` |
| `../../../Writing_Engine/Math_Renderer.js` | `setActiveFigureTagMap`, `setActiveEquationTagMap`, `setActiveCitationMap` | `renderWikiNoteBody()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `wikiLinkTabUrl(noteId, blockRef)` | 24 - 29 | Builds the new-tab URL (`#Notes?id=…&goto=…`) used by Ctrl+Click and the panel's ↗ button. |
| `findWikiTargetNote(noteId)` / `resolveWikiTargetBlock(note, blockRef)` | 31 - 46 | Popup-target resolution: case-insensitive note lookup and block-id-or-1-based-index block resolution. |
| `ensureWikiNotePanel()` | 48 - 66 | Lazily creates the draggable reading-mode panel skeleton. |
| `makeWikiNoteDraggable(panel)` | 68 - 92 | Pointer-based header drag with viewport clamping. |
| `renderWikiNoteBody(note, blockRef)` | 94 - 149 | Renders every block via `renderBlockContent` in view mode with per-block figure/eq/prefix maps (activating the shared `setActive*` maps so in-block math badges resolve); `blockRef` (block id or 1-based index) scroll-into-views and pulses that block. |
| `openWikiNotePopup(noteId, blockRef)` | 155 - 199 | Opens/refocuses the draggable reading-mode panel: header (drag + ↗ tab + ✕ close), body via `renderWikiNoteBody`. |
| `closeWikiNotePopup()` | 201 - 203 | Hides the panel (Esc also closes). |
| `onWikiAnchorClick(e)` | 208 - 214 | Delegated capture-phase handler for Link_Parser's `a.notes-wikilink[data-note-id]` anchors (callout/theorem blocks): plain left-click → `openWikiNotePopup`; Ctrl/Cmd/Shift/Alt/middle click falls through so the browser opens the `#Notes?id=…&goto=…` href in a new tab. |
| *(module side effect)* | 220 - 228 | Registers `window.openWikiNotePopup`, `window.closeWikiNotePopup`, `window.wikiLinkTabUrl` and binds `onWikiAnchorClick` once (`window.__WIKI_ANCHOR_CLICK_BOUND__`). Text_Widgets calls the popup through `window` so clicks stay synchronous and work in the flat standalone bundle (a dynamic `import()` of a module path cannot resolve there). Imported for side effects by `Notes.js`. |

## B_Editor_View/02_Sidebar
**01_Sidebar_Logo.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../00_State.js` | `SaveNotesState` | `OpenSidebarLogoModal()` |
| `../../02_Utils.js` | `escapeHtml` | `CreateSidebarLogo()`, `GetLogoMarkup()`, `OpenSidebarLogoModal()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `CreateSidebarLogo(note, onLogoChange = null, isEditMode = true)` | 15 - 58 | Renders the note's top sidebar logo banner and wires edit modal launch. |
| `GetLogoMarkup(note)` | 60 - 89 | Generates HTML/SVG for the note logo based on type (auto gradient monogram, uploaded image data, or custom SVG code) and shape (square or circular). |
| `OpenSidebarLogoModal(note, onSaveCallback = null)` | 91 - 322 | Displays interactive modal to customize logo appearance (type, shape, file upload, paste SVG code). |

**02_Sidebar_TOC.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `./01_Sidebar_Logo.js` | `CreateSidebarLogo` | `CreateSidebarTOC()` |
| `../../Writing_Engine/Numbering_Engine.js` | `computeHeadingPrefixes` | `CreateSidebarTOC()` |
| `../../02_Utils.js` | `escapeHtml` | `CreateSidebarTOC()` |
| `../../Writing_Engine/Math_Renderer.js` | `formatRichTextWithMath` | `CreateSidebarTOC()` |
| `../../../00_Components/03_Scrollbar.js` | `InitScrollbar` | `CreateSidebarTOC()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `CreateSidebarTOC(note, { isEditMode = true, onNavigate = null } = {})` | 18 - 266 | Assembles collapsible sidebar drawer with top note logo, section outline tree (H1, H2, H3), same-line prefix and title flex layout with hanging indent, inline math rendering, interactive drag-to-resize handle with localStorage persistence, universal 4px scrollbar, and header-offset smooth scrolling to blocks. |

**03_Sidebar_Toggle.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetSidebarToggleHTML()` | 6 - 17 | Returns circular button HTML for opening/closing the outline sidebar drawer. |
| `InitSidebarToggleLogic()` | 19 - 33 | Attaches click listener to toggle the outline sidebar visibility and backdrop overlay. |

## B_Editor_View/03_Floating_ToolBar
**01_Study_View_Toggle.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GetStudyViewToggleHTML(isStudyMode = false)` | 6 - 15 | Returns button HTML markup and SVG for toggling between Edit Mode and Study View (clean read-only). |
| `InitStudyViewToggleLogic(onToggle = null)` | 17 - 62 | Attaches click event to toggle URL hash query parameter (?view=study) and switches between Edit and Study views. |
| `GetPencilToggleHTML` / `InitPencilToggleLogic` | 65 - 66 | Backward-compatibility aliases. |

**02_Note_Fonts.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../Writing_Engine/Block_Engine.js` | `GLOBAL_FONT_FAMILIES` | `GetNoteFontsHTML()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureFontMenuStyles()` | 9 - 25 | Injects (id-guarded) CSS for the font family popup menu options. |
| `GetNoteFontsHTML(currentFont = 'serif')` | 27 - 54 | Renders a pure SVG icon trigger button (typography glyph) with a hidden popup menu listing the visible `GLOBAL_FONT_FAMILIES`, each with label + live "Aa" preview in its own font stack; active font pre-highlighted. |
| `InitNoteFontsLogic(onFontChange)` | 56 - 83 | Binds the icon trigger toggle, outside-click dismissal, and option clicks (active highlight + `onFontChange(key)`). |

**03_Font_Size.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../Writing_Engine/Block_Engine.js` | `GLOBAL_FONT_SIZES` | `GetFontSizeHTML()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureSizeMenuStyles()` | 9 - 25 | Injects (id-guarded) CSS for the font size popup menu options. |
| `GetFontSizeHTML(currentSize = 'medium')` | 27 - 56 | Renders a pure SVG icon trigger button (Aa glyph) with a hidden popup menu listing the visible `GLOBAL_FONT_SIZES`, each with label + live "A" preview at its own size; active size pre-highlighted. |
| `InitFontSizeLogic(onSizeChange)` | 58 - 85 | Binds the icon trigger toggle, outside-click dismissal, and option clicks (active highlight + `onSizeChange(key)`). |

**04_Macros_Modal.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../../00_State.js` | `NotesState`, `SaveNotesState`, `DEFAULT_GLOBAL_MACROS` | `OpenMacrosModal()` |
| `../../../00_Components/06_Color_Selector.js` | `CreateColorSelector` | `OpenMacrosModal()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
\g<1>18 - 211 | Global-only macros dialog (\"Global · applies to every note\"): Equation-macros and TikZ-preamble tabs over one textarea, dual-colour inserter, Reset to the default preset, Save & Apply → `NotesState.globalMacros`, `bumpKatexMacroVersion()`, `SaveNotesState()`, `onSave({ globalMacros })` (the editor re-renders; TikZ diagrams whose preamble changed re-render automatically). The former Global/Local switch was removed. |\n
**05_Citation_Style.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../03_Library.js` | `GetCitationStyle`, `SetCitationStyle` | `GetCiteStyleOptionsHTML()`, `InitCiteStyleOptions()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureCiteOptionStyles()` | 13 - 32 | Injects (id-guarded) CSS for the citation style option buttons. |
| `GetCiteStyleOptionsHTML()` | 35 - 49 | Renders the three citation style option buttons (`numeric` / `authoryear` / `authortitle`) with active highlighting — mounted inside the toolbar Numbering popup's `\cite{}` section. |
| `InitCiteStyleOptions(sectionEl, onStyleChange = null)` | 52 - 62 | Binds option clicks: persists via `SetCitationStyle()`, updates active state, and fires the re-render callback. |

**06_Equation_Numbering.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../Writing_Engine/Numbering_Engine.js` | `normalizeEquationNumbering` | `GetEqNumberingOptionsHTML()`, `InitEqNumberingOptions()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureEqOptionStyles()` | 17 - 44 | Injects (id-guarded) CSS for the level pickers, style chips, and the composite format preview. |
| `GetEqNumberingOptionsHTML(note = null)` | 50 - 70 | Renders the `\eqref{}` options inside the toolbar Numbering popup: a live composite format preview (`1.1`, `1.a.i`, …) plus three level rows (Level 1/2/3), each with numeric / alphabetic / alphabetic_small / roman / roman_small chips, active style pre-highlighted from `note.equationNumbering`. |
| `InitEqNumberingOptions(note, sectionEl, onChange = null)` | 73 - 93 | Binds style chips: writes `note.equationNumbering = { level1, level2, level3 }`, updates active states + preview, fires the re-render callback (editor bumps the KaTeX macro version so in-math badges re-bake). |

**07_Figure_Numbering.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| - | - | - |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureFigOptionStyles()` | 22 - 41 | Injects (id-guarded) CSS for the figure numbering option buttons. |
| `GetFigureNumberingOptionsHTML(note = null)` | 44 - 59 | Renders the five figure numbering style options (`FIG_STYLE_LABELS`) + "Show captions" checkbox row — mounted inside the toolbar Numbering popup's `\Fig{}` section. |
| `InitFigureNumberingOptions(note, sectionEl, onChange = null)` | 62 - 82 | Binds option clicks (persisting `note.figureNumbering`) and the captions checkbox (persisting `note.showFigureCaptions`), firing the re-render callback. |

**08_Callout_Numbering.js** — the Callout section of the Numbering popup (4th chip "Callout").

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../../L_Callouts/02_Callout_Numbering.js` | `GetCalloutNumbering`, `SetCalloutNumbering` | both |
| `../../L_Callouts/04_Callout_Styles_Page.js` | `OpenCalloutStylesPage` | "Callout styles…" button |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `ensureCalloutNumberingStyles()` | 12 - 35 | Injects (id-guarded) `#callout-numbering-opts-styles`. |
| `CO_COUNT_OPTS` / `CO_FORMAT_OPTS` / `GetCalloutNumberingOptionsHTML(note)` | 37 - 53 | Counting: None · Shared counter · Per type · Per section; Format: 1 · A · a · I · i; "Callout styles… (colours, symbols, which types are numbered)". |
| `InitCalloutNumberingOptions(note, sectionEl, onChange)` | 55 - 72 | Writes `note.calloutNumbering` (unsaved) and calls `onChange` (the editor redraws). |

## C_Graph_View

Physics-based knowledge graph: **Groups (folders) → membership links → Notes → shared-tag links → Notes**. Tags are relationship metadata only — they never appear as nodes or labels.

**Graph_Data.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(none — pure data transform over its arguments)* | | |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GRAPH_MODEL_*` constants | 8 - 18 | Fixed orb radii (groups 1.2× a note, notes 11 — sizes never vary) and the 8-member limit before a shared-tag fan-out chains instead of pair-linking. |
| `BuildGraphModel(notes, folders)` | 19 - 96 | Builds `{nodes, links, groupNodes, noteNodes}`: one group node per folder name (default `General`), one note node per note (duplicate ids from cache recovery are guarded), one `member` link per note (membership is data-driven, never positional — dragging cannot change groups), and deduplicated `tag` links between notes sharing tags (multiple shared tags collapse into ONE edge). |

**Graph_Physics.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| *(none — pure simulation over its arguments)* | | |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GRAPH_SIM_*` constants | 12 - 29 | Alpha cooling (0.02 decay ≈ 300 ticks to rest), velocity decay 0.85, repulsion charges & 520u cutoff, springs (member 130/0.09 stiff, tag 210/0.018 loose), weak centering gravity, collision padding 14u. |
| `CreateGraphSimulation(nodes, links)` | 30 - 118 | Returns `{step(), wake(strength), alpha}`: O(n²) mutual repulsion with distance cutoff, springs (membership stiff; shared-tag loose and stretchy — never breaking), weak gravity, velocity integration honoring `pinned` (drag), hard collision separation so orbs never overlap, alpha cooling to a stable, oscillation-free rest. |

**Graph_View.js**

| Import Location | Functions Imported | used in Functions |
| :--- | :--- | :--- |
| `../04_Icons.js` | `Icon` | SVG icons (replaced emoji) |
| `../00_State.js` | `NotesState` | `renderGraphView()` |
| `./Graph_Data.js` | `BuildGraphModel` | `renderGraphView()` |
| `./Graph_Physics.js` | `CreateGraphSimulation` | `renderGraphView()` |

| Functions | Line Range | Description |
| :--- | :--- | :--- |
| `GRAPH_VIEW_*` constants | 17 - 28 | Zoom clamps (0.12–4), label metrics (12/13px world-unit fonts, 150w wrap, max 4 lines), label hide threshold (scale 0.35), hub accent colors. |
| `GRAPH_VIEW_Hue(name)` | 30 - 35 | Deterministic per-folder hue (FNV-1a hash × golden angle) driving all derived node colors; theme lightness adapts on `data-theme` change. |
| `GRAPH_VIEW_WrapText(ctx, title, maxWidth, maxLines)` | 37 - 59 | Word-wraps titles for canvas labels (ellipsis on the final allowed line); orb size is never affected by title length. |
| `renderGraphView()` | 61 - 472 | Mounts the graph canvas: seeded ring layout, theme palette re-derived from group hues on `data-theme` mutation; draws membership links (subtle, always visible) behind shared-tag links behind orbs behind wrapped labels; screen-space label de-overlap once settled; camera re-fits after settle + label displacement so nothing clips; pointer interaction — drag groups/notes (pinned while held, manual position kept on release, surroundings keep adapting via `wake`), background pan, cursor-anchored wheel zoom, hover highlight with unrelated-element dimming; single click intentionally inert, double-click opens a note (`#Notes?id=…`) or focuses a group cluster; ⛶ Center/Fit computes the graph bounding box and sets a dynamic zoom %; ResizeObserver + full teardown on DOM detach. |
