---
doc_id: dl_data_terminal
doc_role: reference
doc_purpose: DL Data architecture, curator content contract, interaction and design decisions.
doc_scope: [architecture, routing, config, visual-system]
update_triggers: [architecture-change, feature-change, config-change, visual-change]
source_of_truth: true
audience: [maintainer, user]
depends_on:
  - packages/theme/src/content-schema.ts
  - packages/theme/src/routes/[lang]/data/[...record].astro
  - packages/theme/src/scripts/data-terminal/model.js
  - packages/theme/src/scripts/data-terminal/controller.js
  - packages/theme/src/scripts/data-terminal/session.js
  - packages/theme/src/scripts/data-terminal/window.js
  - packages/theme/src/scripts/data-terminal/tabs.js
  - packages/theme/src/scripts/data-terminal/drag.js
  - packages/theme/src/styles/data-terminal.css
  - packages/theme/src/components/data-terminal/FunctionKeys.astro
  - packages/theme/src/scripts/data-terminal/function-keys.js
  - packages/theme/src/scripts/data-terminal/opening.js
  - packages/theme/src/scripts/data-terminal/explorer.js
sync_targets: [translations/docs/DL_DATA.zh-CN.md]
---

# DL Data

DL Data opens at `/<locale>/data/`; each source retains a permanent `/<locale>/data/AF-000001/` address. The About DL Data button is temporarily an inert `aria-disabled` placeholder with no link or modal action. The experimental page is directly addressable; this source push does not publish an npm version. BaseHead and the generic filesystem/session, native input/renderer and read-only reader used by About are reused. DL Data supplies its own entries and source-window adapter; About's modal, window state, stored preferences and backdrop are not mounted.

## Current surface

The page fills the viewport with the terminal as the main workspace. A small DL Data header and return link sit above a multi-panel workspace: directory, native file list, relation view and command console are visible together. Startup runs a real `ls -l` in the archive filesystem, without a fake connection delay. The reference-inspired CRT material is shared by the screen bezel, directory, header tasks and floating-window bars: mint-green phosphor, grey-white text, fine luminous rules, bracketed controls, filled selection strips, static scanlines and a rounded dark vignette. The existing block cursor remains; no flicker, animated scan sweep, distortion filter or extra font is added. External iframe content keeps its native colors rather than being filtered. There is no article introduction, metadata column or embedded white webpage on entry. Native panels are mounted on entry; external sources remain closed.

Selecting a source or running `open <AF-id>` opens its own bounded, non-modal source window. Multiple dialogs remain visible together. The first window in a batch uses the CSS-centred position; additional new windows cascade in bounded 44px steps. Closing the last window resets the cascade, so the next batch starts centred. Activating, minimizing or restoring an existing window preserves its position and does not advance/reset the cascade; partial closes do not reset it. It has a title, original-tab arrow, minimize/restore and close buttons. The console remains behind the window and can still accept commands. The header contains a compact source tab strip. Each opened source owns its dialog, iframe, position and minimized state; the header is a window task toolbar. Activating a task raises/restores its window without hiding the others or reloading any document. Reopening the same record selects its existing tab. Closing a tab releases that frame, closing the active tab selects an adjacent one, and closing the last tab dismisses the window. Minimize hides only that window into the header task toolbar; its task restores it at its previous position. Root entry, direct record permalinks, refresh and cached-page restoration all start with no source windows. A permalink selects the archive context only; clicking a source or issuing an explicit open/restore command creates its window.

The directory and console own their scroll areas; there is no bottom-strip terminal or page-height overflow. On narrow screens the collapsible directory moves above the console and occupies at most 28dvh. The source window remains inset from the viewport edges. The same native textarea input/renderer supports IME and touch keyboards, a current-directory prompt and block cursor. Mouse navigation does not append terminal history. Reduced-motion and hidden-page cursor handling follow the existing renderer.

## Source files

Curator-owned files live in `src/content/dl-data/*.md`, loaded by the existing `dlData` collection. The frontmatter is structured data; Markdown bodies are not rendered. A minimal entry is:

```yaml
---
recordId: AF-000017
title: My source
category: internet-archaeology
sourceUrl: https://example.org/document
---
```

Stable IDs match `AF-` plus six digits; filenames do not determine URLs. Duplicate IDs and broken/self relations fail route generation. Categories are populated one-level slugs. `previewUrl` optionally chooses a directly readable version of the resource. Existing author, type, publication/index dates, source, summary, note, language, translation, tag and relation fields remain accepted data, but none requires a visible archive panel. Type defaults to WEBSITE; author/source/summary default empty, and dates are optional. The existing demo notes are preserved as data rather than displayed articles.

Personal archive files are not starter-managed content and upgrades must not overwrite them. The package does not inject the demo's sixteen records into consumer projects. Empty collections show an empty surface. No external document is mirrored and no new dependency/backend/account is added.

## Commands and navigation

`session.js` supplies the existing About `createFilesystem`/`createTerminalSession` with read-only link files at `/archives/<category>/AF-000001.url`. These are actual InternetShortcut descriptors containing the selected HTTPS URL, not fetched or fabricated copies of the external document. `ls [-l|-a|-la|-al] [path]`, `cd [path]`, `cd..`, `pwd`, `cat`, `vi`, `vim`, `view`, `help` and `clear` use the existing parser/session. Relative/absolute paths, quoted input, Tab path completion and current-directory prompts are shared. Bare AF IDs are accepted as file-reading aliases. No second implementation of ls/cd lives in the archive model.

`cat` prints the link file; `vi`/`vim`/`view` open it in the existing read-only text reader. While reading, the directory is hidden and the source window is closed; `q`, `:q`, `:q!` or Escape restore the directory/source view. Existing j/k, arrow, PageUp/PageDown and Home/End document navigation remains. This is the About read-only reader, not a full Vim editor; no external text fetch, save or write is advertised.

`window.js` supplies `open` (without an ID), `close`, `minimize`, `maximize` and `restore` for the source pane. Close releases the active source tab, selecting another if available; minimize hides only the targeted window while preserving its loaded source and all neighbours. Open/restore reveal the window and the selected tab. Entering the vi reader hides the source window but keeps its tabs available. In the multi-window workspace, maximize enlarges only the targeted dialog within the desktop; restore returns its normal placement. The generic standalone window controller retains its guarded optional native-fullscreen implementation, but independent source dialogs use workspace maximization.

Archive-specific `open <AF-id>`, `search`, `random`, `download` and `whoami` remain in the independent model. Search results replace the left list. A download command prints an available URL, never a fake completed transfer. No application command invokes an operating-system shell.

`controller.js` connects mouse navigation and shell state without logging mouse operations. URL parameters `q`, `dir` and the root-only `cwd=/` preserve navigation context; browser back/forward synchronizes the shell directory/prompt. Static source routes retain canonical/alternate metadata and sitemap discovery, without becoming blog articles, Pagefind entries or new AI-readable exports. Original metadata still supports search and head descriptions. About's existing nine-language terminal messages are supplied to the shared engine.

## Iframe lifetime and limits

The initial HTML contains an inert dialog template, with no live source window or iframe. No external source request is made until a user explicitly opens a source in the interface or command line; merely loading its permalink does not open a window. The titled iframe uses no referrer and a sandbox allowing scripts, same-origin access, forms and popups, without granting top navigation. Only configured HTTPS sources are used; no arbitrary address bar or proxy is added. Closing a source tab unloads its iframe; switching tabs does not. Page exit releases every source and clears the ephemeral tab strip. Tabs are not persisted to storage or automatically reopened on a root entry. The external-tab arrow remains available for sources that prohibit framing or require unsupported browser capabilities. A load event is never treated as proof that remote content rendered successfully. Escape closes the source window while focus is in the host page; the close button remains accessible above cross-origin iframe content.

External availability and browser appearance remain user acceptance concerns under [Validation policy](VALIDATION_POLICY.md).

## Design revision — 2026-12-09

User feedback replaced the first record-detail layout with a full-window source explorer. The terminal must expose the actual external material and keep input usable, rather than surround each link with an authored article. The initial explanatory copy, metadata, latest operation and per-click transcript were removed. Subsequent exploration tools retain the terminal-first, explicitly opened window model.

The previous simulated DL Data download and its timer/styles remain removed. Legacy `about.modals.dlData.title/subtitle` fields are accepted but unused; `about.sidebar.dlData` still labels the About entry. Historical research links and the original curated sources remain in Git and the individual source files.

The following feedback established terminal-first presentation: external white webpages must be temporary windows rather than the permanent workspace. The source dialog is now closed at root entry, the console remains a usable panel, and actual resource access opens the separate window. Existing commands and source data are retained.

## Floating-window drag and source tabs

`tabs.js` owns the window registry, stacking order and header tasks. Every record gets a cloned dialog, its own iframe and an individually disposed `window.js`/`drag.js` instance. Window visibility, minimize/maximize and position are local to that dialog. Header activation or a click on a window raises it and synchronizes archive selection without hiding neighbours. Only the active window handles Escape; an inactive iframe has a temporary host-side focus shield until its window is raised. No cross-origin content is inspected. The controller connects tab activation to the same archive session as directory/command navigation. There is no second source-selection state or cross-origin document inspection.

Drag the title bar to move the window. Buttons and links do not initiate dragging. Pointer capture and temporary iframe pointer exclusion keep dragging across embedded content; pointerup/cancel, closing or disposal end the gesture. Position is clamped below the actual header and inside the viewport, and re-clamped on resize or restore. Minimized/maximized geometry does not overwrite the normal position. Focusing the title bar allows arrow-key movement (Shift increases the step). Each window position is local to the current page, with no storage/configuration. Header tabs scroll horizontally rather than enlarging desktop chrome; mobile tabs use a second header row. Left/right/Home/End navigate tabs and Delete closes the focused tab. Explicit labels and focus styling remain.

The later multi-window correction replaces the single tab-switched viewer: header items now locate independent windows. Closing or moving one cannot change another source’s frame or position. The task toolbar uses pressed buttons controlling dialogs, rather than exclusive ARIA tab panels.

## CRT presentation and function strip

The supplied visual reference informs material and control styling, not an archive-detail/dashboard layout. The workspace presents native exploration panels, sources remain independent windows, and entry never opens a source automatically. No timeline, fake system telemetry, header subtitle or introductory paragraph is added. The native relation tool described below opens only on request.

`FunctionKeys.astro` presents five actual shell affordances: F1/help, F2/files, F3/search, F4/random and F5/graph. `function-keys.js` connects click/host-page key events to the existing terminal; F3 uses the native controller's bounded `setInput` API to prefill `search ` and focus input. Modified/repeated/composing key events and reader mode do not dispatch these commands. The strip shows the actual current directory, or `:q / Esc` during read-only viewing; reader mode disables the action buttons. The five buttons remain touch-sized on narrow layouts. Labels use the route vocabulary, with the existing English fallback outside translated fields. The strip is initialized/disposed with the page signal and does not run its own clock or fetch resources.

The CSS is one route-owned stylesheet, with the common CRT screen overlay below independent source windows so it does not degrade external documents. Forced colors removes texture, decorative shading and text glow. The visual reference's extra article/metadata panels are intentionally not introduced. Appearance remains user-reviewed under the validation policy.

## External-only sources

Per-record `openMode: external` sends a source to its original/preview URL in a separate browser tab; the default `iframe` keeps the desktop window behavior. Directory and search anchors use a native `_blank` link with `noopener noreferrer`, an accessible new-tab hint and a small arrow. They are not intercepted into a blank internal window. Command/random launches use the same opening policy synchronously before asynchronous directory synchronization, preserving the key/click activation. External sources never allocate iframe/window-task entries.

The five demo records AF-000001 (PDF), AF-000003 (arXiv), AF-000004 (MIT), AF-000006 (EFF) and AF-000009 (W3C) are explicitly external following browser testing: the PDF cannot render in the sandbox and the other four enforce frame-ancestors/X-Frame-Options restrictions. AF-000001 opens the accessible Raspberry Pi PDF in the browser rather than using the Oxford source's access challenge. Curators can set this field for other sources. No cross-origin DOM probing, unreliable iframe load/error inference, proxy or header bypass is introduced; unmarked sources are not promised automatic runtime failure detection.

## Native exploration windows — 2026-12-09

`explorer.js` adds two views over the existing archive data, using the same `tabs.js` registry and independent drag/minimize/maximize/close lifecycle as source windows. F2 or `files` focuses the mounted file panel (the standalone view can also be mounted inside the shared window registry): the page directory on the left and source IDs/titles/types in the main file list, with the actual path and count. Directory navigation uses the shared shell's `cd`; shell search/category changes refresh the list. Click selects a row, Up/Down/Home/End move selection, and Enter, double-click or the explicit open link opens the resource using its existing iframe/external policy. The selected row also offers Relations.

F5 or `graph [AF-id]` focuses the mounted relation panel centred on the specified/current source. At most six neighbours come from curated `related` IDs first, then actual shared tags. Nodes label the relationship basis; no unrelated filler or generated edges are added. Clicking a node pivots the relation view without fetching/opening that source; its open link accesses the focused source. Graph exploration has its own pivot, while file paths and source opening retain the shared archive session. Narrow screens present the same nodes as a scrollable list instead of squeezing the diagram.

Native windows contain no iframe and make no external requests. Source windows, file browsing and relation exploration coexist in the header task strip; selecting an existing tool preserves its state and position. Both native panels are visible on initial entry, reload and direct permalinks, without opening external resources. Closing every type of window resets the next window to the centre. A title-bar maximize button works for source and standalone native windows. This adds functional information density without restoring the rejected article-summary/metadata dashboard.

## Multi-panel correction and close controls — 2026-12-09

The reference contains simultaneously visible information panels. Hiding the native tools behind F2/F5 left the main screen sparse, so files and relations now mount directly in the workspace beside the directory, above a bounded console. F2/F5 focus those panels rather than create duplicates. Mobile stacks the panels in one scrollable workspace; the command surface keeps its own bounded height. Explicit vi/view temporarily takes over the workspace.

Window activation raises/restores the existing dialog and updates selection without executing another asynchronous `open`. This prevents a close gesture from racing with an activation-triggered open that could recreate the closed dialog. Long titles are ellipsized within a zero-minimum-width grid/flex title bar; close controls retain fixed width inside the window edge. Focused native-DOM tests cover initial panel rendering, no default source request, activation/close and focusing tools without duplicate dialogs. Browser appearance remains user-owned validation.

## Source-opening verification — 2026-12-09

All sixteen resources were exercised in the browser, and twenty-one source/preview/download URLs were checked by HTTP. Eleven resources render inside the sandboxed viewer; five open externally. A PDF URL (case-insensitive `.pdf`, including query/hash suffixes) always opens externally even if marked `iframe`, because Chrome blocks its PDF plugin inside this sandbox. External directory/search/file/graph links use native new-tab anchors; commands launch the same URL synchronously from user activation and allocate no blank internal window. Every embedded viewer also has a labelled external-open link below the document, in addition to its title-bar arrow. No automatic cross-origin failure detection is claimed.

The dev server had retained a generated content store without the new `openMode` field. Removing that generated cache and restarting regenerated the policy correctly; no dependency source was changed. A production build independently includes these flags. Browser checks confirmed all five external launches, no internal dialogs for those resources, the viewer's close control and the inactive About entry. The About placeholder is deliberate until the feature is ready; legacy progress animation remains removed.
