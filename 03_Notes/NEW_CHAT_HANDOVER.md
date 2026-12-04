# Handover for a new chat — TeXidian (Notes tab of Local_HUB)

Paste this into the new chat as the first message (or tell it to read this file).

## Where you work

- Repository: `Amiya-Das-2004/Local_HUB`. You work in a cloud copy of it, not on my computer.
- Work **only on the `Notes` branch**: commit there and push with `git push -u origin Notes`.
  Never push to `main` or any other branch, never merge, and never open a pull request unless I ask.
- Only change files in `03_Notes/`, the shared files the Notes tab needs in `00_Components/`,
  and the generated `Standalone/TeXidian.html`. Don't touch the other tabs.
- My data file (`Diary.json`) and my own HTML copy live on **my computer**, not in the repo.
  For tests, make your own demo notes in the page. If you need a file from me, ask me to attach it.
- Read `03_Notes/HANDOFF.md` (rules, testing tips) and `03_Notes/Notes.md` (every file and
  function, with line ranges) before you change anything.

## How the code is built

- Plain JavaScript, one job per file, files grouped in lettered folders (`A_…`, `B_…`, `K_References/`, …).
- The Notes page loads the modules from source (`03_Notes/Tab_Notes/Notes.html`).
  `Standalone/TeXidian.html` is ONE file with everything inside; it is built from the modules.
- **Every new module must be registered in BOTH bundle lists:**
  `03_Notes/Tab_Notes/Tab_Save_Handler.js` (`tabModuleFiles`) and `00_Components/05_Save_Button.js`.
  In the standalone file all modules share one scope, so top-level names must be unique
  (prefix private helpers, e.g. `refsXxx`, `coXxx`).
- Saved data: everything lives in `NotesState` and goes to the notes file (`Diary.json`) only when I
  press **Save**. Changes in between show as "unsaved" on the Save button.
  - `normalizeNotesPayload` and `sanitizeNote` in `00_State.js` keep only fields they know.
    A new top-level field or note field must be added there, or it is lost on load.
  - Make new data count as unsaved (see the fingerprints in `00_State.js`).
- Keep these working (a Claude skill uses them): `window.NotesState`, `SaveNotesState`,
  `initNotesApp`, `GetNotesUnsavedChangesCount`, `window.TeXidianAPI` (add, never remove).

## How to work (my preferences)

1. **Ask me when something is unclear. Don't assume.** For bigger work, read the code first,
   give me a short plan in simple words, and **wait for my OK**.
2. Explain things simply, with little jargon. I am still learning (e.g. three.js).
3. Never break or lose existing notes: old notes must open as before. Keep the Save button behaviour.
4. No new tools or servers that I have to run, unless you ask me first.
5. Work in phases: change → test → update docs → commit → push to `Notes`.
6. **Test before you say it works.** Use the Playwright/Chromium that is installed:
   test both `03_Notes/Tab_Notes/Notes.html` (through a local `python3 -m http.server`) and the
   rebuilt `Standalone/TeXidian.html`, including from `file://` when it matters. Check light and
   dark mode, and a small window (about 1000×700). Take screenshots of UI changes and show me.
   `HANDOFF.md` has the test tips: no CDN access, so route CDN files to local copies; use the
   Tailwind v3 Play CDN, not v4.
7. After every change, update `03_Notes/Notes.md` (folder tree, imports, function tables with line
   ranges), plus `HANDOFF.md` and `G_Automation/TeXidian_API.md` when relevant.
8. Rebuild `Standalone/TeXidian.html` from the source page's own save function, so the bundle is real.
9. Look and feel: inline SVG icons (`03_Notes/04_Icons.js`), no emoji as icons. Keep to the
   stacking order in `Notes.md` (modals 200, menus 150/300, toasts 400). Check readable contrast.
10. At the end: a short summary in plain words, what I need to do on my side, and any choices I may
    want to change.

## The next feature: 3D views with three.js (not started)

I open TeXidian in Chrome **straight from disk (`file://`)** and save with the Save button into `Diary.json`.

Already checked in Chrome on `file://`:
- `<script src="lib/…js">` (a normal script) works.
- `<script type="module" src=…>`, `import()` and `fetch()` of local files are **blocked**.
- Module code written inside the HTML works (TeXidian is built that way), and WebGL works.

What I want:

1. **three.js fully offline.** One fixed version (0.160.0) plus OrbitControls, built once into a
   normal script (e.g. `lib/three/three-bundle.js` that sets `window.THREE`). Load it only when a
   note shows a 3D block. Ask me where `lib/` must sit relative to the HTML file I open.
2. **A "3D view" block** (like the TikZ block):
   - Edit mode (code + optional data) and view mode (a 3D picture I can rotate, zoom and pan).
   - An error in one block shows inside that block; the app keeps working.
   - Chrome allows only a few 3D views at once: draw a block only when it is on screen or clicked,
     and free it when hidden.
   - It saves and loads with `Diary.json` like other blocks.
3. **A function library, like LaTeX macros:**
   - Each stored function has a name, a one-line description, settings with default values, and code.
   - In a block I call it by name, e.g. `lib.densityVoxels(data, { threshold: 0.5, colormap: "viridis" })`,
     changing only the settings I need.
   - "Import a copy" puts an editable copy into one block (like importing a stored TikZ template);
     the library version stays unchanged.
   - Buttons: "Save as library function" from a block, and a small library manager
     (view, edit, duplicate, delete).
   - Editing a library function updates every block that calls it by name; imported copies don't change.
   - Look at how TikZ templates are stored (`NotesState.tikzTemplates`,
     `B_Editor_View/01_Blocks/Tikz_Templates*.js`) and how macros work (`globalMacros`).
4. **Start the library** from my file `lesson1_density_field.html` (ask me for it):
   `setupScene`, `colormap` (viridis), `densityVoxels` (threshold), `domainOutline`, `axes`, and a
   slider helper. Later: a deformed mesh with a displacement-scale slider, and a player for
   optimisation iterations.
5. **Getting my results in** (from Julia / Gridap), working from `file://`:
   - small results: a pasted JSON `{ nx, ny, nz, rho: [...] }`;
   - big results: a small `.js` data file loaded by a normal script tag.
   - Show me the few lines of Julia to write it.

Open questions to ask me before starting:
- which HTML file I open, and where it sits in my LocalHUB folder;
- whether code in notes shared by others should only run after a click;
- what the PDF export should show for a 3D block (a saved snapshot picture, or a placeholder).

At the end, write a short "how to use" note: how to make a 3D block, call a library function,
save a new one, and import a copy.
