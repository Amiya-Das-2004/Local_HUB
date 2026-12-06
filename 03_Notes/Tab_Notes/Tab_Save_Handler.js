// Per-tab standalone Save handler for 03_Notes/Notes.html.
//
// This file is deliberately SELF-CONTAINED (no imports from 00_Components) and is
// NOT part of the all-in-one bundler lists in 00_Components/05_Save_Button.js.
// Index.html never loads it. Its only job: on the Notes.html page, the Save
// button compiles exactly this tab (shared components + these handler files +
// the notes modules) into ONE standalone HTML file and downloads it.
//
// The shared Save button on Index.html (all-in-one build) is completely untouched.

const TAB_OUTPUT_NAME = 'TeXidian.html';

// Syncs all DOM <script type="application/json"> vault blocks with live window
// states and localStorage caches (local copy of the proven shared sync logic).
function syncTabStatesToDOM(doc) {
  if (typeof window === 'undefined') return;
  if (typeof window.flushNotesSave === 'function') window.flushNotesSave();

  const now = Date.now();
  const dataScripts = doc.querySelectorAll('script[type="application/json"][id]');
  dataScripts.forEach(script => {
    const id = script.id;
    let foundData = null;

    const candidateKeys = [
      id,
      id + 'State',
      id.replace(/Data$/, '') + 'State',
      'App' + id,
      'AppState',
      'BookmarkState',
      'NotesState'
    ];

    for (const key of candidateKeys) {
      if (window[key] && typeof window[key] === 'object' && Object.keys(window[key]).length > 0) {
        if (
          key === id ||
          key === id + 'State' ||
          key === id.replace(/Data$/, '') + 'State' ||
          (id === 'LandingPageData' && key === 'AppState') ||
          (id === 'Bookmarks' && key === 'BookmarkState') ||
          (id === 'NotesData' && key === 'NotesState')
        ) {
          foundData = window[key];
          break;
        }
      }
    }

    if (!foundData && id !== 'NotesData') {
      const cacheKeys = [id + '_Local_Cache', id.replace(/Data$/, '') + '_Local_Cache', id];
      for (const ck of cacheKeys) {
        try {
          const cached = localStorage.getItem(ck);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && typeof parsed === 'object') {
              foundData = parsed;
              break;
            }
          }
        } catch (e) { }
      }
    }

    if (foundData) {
      try {
        const cleanData = JSON.parse(JSON.stringify(foundData));
        delete cleanData._unsaved;
        delete cleanData._savedAt;

        if (id === 'NotesData') {
          if (!cleanData.vaultMeta) cleanData.vaultMeta = {};
          cleanData.vaultMeta.lastSaved = now;
          // Same data format as the external data file (D_Data_File/01_Data_Payload.js)
          cleanData.vaultMeta.format = 'tixidian-notes';
          cleanData.vaultMeta.formatVersion = 1;
          delete cleanData.vaultMeta.googlePicker; // the Picker API key stays in each browser
          if (window.NotesState && window.NotesState.vaultMeta) {
            window.NotesState.vaultMeta.lastSaved = now;
          }
        } else {
          cleanData._lastSaved = now;
          if (id === 'Bookmarks' && window.BookmarkState) {
            window.BookmarkState._lastSaved = now;
          } else if (id === 'LandingPageData' && window.AppState) {
            window.AppState._lastSaved = now;
          }
        }

        script.textContent = JSON.stringify(cleanData, null, 2);

        if (typeof document !== 'undefined') {
          const liveScript = document.getElementById(id);
          if (liveScript && liveScript !== script) {
            liveScript.textContent = JSON.stringify(cleanData, null, 2);
          }
        }
      } catch (e) { }
    }
  });
}

// Clears all unsaved local cache keys from browser localStorage (local copy).
function clearAllTabLocalCaches() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem('profftrack:v1');
    localStorage.removeItem('rd_library_v1');
    localStorage.removeItem('PapersData_Local_Cache');
    localStorage.removeItem('NotesData_Local_Cache');
    localStorage.removeItem('Bookmarks_Local_Cache');
    localStorage.removeItem('LandingPageData_Local_Cache');
  } catch (e) { }

  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (key.endsWith('_Local_Cache') || key.includes('_Cache'))) {
        localStorage.removeItem(key);
      }
    }
  } catch (e) { }

  if (typeof window !== 'undefined' && window.__blockHistories) {
    try {
      window.__blockHistories.clear();
    } catch (e) { }
  }

  if (typeof window !== 'undefined') {
    window.__NOTES_UNSAVED__ = false;
    window.__HAS_UNSAVED_CHANGES__ = false;
    window.__NOTES_UNSAVED_COUNT__ = 0;
    if (typeof window.ClearNotesLocalCache === 'function') {
      try { window.ClearNotesLocalCache(); } catch (e) { }
    }
    if (typeof window.MarkUnsavedChanges === 'function') {
      window.MarkUnsavedChanges(false, 0);
    }
  }
}

// Fetches one modular JS file and strips ES module syntax for flat embedding.
// Resolves paths against the project root (this file sits two levels deep).
async function bundleTabFile(filePath) {
  try {
    const cleanPath = filePath.endsWith('.js') ? filePath : filePath + '.js';
    const resolvedUrl = new URL('../../' + cleanPath, import.meta.url).href;
    const res = await fetch(resolvedUrl);
    if (!res.ok) {
      console.warn(`[TabBundler] Skipping unavailable file: ${cleanPath} (${res.status})`);
      return '';
    }
    let code = await res.text();
    if (!code || !code.trim()) return '';

    code = code.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
    code = code.replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '');
    code = code.replace(/^\s*export\s+\*[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
    code = code.replace(/^\s*export\s*\{[\s\S]*?\}\s*from\s+['"][^'"]+['"];?\s*$/gm, '');
    code = code.replace(/^\s*export\s*\{[\s\S]*?\};?\s*$/gm, '');
    code = code.replace(/^\s*export\s+default\s+/gm, '');
    code = code.replace(/^\s*export\s+(async\s+)?(function|const|let|var|class)/gm, (m, p1, p2) => (p1 || '') + p2);
    return `\n/* --- ${cleanPath} --- */\n${code}\n`;
  } catch (e) {
    console.warn(`[TabBundler] Error reading ${filePath}:`, e);
    return '';
  }
}

async function bundleTabGroup(files) {
  let out = '';
  for (const f of files) out += await bundleTabFile(f);
  return out;
}

const sharedComponentFiles = [
  '00_Components/01_Local_HUB_Logo.js',
  '00_Components/02_Theme_Toggle.js',
  '00_Components/03_Scrollbar.js',
  '00_Components/04_Import_Export.js',
  '00_Components/05_Save_Button.js',
  '00_Components/06_Color_Selector.js',
  '00_Components/09_Icon_Button.js',
  '00_Components/10_Recovery.js'
];

const tabHandlerFiles = [
  '03_Notes/Tab_Notes/Tab_Save_Handler.js',
  '03_Notes/Tab_Notes/Tab_Logo_Handler.js',
  '03_Notes/Tab_Notes/Tab_Import_Export_Handler.js'
];

const tabModuleFiles = [
  '03_Notes/Writing_Engine/Asset_Store.js',
  '03_Notes/Writing_Engine/Asset_Migrate.js',
  '03_Notes/00_State.js',
  '03_Notes/02_Utils.js',
  '03_Notes/04_Icons.js',
  '03_Notes/Writing_Engine/BibTeX_Parser.js',
  '03_Notes/03_Library.js',
  '03_Notes/Writing_Engine/Bullet_Engine.js',
  '03_Notes/M_Three_View/00_Three_Defaults.js',
  '03_Notes/Writing_Engine/Block_Engine.js',
  '03_Notes/Writing_Engine/Numbering_Engine.js',
  '03_Notes/Writing_Engine/Math_Renderer.js',
  '03_Notes/Writing_Engine/Tikz_Engine/Tikz_Source_Converter.js',
  '03_Notes/Writing_Engine/Tikz_Engine/Tikz_Engine_Loader.js',
  '03_Notes/Writing_Engine/Tikz_Engine/Tikz_Font_Store.js',
  '03_Notes/Writing_Engine/Tikz_Engine/Tikz_Renderer.js',
  '03_Notes/Writing_Engine/Code_Highlighter.js',
  '03_Notes/Writing_Engine/Link_Parser.js',
  '03_Notes/Writing_Engine/Highlight_Sync.js',
  '03_Notes/Writing_Engine/Table_Parser.js',
  '03_Notes/Writing_Engine/Block_History.js',
  '03_Notes/Writing_Engine/Structure_History.js',
  '03_Notes/B_Editor_View/01_Blocks/Block_Actions.js',
  '03_Notes/B_Editor_View/01_Blocks/Figure_Utils.js',
  '03_Notes/B_Editor_View/01_Blocks/Block_Textarea.js',
  '03_Notes/B_Editor_View/01_Blocks/Table_Templates.js',
  '03_Notes/B_Editor_View/01_Blocks/Table_Templates_Modal.js',
  '03_Notes/B_Editor_View/01_Blocks/Tikz_Templates.js',
  '03_Notes/B_Editor_View/01_Blocks/Tikz_Templates_Modal.js',
  '03_Notes/B_Editor_View/01_Blocks/Heading_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Text_Widgets.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Text_Parser.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Text_Keyboard.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Cite_Autocomplete.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Cite_Preview.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Wiki_Link_Autocomplete.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Wiki_Link_Popup.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block/Text_Block_Markdown.js',
  '03_Notes/B_Editor_View/01_Blocks/Text_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Equation_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Tikz_Render_Panel.js',
  '03_Notes/B_Editor_View/01_Blocks/Tikz_Block.js',
  '03_Notes/M_Three_View/01_Three_Lib_Source.js',
  '03_Notes/M_Three_View/02_Three_Loader.js',
  '03_Notes/M_Three_View/03_Three_Live_View.js',
  '03_Notes/M_Three_View/05_Three_Tutorial.js',
  '03_Notes/M_Three_View/04_Three_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Image_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Table_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Code_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Block_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Block_Dispatcher.js',
  '03_Notes/B_Editor_View/01_Blocks/Multi_Column_Block.js',
  '03_Notes/B_Editor_View/01_Blocks/Orientation_Modal.js',
  '03_Notes/B_Editor_View/01_Blocks/Block_Item.js',
  '03_Notes/B_Editor_View/01_Doc_Header.js',
  '03_Notes/B_Editor_View/02_Sidebar/01_Sidebar_Logo.js',
  '03_Notes/B_Editor_View/02_Sidebar/02_Sidebar_TOC.js',
  '03_Notes/B_Editor_View/02_Sidebar/03_Sidebar_Toggle.js',
  '03_Notes/B_Editor_View/03_Floating_ToolBar/01_Study_View_Toggle.js',
  '03_Notes/B_Editor_View/03_Floating_ToolBar/02_Note_Fonts.js',
  '03_Notes/B_Editor_View/03_Floating_ToolBar/03_Font_Size.js',
  '03_Notes/B_Editor_View/03_Floating_ToolBar/04_Macros_Modal.js',
  '03_Notes/B_Editor_View/03_Floating_ToolBar/05_Citation_Style.js',
  '03_Notes/B_Editor_View/03_Floating_ToolBar/06_Equation_Numbering.js',
      '03_Notes/B_Editor_View/03_Floating_ToolBar/07_Figure_Numbering.js',
  '03_Notes/B_Editor_View/03_Floating_ToolBar/08_Callout_Numbering.js',
  '03_Notes/B_Editor_View/02_Floating_Toolbar.js',
  '03_Notes/B_Editor_View/03_Study_View.js',
  '03_Notes/B_Editor_View/04_LaTeX_Editor.js',
  '03_Notes/E_Note_Ops/01_Block_Clone.js',
  '03_Notes/E_Note_Ops/02_Wiki_Link_Rewrite.js',
  '03_Notes/F_Share/01_Share_Payload.js',
  '03_Notes/F_Share/02_Shared_View.js',
  '03_Notes/F_Share/03_Share_Export.js',
  '03_Notes/E_Note_Ops/03_Note_Operations.js',
  '03_Notes/E_Note_Ops/04_Note_Picker.js',
  '03_Notes/E_Note_Ops/05_Note_Menu.js',
  '03_Notes/E_Note_Ops/06_Block_Selection.js',
  '03_Notes/E_Note_Ops/07_Block_Clipboard.js',
  '03_Notes/E_Note_Ops/08_Block_Operations.js',
  '03_Notes/E_Note_Ops/09_Block_Selection_Bar.js',
  '03_Notes/E_Note_Ops/10_Rendered_Copy.js',
  '03_Notes/A_Notes_Card_View/01_Navbar/01_Card_View_Toggle.js',
  '03_Notes/A_Notes_Card_View/01_Navbar/02_Group_Filter.js',
  '03_Notes/A_Notes_Card_View/01_Navbar/03_Search_Bar.js',
  '03_Notes/A_Notes_Card_View/01_Navbar/04_Graph_Toggle.js',
  '03_Notes/A_Notes_Card_View/01_Navbar/05_Delete_Button.js',
  '03_Notes/A_Notes_Card_View/01_Navbar/06_Add_Edit_Button.js',
  '03_Notes/A_Notes_Card_View/01_Navbar/07_Library_Button.js',
  '03_Notes/A_Notes_Card_View/01_Navbar.js',
  '03_Notes/A_Notes_Card_View/02_Notes_Card.js',
  '03_Notes/A_Notes_Card_View/A_Notes_Card_View.js',
  '03_Notes/C_Graph_View/Graph_Data.js',
  '03_Notes/C_Graph_View/Graph_Physics.js',
  '03_Notes/C_Graph_View/Graph_View.js',
  '03_Notes/D_Data_File/01_Data_Payload.js',
  '03_Notes/D_Data_File/02_Handle_Store.js',
  '03_Notes/D_Data_File/03_Data_File_Mode.js',
  '03_Notes/G_Automation/01_Image_Inbox.js',
  '03_Notes/G_Automation/02_Image_Insert.js',
  '03_Notes/G_Automation/03_TeXidian_API.js',
  '03_Notes/H_Google_Drive/01_Drive_Config.js',
  '03_Notes/H_Google_Drive/02_Drive_Auth.js',
  '03_Notes/H_Google_Drive/03_Drive_Files.js',
  '03_Notes/H_Google_Drive/04_Drive_Handle.js',
  '03_Notes/H_Google_Drive/06_Drive_Picker.js',
  '03_Notes/H_Google_Drive/05_Drive_UI.js',
  '03_Notes/D_Data_File/04_Data_File_UI.js',
  '03_Notes/I_PDF_Export/01_PDF_Font_Data.js',
  '03_Notes/I_PDF_Export/02_PDF_Fonts.js',
  '03_Notes/I_PDF_Export/03_PDF_Print_Layout.js',
  '03_Notes/I_PDF_Export/04_PDF_Export_Dialog.js',
  '03_Notes/I_PDF_Export/05_Block_Breakable.js',
  '03_Notes/J_Paper_PDFs/01_Paper_Name.js',
  '03_Notes/J_Paper_PDFs/02_Paper_Folders.js',
  '03_Notes/J_Paper_PDFs/03_Local_PDF_Folder.js',
  '03_Notes/J_Paper_PDFs/04_Drive_PDF_Link.js',
  '03_Notes/J_Paper_PDFs/05_PDF_Open.js',
  '03_Notes/J_Paper_PDFs/06_Bib_Export.js',
  '03_Notes/N_PDF_Reader/01_PdfJs_Source.js',
  '03_Notes/N_PDF_Reader/02_PdfJs_Loader.js',
  '03_Notes/N_PDF_Reader/03_Pdf_Cache.js',
  '03_Notes/N_PDF_Reader/04_Pdf_Annotations.js',
  '03_Notes/N_PDF_Reader/05_Pdf_Reader.js',
  '03_Notes/N_PDF_Reader/06_Pdf_Reader_Tools.js',
  '03_Notes/J_Paper_PDFs/08_PDF_Viewer.js',
  '03_Notes/N_PDF_Reader/07_Pdf_Links.js',
  '03_Notes/J_Paper_PDFs/07_Library_PDF_UI.js',
  '03_Notes/K_References/01_Reference_Format.js',
  '03_Notes/K_References/02_Reference_Settings.js',
  '03_Notes/K_References/03_References_Section.js',
  '03_Notes/L_Callouts/01_Callout_Types.js',
  '03_Notes/L_Callouts/02_Callout_Numbering.js',
  '03_Notes/L_Callouts/03_Callout_Render.js',
  '03_Notes/L_Callouts/04_Callout_Styles_Page.js',
  '03_Notes/01_Header.js',
  '03_Notes/Notes.js'
];

// Compiles THIS tab into one standalone HTML file and downloads it.
// Inside an already-standalone file it just re-emits itself with fresh vault data.
// options:
//   appOnly   — the HTML carries NO notes (they live in the data file, D_Data_File/);
//               #NotesData becomes an empty vault marked vaultMeta.appOnly
//   payload   — embed this vault object instead of the live one (share / export)
//   fileName  — download name (default TeXidian.html)
//   markSaved — clear the unsaved-changes state afterwards (only a full embedded save does)
export async function SaveNotesStandalone(options = {}) {
  const appOnly = Boolean(options && options.appOnly);
  const payloadOverride = (options && options.payload) || null;
  const fileName = (options && options.fileName) || TAB_OUTPUT_NAME;
  const markSaved = (options && typeof options.markSaved === 'boolean') ? options.markSaved : (!appOnly && !payloadOverride);
  const DocClone = document.documentElement.cloneNode(true);

  syncTabStatesToDOM(DocClone);

  const notesDataEl = DocClone.querySelector('script#NotesData');
  if (notesDataEl && (appOnly || payloadOverride)) {
    let vault;
    if (payloadOverride) {
      vault = JSON.parse(JSON.stringify(payloadOverride));
    } else {
      const live = JSON.parse(notesDataEl.textContent || '{}');
      vault = {
        vaultMeta: { ...(live.vaultMeta || {}), appOnly: true, dataFileName: options.dataFileName || '' },
        globalMacros: live.globalMacros || {},
        tableTemplates: [], tikzTemplates: [], tikzFonts: {}, bibliography: [],
        citationStyle: live.citationStyle || 'numeric', folders: [], tags: [], notes: []
      };
    }
    vault.vaultMeta = { ...(vault.vaultMeta || {}), format: 'tixidian-notes', formatVersion: 1 };
    notesDataEl.textContent = JSON.stringify(vault, null, 2);
  } else if (notesDataEl) {
    // A full save carries notes: it is no longer an app-only file.
    try {
      const live = JSON.parse(notesDataEl.textContent || '{}');
      if (live.vaultMeta && live.vaultMeta.appOnly) {
        delete live.vaultMeta.appOnly;
        delete live.vaultMeta.dataFileName;
        notesDataEl.textContent = JSON.stringify(live, null, 2);
      }
    } catch (e) { }
  }

  const isStandalone = typeof window !== 'undefined' && window.__IS_STANDALONE__ === true;

  if (!isStandalone) {
    const [bundledComponents, bundledHandlers, bundledTab] = await Promise.all([
      bundleTabGroup(sharedComponentFiles),
      bundleTabGroup(tabHandlerFiles),
      bundleTabGroup(tabModuleFiles)
    ]);

    const finalModuleCode = `
window.__IS_STANDALONE__ = true;
window.__LOCALHUB_PAGE__ = 'notes';
window.__LOCALHUB_HUB_URL__ = 'Index.html';

/* ==========================================================================
   SHARED COMPONENTS
   ========================================================================== */
${bundledComponents}

/* ==========================================================================
   PER-TAB HANDLERS
   ========================================================================== */
${bundledHandlers}

/* ==========================================================================
   NOTES PAGE MODULE
   ========================================================================== */
${bundledTab}

function LoadThisPage() {
  if (typeof initNotesApp === 'function') initNotesApp();
  if (typeof InitTabSaveOverride === 'function') InitTabSaveOverride();
  if (typeof InitTabLogoOverride === 'function') InitTabLogoOverride();
  if (typeof InitTabImportExportOverride === 'function') InitTabImportExportOverride();
}

/* ==========================================================================
   PAGE ROUTER (keeps #Notes?id=... deep links working)
   ========================================================================== */
function handlePageRoute() {
  const root = document.getElementById('root');
  if (root) root.innerHTML = '';
  LoadThisPage();
}

window.addEventListener('hashchange', handlePageRoute);
handlePageRoute();
`;

    // Replace this page's boot script (deterministic id, sniffing fallback)
    let replaced = false;
    const routerScript = DocClone.querySelector('script#localhub-router');
    if (routerScript) {
      const inlineScript = document.createElement('script');
      inlineScript.type = 'module';
      inlineScript.textContent = finalModuleCode;
      routerScript.replaceWith(inlineScript);
      replaced = true;
    }
    if (!replaced) {
      const scripts = DocClone.querySelectorAll('script[type="module"]');
      for (let s of scripts) {
        if (s.textContent.includes('Notes.js') || s.textContent.includes('bootNotesPage')) {
          const inlineScript = document.createElement('script');
          inlineScript.type = 'module';
          inlineScript.textContent = finalModuleCode;
          s.replaceWith(inlineScript);
          break;
        }
      }
    }
  }

  // Cleanup injected dev scripts, runtime containers, and dynamic TikZ engine tags before download
  DocClone.querySelectorAll('script[src*="livepreview"], script[src*="livereload"], #tikzjax-js, #tikzjax-css, script[src*="tikzjax"], #tikz-engine-host, #tikz-saved-fonts, .df-overlay, .df-toast, .df-menu').forEach(s => s.remove());
  ['#canvas-container', '#loading-container', '#root'].forEach(sel => {
    const el = DocClone.querySelector(sel);
    if (el) el.innerHTML = '';
  });

  const currentHTML = '<!DOCTYPE html>\n' + DocClone.outerHTML;
  const blob = new Blob([currentHTML], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  if (!markSaved) return;
  clearAllTabLocalCaches();

  const saveBtn = document.getElementById('save-btn');
  if (saveBtn) {
    const originalHTML = saveBtn.innerHTML;
    const originalBg = saveBtn.style.background;
    saveBtn.style.background = '#16a34a';
    saveBtn.title = 'Saved to file & Cache Cleared!';
    saveBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
    setTimeout(() => {
      saveBtn.style.background = originalBg;
      saveBtn.innerHTML = originalHTML;
      if (typeof window.MarkUnsavedChanges === 'function') {
        window.MarkUnsavedChanges(false, 0);
      }
    }, 2000);
  }
}

// Swaps the shared Save binding (which would build the all-in-one app) for the
// per-tab standalone builder. Called after initNotesApp() mounts the header.
export function InitTabSaveOverride() {
  const btn = document.getElementById('save-btn');
  if (btn) {
    const clone = btn.cloneNode(true); // clone drops the shared click listener
    btn.replaceWith(clone);
    clone.addEventListener('click', (e) => {
      e.preventDefault();
      // Data-file mode (D_Data_File/) decides: overwrite the data file in place, ask to
      // reconnect it, or fall back to downloading this whole HTML (embedded mode).
      if (typeof window.HandleNotesSave === 'function') window.HandleNotesSave();
      else SaveNotesStandalone();
    });
  }
  if (typeof window !== 'undefined') {
    window.SaveNotesStandalone = SaveNotesStandalone;
    if (typeof window.MountDataFileUI === 'function') window.MountDataFileUI();
  }

  // Provide MarkUnsavedChanges for standalone Notes tab
  if (typeof window !== 'undefined') {
    window.MarkUnsavedChanges = function(dirty, count = null) {
      window.__HAS_UNSAVED_CHANGES__ = Boolean(dirty);
      window.__NOTES_UNSAVED__ = Boolean(dirty);
      const unsavedCount = (typeof count === 'number') ? count : (typeof window.__NOTES_UNSAVED_COUNT__ === 'number' ? window.__NOTES_UNSAVED_COUNT__ : (dirty ? 1 : 0));
      window.__NOTES_UNSAVED_COUNT__ = unsavedCount;
      const currentBtn = document.getElementById('save-btn');
      if (currentBtn) {
        const badge = currentBtn.querySelector('.save-badge');
        if (dirty && unsavedCount > 0) {
          currentBtn.classList.add('has-unsaved');
          if (badge) {
            badge.textContent = unsavedCount > 99 ? '99+' : String(unsavedCount);
            badge.style.display = 'flex';
          }
          const changeText = unsavedCount === 1 ? '1 unsaved block change' : `${unsavedCount} unsaved block changes`;
          currentBtn.title = `SAVE APPLICATION (${changeText})`;
        } else {
          currentBtn.classList.remove('has-unsaved');
          if (badge) {
            badge.textContent = '';
            badge.style.display = 'none';
          }
          currentBtn.title = 'SAVE APPLICATION';
        }
      }
    };

    // Immediately restore badge count if unsaved changes exist upon mount
    if (window.__NOTES_UNSAVED__ || window.__HAS_UNSAVED_CHANGES__) {
      window.MarkUnsavedChanges(true, window.__NOTES_UNSAVED_COUNT__);
    } else {
      window.MarkUnsavedChanges(false, 0);
    }
  }
}
