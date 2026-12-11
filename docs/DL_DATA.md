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
  - packages/theme/src/scripts/data-terminal/confirm.js
  - packages/theme/src/scripts/data-terminal/completion.js
  - packages/theme/src/scripts/data-terminal/atlas/pan.js
  - packages/theme/src/scripts/data-terminal/atlas/zoom.js
  - packages/theme/src/scripts/data-terminal/explorer.js
  - packages/theme/src/scripts/data-terminal/atlas/model.js
  - packages/theme/src/scripts/data-terminal/atlas/views.js
  - packages/theme/src/scripts/data-terminal/atlas/knowledge.js
  - packages/theme/src/scripts/data-terminal/navigation.js
  - packages/theme/src/scripts/data-terminal/personal/data.js
  - packages/theme/src/scripts/data-terminal/personal/store.js
  - packages/theme/src/scripts/data-terminal/personal/workspace.js
  - packages/theme/src/scripts/data-terminal/personal/preferences.js
sync_targets: [translations/docs/DL_DATA.zh-CN.md]
---

# DL Data

DL Data opens at `/<locale>/data/`; each source retains a permanent `/<locale>/data/AF-000001/` address. The About DL Data button is temporarily an inert `aria-disabled` placeholder with no link or modal action. The experimental page is directly addressable; this source push does not publish an npm version. BaseHead and the generic filesystem/session, native input/renderer and read-only reader used by About are reused. DL Data supplies its own entries and source-window adapter; About's modal, window state, stored preferences and backdrop are not mounted.

## Current surface

The page fills the viewport with the terminal as the main workspace. A small DL Data header and return link sit above a multi-panel workspace: directory, native file list, Knowledge Atlas and compact command console are visible together. Startup runs a real `ls -l` in the archive filesystem, without a fake connection delay. The reference-inspired CRT material is shared by the screen bezel, directory, header tasks and floating-window bars: mint-green phosphor, grey-white text, fine luminous rules, bracketed controls, filled selection strips, static scanlines and a rounded dark vignette. The existing block cursor remains; no flicker, animated scan sweep, distortion filter or extra font is added. External iframe content keeps its native colors rather than being filtered. There is no article introduction, metadata column or embedded white webpage on entry. Native panels are mounted on entry; external sources remain closed.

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

Per-record `openMode: external` and sandbox-incompatible PDFs request the route-owned CRT confirmation dialog (`confirm.js`). It states that the URL requires an external browser window and displays the full URL. Normal directory/search clicks, central double-click/Enter and terminal opens share this path. Only the confirm button synchronously calls window.open with noopener/noreferrer; Cancel or Escape opens nothing and returns focus. External sources never allocate iframe/window-task entries. The default iframe policy retains the desktop source-window behavior. Native anchor targets remain the no-JavaScript/modifier-key fallback.

The five demo records AF-000001 (PDF), AF-000003 (arXiv), AF-000004 (MIT), AF-000006 (EFF) and AF-000009 (W3C) are explicitly external following browser testing: the PDF cannot render in the sandbox and the other four enforce frame-ancestors/X-Frame-Options restrictions. AF-000001 opens the accessible Raspberry Pi PDF in the browser rather than using the Oxford source's access challenge. Curators can set this field for other sources. No cross-origin DOM probing, unreliable iframe load/error inference, proxy or header bypass is introduced; unmarked sources are not promised automatic runtime failure detection.

## Native exploration windows — 2026-12-09

`explorer.js` adds two views over the existing archive data, using the same `tabs.js` registry and independent drag/minimize/maximize/close lifecycle as source windows. F2 or `files` focuses the mounted file panel (the standalone view can also be mounted inside the shared window registry): the page directory on the left and source IDs/titles/types in the main file list, with the actual path and count. Directory navigation uses the shared shell's `cd`; shell search/category changes refresh the list. Click selects a row; double-click or Enter opens it using its existing iframe/external policy. Up/Down/Home/End move selection. The selected row also offers Relations.

F5 or `graph [AF-id]` focuses the mounted Atlas. Every point represents one indexed record, with exactly the same identities as the selected directory. Selecting an article changes only its highlight. Stage headings organize works without creating concept/person points or filtering away the map. Full-topic scope, zoom, scrolling and collapsed groups survive record selection. Network edges come only from explicit document-to-document relations or curator-owned related IDs; common tags do not generate lines.

Native windows contain no iframe and make no external requests. Source windows, file browsing and relation exploration coexist in the header task strip; selecting an existing tool preserves its state and position. Both native panels are visible on initial entry, reload and direct permalinks, without opening external resources. Closing every type of window resets the next window to the centre. A title-bar maximize button works for source and standalone native windows. This adds functional information density without restoring the rejected article-summary/metadata dashboard.

## Multi-panel correction and close controls — 2026-12-09

The reference contains simultaneously visible information panels. Hiding the native tools behind F2/F5 left the main screen sparse, so files and relations now mount directly in the workspace beside the directory, above a bounded console. F2/F5 focus those panels rather than create duplicates. Mobile stacks the panels in one scrollable workspace; the command surface keeps its own bounded height. Explicit vi/view temporarily takes over the workspace.

Window activation raises/restores the existing dialog and updates selection without executing another asynchronous `open`. This prevents a close gesture from racing with an activation-triggered open that could recreate the closed dialog. Long titles are ellipsized within a zero-minimum-width grid/flex title bar; close controls retain fixed width inside the window edge. Focused native-DOM tests cover initial panel rendering, no default source request, activation/close and focusing tools without duplicate dialogs. Browser appearance remains user-owned validation.

## Source-opening verification — 2026-12-09

All sixteen resources were exercised in the browser, and twenty-one source/preview/download URLs were checked by HTTP. Eleven resources render inside the sandboxed viewer; five open externally. A PDF URL (case-insensitive `.pdf`, including query/hash suffixes) always opens externally even if marked `iframe`, because Chrome blocks its PDF plugin inside this sandbox. External directory/search/file/graph links use native new-tab anchors; commands launch the same URL synchronously from user activation and allocate no blank internal window. Every embedded viewer also has a labelled external-open link below the document, in addition to its title-bar arrow. No automatic cross-origin failure detection is claimed.

The dev server had retained a generated content store without the new `openMode` field. Removing that generated cache and restarting regenerated the policy correctly; no dependency source was changed. A production build independently includes these flags. Browser checks confirmed all five external launches, no internal dialogs for those resources, the viewer's close control and the inactive About entry. The About placeholder is deliberate until the feature is ready; legacy progress animation remains removed.

## Knowledge Atlas — 2026-12-10

The right-hand panel is now **Knowledge Atlas**. It uses a small declarative view system with separate content, projection and renderer ownership, without adding React, AI calls or runtime code generation. `atlas/model.js` resolves the active topic and view and projects existing record relations/tags/dates; `atlas/views.js` holds the native DOM/SVG renderer registry. The implemented registry now supports `graph`, `timeline` and `tree`. Genealogy, mechanism and custom views still require curated data and their own renderer; unsupported types are not advertised.

Optional author-owned `src/content/dl-atlas/*.json` topic files and `src/content/dl-knowledge/*.json` entity/relation files use the same Content Collections pipeline as records. Each topic declares a stable ID, one populated category, and ordered views with unique IDs, renderer types and optional titles. For example:

```json
{
  "id": "ai-and-computing",
  "category": "ai-and-computing",
  "views": [
    { "id": "chronology", "type": "timeline" },
    { "id": "connections", "type": "graph" }
  ]
}
```

The first declaration is the default. View buttons let the user change perspective, recorded in the `view` URL parameter for back/forward restoration. Unknown view IDs fall back to the topic's first view. Categories without declarations use the generic graph plus a timeline when at least two publication dates are known. Empty collections need no topic files. Duplicate topic/category/view identities, unsupported types and topic categories without records are rejected. Topic JSON remains personal content and is not starter-managed demo data.

Graphs show actual indexed works and explicit pairwise record relationships. Shared tags and authors do not generate graph nodes or lines. No automatic edge claims historical influence or causal descent. The directory, network, grouped view and timeline share one canonical set of record IDs, including undated records (labelled Undated). Topic membership may be shared across directories without duplicating a record inside a view.

Record-row selection and Atlas node selection both update the shared archive selection, without opening a resource. Document nodes highlight the corresponding central row; person and concept nodes filter the list through typed authorship/classification relations. Category/search changes select the first available matching record when the old one is outside that scope; zero matches leave no unrelated selected record in the Atlas. Opening a resource remains a separate action. `files`/F2 and the compatible `graph`/F5 command focus the native panels. Public person and concept nodes are supplied by the curated knowledge collection; missing historical influences and mechanisms are not generated.

The console is 132px high by default, expands on focus or its explicit control, and contracts when focus/host interaction leaves it or the user collapses it. Expanded height is bounded with CSS; vi/view still owns the full reading workspace. Resize handling stays with the existing terminal renderer. Screen scanline alpha is reduced by roughly half, retaining the CRT material and cursor without adding animation. These changes preserve the established panel layout and About's inactive entry. Browser/visual acceptance remains user-owned; this iteration uses selected technical checks only.

## Two public threads and personal workspace — 2026-12-10

Entry selects the first available curated topic unless the URL specifies another directory, while external source windows remain closed. The initial curated corpus has 70 canonical records, 86 person/concept/organization entities and 166 typed relations. **The Evolution of Intelligence** is restricted to the approved eleven-work reading list described below. **Cryptography, Privacy & Freedom** covers cryptographic foundations, public-key methods, cypherpunk writing, digital money, privacy infrastructure and quantum/post-quantum developments. The original peripheral computing/archive resources remain indexed. Topic membership remains many-to-many where explicitly selected: Turing retains one identity across themes; Shannon is no longer in the narrowed AI list. The crypto view's extra computation links are explicit editorial context, not claims that each linked document is cryptographic research.

### Public data ownership and relation meaning

`dlData` owns document/project URLs and bibliography; `dlKnowledge` owns people, concepts and relations; `dlAtlas` owns topic membership, roots and available views. Topic `recordIds`, `entityIds` and `rootId` refer to canonical identities, rather than copied records. For topics with a populated recordIds list, that public list is authoritative. Classification does not automatically add public works. Personal linked records can extend a local theme. Derived directories and directoryOrder are shared by the sidebar, index, Atlas and virtual filesystem; a withdrawn public record retains its permanent URL and can be found in the full archive without leaking back into the narrowed topic. `verified` means the bibliographic identity/date/version was checked against an identified source, not that the entire work was read, every assertion was verified, a publisher grants free access or an iframe was browser-tested. `edition` distinguishes the original work from the linked translation, reprint, revision or archive entry; `verificationSources` retain the relevant locators.

Relations have stable IDs, `from`, `to`, `type`, `basis`, `evidence` URLs and optional notes. Supported meanings are `influenced`, `builds_on`, `extends`, `challenges`, `implements`, `authored_by`, `belongs_to`, `precedes`, `related_to` and `cites`. Direction is literal: a document `authored_by` a person; a later document `cites` the earlier document. Authorship and citation roles are validated. Historical/source assertions require evidence; `curation` is allowed only for classification/general association. The public corpus deliberately uses sparse direct claims, such as the Bitcoin white paper citing b-money and Hashcash, while theme/group assignments are labelled editorial classification. Shared tags in legacy fallback views remain weaker than typed source relations. Unknown endpoints, duplicate identities, unsupported relation types and classification cycles fail validation.

The grouped view organizes works under non-interactive stage headings, using existing classifications as editorial metadata. A work appears exactly once even when it has multiple classifications. Stage labels are not selectable graph nodes and do not assert intellectual descent. Network uses the same works, grouped in stage lanes and ordered by publication date within each group; node labels show the work ID, date, title and author. Timeline also includes every work, with undated entries last. No person or concept is projected as an extra point. Selecting a record updates its highlight without replacing the renderer. Original semantic entities and evidence remain content metadata for maintenance and personal relations; they are not visible archive items.

Virtual topic directories contain URL-descriptor aliases of the same record, so `ls`/`cat` agree with many-to-many views. The generic read-only filesystem retains its default 1,000-entry bound for About; DL Data opts into a bounded 30,000-descriptor capacity for these derived aliases. It does not duplicate or mirror documents.

### Personal editing without another global menu

Terminal `local` displays these commands and personal identities:

```text
topic research "My Research" tree
add https://example.org/paper "A paper" research
cd /home/user/research
node concept "My concept" research
link U-RECORD belongs_to concept-connectionism https://example.org/paper curation
edit U-RECORD "Revised title" https://example.org/revised
remove U-RELATION
export
import
import replace
```

Commands return generated `U-…` identities; use those actual IDs in subsequent commands. Topic creates or updates a personal theme and its view. Node creates a person, concept or organization. Add stores a URL without fetching it; personal records always open externally. Edit changes a personal title/label or record URL. Remove rejects deletions that would leave dangling references; remove affected personal relations first. Public `AF-…` documents and public entities/relations remain read-only. Linking a personal document into a public concept makes it appear in that thematic view as `[local]`, with a single primary path under `/home/user/`. Personal relation provenance is marked separately from public source assertions.

`personal/store.js` stores one versioned snapshot in IndexedDB database `anglefeint-knowledge`, object store `workspace`. A transaction must commit before success/state changes are reported. A revision check rejects stale-tab overwrites and asks the user to reload. Storage denial, quota errors, invalid data and incomplete writes leave public browsing available and do not report successful persistence. Personal writes are serialized. Local storage is a browser-profile store, not an encrypted vault or cross-device service.

`export` downloads a versioned `anglefeint-knowledge` JSON envelope containing both the public snapshot and the editable personal layer. `import` validates the complete personal bundle, merges identical identities idempotently and rejects conflicting identities. `import replace` explicitly replaces only the personal snapshot. Imported public snapshots never overwrite the site's public corpus; references must resolve against current public IDs or imported personal entities. Unknown formats, invalid roles/URLs, source-less historical claims, cycles, collisions and oversized files are rejected before writes. The MVP caps files at 2 MB and personal data at 400 records, 400 entities (including topic roots), 2,000 relations and 50 topics; validation also preserves room for a round-trippable full backup. Export regularly: clearing browser data removes the local store.

Only the console expansion preference is restored from localStorage; view selection is restored from the URL, so each topic can supply its own initial view. Personal IDs, directory names and searches are kept in URL fragments rather than request query strings; personal content is never posted to an application backend. Source URLs are contacted only when explicitly opened. A personal link is local to that browser and is not a public server permalink. Page disposal aborts UI listeners and closes the local DB connection. No account, backend graph database, AI service or runtime crawler is added. About remains an inactive placeholder, and no npm release is implied by this local implementation.

### Verification scope and content backlog

The initial reading endpoints were checked by HTTP, with original metadata checked against publisher, author, university/library or standards-agency sources. Certificate-failing copies of Shor/LSTM and the old Hashcash host were replaced with accessible author/archive copies. Some publisher landing pages still impose JavaScript verification or subscriptions; all new unconfirmed embeddings therefore use external opening. Distinguishing these access conditions from dead links is intentional; a 200 response is not proof of successful full-text reading. There is no automatic cross-origin failure inference.

Date/version decisions include Locke's late-1689 publication with a 1690 title page; Hume's 1739–1740 work; Mill's original 1843 work versus an 1882 edition; Wiener's original 1948 book versus its later second edition; Chaum's CRYPTO 1982 contribution published in 1983; Hashcash's 1997 proposal versus its 2002 paper; the 2022 ReAct preprint versus its 2023 conference publication; and final FIPS 203/204/205 dated 2024-08-13 with live NIST errata links. These are recorded per document rather than flattened into a fictional uniform date.

The user's larger reading list remains a research queue, not completed catalogue data. Still awaiting dedicated source/version/relationship work are Hartley (1749), Bain, Frege, Principia Mathematica, EDVAC, Rosenblueth/Wiener/Bigelow, Widrow–Hoff, Werbos, Hopfield, PDP, LeCun, Laplace, Samuel, Pearl, Vapnik's book, deep belief nets, word2vec, GANs, AlphaGo, BERT, Chaum's identification paper, zero-knowledge proofs, early elliptic-curve papers, Szabo/DigiCash/Ethereum, PGP and the remaining privacy projects, McEliece/Grover/Ajtai/NTRU, hybrid cryptography and agility. None is inserted as a fake record or inferred influence edge. There is no claim that the selected corpus exhausts either history.

### Map panning and terminal completion

`atlas/pan.js` pans the right panel's scroll surface with pointer dragging, including drags starting on nodes. A five-pixel threshold distinguishes clicks from pans; pointer capture keeps the drag active and its trailing click is suppressed. Touch uses the same gesture; a focused map can be panned with arrow keys. Selection still preserves map scroll and structure. Pan listeners are released when the renderer changes or the page is disposed.

`completion.js` is a DL Data-only completer over the virtual filesystem and indexed record IDs. Tab completes command names, relative/absolute directory and file paths, and AF-/U- IDs for open/graph/download. Ambiguous input expands to its common prefix and prints up to twenty candidates in the terminal; it does not execute a command. Directory completion respects cwd, file readers retain their virtual URL-descriptor paths, and download suggestions require an actual indexed download. About's completion implementation remains unchanged.

### Topic boundaries and zoom — 2026-12-11

The Atlas now follows a strict record-only projection: AI has 11 indexed works and 11 points; cryptography has 33 indexed works and 33 points. Concepts only provide non-interactive grouping captions, and authors appear on their own works. Neither adds points. Group and timeline projections preserve the same bijection, including undated works and orphan records. Shared information-theory/cybernetics/computability records keep one identity across topics. Shor's factoring paper remains in cryptography, without its former broad direct AI classification. The earlier mixed entity/document visualization has been replaced.

`atlas/zoom.js` supplies −, percentage reset, + and Fit controls for the network map. Scale ranges from 5% to 200%, adjusts both the rendered canvas and its scroll bounds, and preserves the viewport centre on incremental zoom. Fit shows the complete diagram; reset returns to 100%. Node selection preserves the map's zoom and pan because it updates highlights without replacing the renderer. Topic/view changes reset the map. Zoom controls are native labelled buttons and introduce no animation or dependency.

### Approved intelligence reading list — 2026-12-11

The user approved ten core works plus Turing as the independent introduction. No additional works are selected: Turing (1950), Locke (1690), Hume (1739–1740), Hartley (1749), McCulloch–Pitts (1943), Hebb (1949), Hayek (1952), Rosenblatt (1958), PDP Volume 1 (1986), Rumelhart–Hinton–Williams (1986), Transformer (2017). Existing AF identities remain stable; the three new books are AF-000068, AF-000069 and AF-000070. Hartley links the 1749 Volume 1 scan, Hayek links the publisher entry, and PDP links the MIT Press Volume 1 DOI; publisher access is not advertised as a free full-text download. Hartley uses the official Archive.org embed reader and Hayek the publisher page inside the source window; PDP remains external after confirmation.

The former broad AI bibliography is excluded from this topic rather than silently retained through raw category or root-graph inference. Cryptography retains its existing 33 records. Explicit topic order places Turing first, followed by the approved core reading order. A virtual ls of the AI directory must contain exactly those eleven IDs, matching the left directory, central list and all Atlas views. This is not a declaration that AI history has only eleven important works.

Document-level edges added for this selection are restricted to Rosenblatt's explicit citation of McCulloch–Pitts and his stated intellectual debt to Hebb and Hayek, with the 1958 paper as evidence. The earlier generic Turing–Transformer related shortcut is removed. No direct Locke–Hume–Hartley or philosopher-to-neuron influence chain is inferred from chronology alone.

### Topic-adaptive presentation and frame audit — 2026-12-11

The AI connections view now declares layout: lineage with six reading stages: Turing as an independent introduction, experience/association, neural computation/learning, the perceptron, distributed representation, and attention/Transformer. Stage IDs contain the same eleven canonical works exactly once, validated at build time. The native graph renderer arranges them as vertical bands on a 640px canvas with one or two works per row, initially fitted to panel width. Only documented edges get arrows; stage order is an editorial reading guide, not a newly asserted influence chain. Pan/zoom and selection-only highlighting remain. Cryptography defaults to the grouped branch/tree view and retains its 33 records; changing directories resets the view to that topic's declared default, while an explicit URL view still restores through navigation. The central file panel is unchanged.

The directory is wider on desktop and medium layouts, with shallower list indentation, wider title space, normal word wrapping and more vertical spacing. It retains the same records and opening interactions. No screenshot or layout measurement was performed for this iteration.

All eleven AI opening endpoints were checked by HTTP. Four permit embedding and were exercised inside the existing sandbox: Locke's and Hume's Gutenberg HTML texts, Hartley's official Archive.org BookReader embed (actual scan images loaded), and Hayek's Chicago Press catalogue page. The latter is a catalogue/description, not the full book. Four original endpoints restrict framing: McCulloch–Pitts' Springer landing, Hebb's Routledge entry, PDP's MIT Press endpoint, and Transformer on arXiv. Three direct PDFs (Turing, Rosenblatt, backpropagation) remain external because of the current sandbox/PDF-viewer limitation, not because all their hosts forbid frames. These seven still show external confirmation. No frame-policy bypass, PDF library, proxy or removal of the sandbox was introduced. Loaded public text/scan content was inspected for the four frame cases; the HTTP 200/load event alone was not treated as success.

### PDF and alternate reading endpoints — 2026-12-11

Superseding the seven external-only AI endpoints above, all eleven approved AI works now have iframe reading endpoints. Turing uses an SFU-hosted HTML transcription; McCulloch–Pitts and Rosenblatt use CMU PDFs; backpropagation uses Hinton's Toronto PDF; Transformer uses the arXiv PDF; PDP Volume 1 uses the complete Gwern-hosted scan. Original bibliographic source URLs remain separate and are used by the source/fallback arrows. Gutenberg and Hartley's Archive reader remain unchanged. Hebb uses a **publisher preview**, not the complete book. Hayek uses the unrestricted `sensoryorderinqu00haye` scan in the official Archive reader; a different restricted scan was rejected during verification. Restricted access is labelled in the window footer via `readingNote`.

Curator-owned `previewFormat: pdf` plus `openMode: iframe` opts a public record into the browser's native PDF viewer. Only these verified PDF frames omit the HTML sandbox, which otherwise disables native PDF viewing; ordinary HTML keeps its sandbox and no framing headers are bypassed. This exception is editorial, not inferred from arbitrary URLs or offered to imported personal records. Unverified PDF URLs and explicit external records retain confirmation. No PDF dependency, proxy, copied PDF assets or new routes are needed. Browser settings that force PDF downloads and browser-specific PDF support still apply.

Scoped browser verification exercised all eleven source windows: three HTML texts, two Archive BookReaders with actual scan images, and six native PDFs. PDF viewers reported successful loading for McCulloch–Pitts (21 pages), Rosenblatt (23), backpropagation (4), Transformer (15), Hebb's publisher preview (38) and PDP Volume 1 (563). These observations establish the checked endpoints in the test browser, not universal browser compatibility or unrestricted full-book access for Hebb. Twelve focused opening/window/controller/knowledge tests, scoped lint, types, document metadata, repository formatting and one production build passed. No broad demo regression or screenshots were run.

### Controlled readers and terminal controls — 2026-12-11

User feedback demonstrated blank windows for Hartley, Hayek and backpropagation despite the earlier Chrome-only checks. Those three now use `data-terminal/reader.js` in a locally controlled iframe. Hartley and Hayek use direct public scan images with page order taken from the Archive IIIF manifests, rather than embedding Archive's application. Their alternate image service is tried on image errors. Backpropagation uses a CORS-permitted UCLA teaching copy of the same 1986 paper and lazily loaded PDF.js 5.4.624, with its public worker API. Original source URLs remain unchanged. The reader provides page navigation, fit/zoom, real loading/failure/retry states and an optional text transcript when PDF text is available. Loading/rendering has a 25-second deadline; closing cancels the worker/document/render lifecycle. Only one page is drawn at a time with a bounded canvas pixel budget. These controlled iframes keep the ordinary HTML sandbox. No proxy, copied documents, server account or new route is introduced. Other native PDF entries retain the explicit policy documented above; this is not a claim that every browser renders those identically.

Atlas view selection now uses a labelled group of bracketed buttons with `aria-pressed` and native keyboard activation, replacing the OS-rendered select menu. The four-region layout, topic membership and record-to-node counts remain unchanged. Panel chrome now uses square instrument-like edges, numbered region headings, an aligned three-column file header, quieter path strips and restrained warm labels alongside phosphor green. The reader uses a dark work surface around the original paper/scan, without tinting the source itself. No signature animation was removed or added.

Scoped browser checks confirmed actual loaded scan images and next-page navigation for Hartley/Hayek, PDF canvas content and next-page navigation for backpropagation, and an injected network failure followed by successful retry. These are the tested browser's results; the user's browser is not directly accessible through that test session. Seventeen focused policy/window/explorer/controller/knowledge tests passed. No screenshots or visual measurements were performed.

### All eleven AI readers: navigation and zoom audit — 2026-12-11

All eleven approved works were exercised individually in the local test browser: open inside DL Data, forward/back navigation, zoom in/out, and a last-page/segment jump. The three remaining continuous HTML entries lacked application pagination: Turing now uses the 28-page PDF supplied by David Evans's University of Virginia course; Locke and Hume use the same Gutenberg works via GITenberg's CORS-permitted plain-text mirrors. The local reader's `text` mode splits continuous text at paragraph/space boundaries without losing content, renders it through textContent, and adjusts font size for zoom. Its numbered **reading segments are not original print pages**, explicitly labelled in the footer. Public source URLs and canonical AF identities are unchanged. No full source files are copied into the site.

| Work              | Reading extent tested                             | Open / navigation / zoom |
| ----------------- | ------------------------------------------------- | ------------------------ |
| Turing            | 28 PDF pages                                      | Passed                   |
| Locke, Volume I   | 146 reading segments                              | Passed                   |
| Hume              | 228 reading segments                              | Passed                   |
| Hartley, Volume I | 552 scanned images                                | Passed                   |
| McCulloch–Pitts   | 21 PDF pages                                      | Passed                   |
| Hebb              | 38 publisher-preview pages, **not the full book** | Passed                   |
| Hayek             | 240 scanned images                                | Passed                   |
| Rosenblatt        | 23 PDF pages                                      | Passed                   |
| PDP, Volume I     | 563 PDF pages                                     | Passed                   |
| Backpropagation   | 4 PDF pages                                       | Passed                   |
| Transformer       | 15 PDF pages                                      | Passed                   |

Six entries use the local controlled PDF/scan/text reader; five retain the browser's native PDF reader, whose actual page-number and zoom controls were exercised. The last-page counts include scan covers/end matter and depend on the linked edition. This is a complete eleven-entry check in the test browser, not a claim to have controlled the user's own browser. The existing published-preview limitation for Hebb remains.

### Loading feedback and console emphasis — 2026-12-11

The local PDF reader reports PDF.js byte-transfer progress: known positive totals show a bounded percentage and received/total KiB or MiB; unknown totals keep the progress element indeterminate. Rendering starts a separate indeterminate stage after receipt rather than treating downloaded bytes as a ready page. Existing failure/retry and cancellation remain; no synthetic percentages or estimated completion times are shown. Source windows also show a dark indeterminate waiting overlay before the remote/local reader responds. A cross-origin iframe load event only dismisses that initial overlay; it does not verify PDF rendering or expose remote transfer progress. Native PDF entries retain their own browser reader's progress controls. Loading elements have status/progress semantics and the waiting skin supports reduced motion.

The file path strip now reflects the directory plus `$ ls` (or a search expression). Flat TUI title strips, command labels, dotted file rules and focused-console emphasis replace the more engraved archive-panel accents, retaining the four-region layout, phosphor palette and existing effects. No transcript entry or pretend command execution is added for these labels. Sixteen focused loading/policy/window/controller/explorer tests passed; visual acceptance remains user-owned, with no new browser or screenshot regression for this adjustment.

### Two public themes only; cryptography narrowed — 2026-12-11

The public directory now contains only The Evolution of Intelligence (the unchanged eleven works) and Cryptography, Privacy & Freedom (six works). Computing history, Internet archaeology, science/mathematics and datasets are removed from the public menu. Public topic membership is authoritative whenever topics are declared; unselected public records no longer regain a directory through their original category. Personal folders and no-topic archive configurations retain their existing behavior.

Cryptography is reduced from 33 entries to Shannon's Communication Theory of Secrecy Systems (1949), Diffie–Hellman's New Directions in Cryptography (1976), Chaum's Blind Signatures for Untraceable Payments (CRYPTO 1982 proceedings published 1983), May's Crypto Anarchist Manifesto (1988), Hughes's A Cypherpunk's Manifesto (1993), and Bitcoin (2008). Its default view is a timeline, with graph/tree still available. This is an editorial reading route from secrecy/public cryptography toward personal privacy and decentralized trust, not a claim that those six form a single causal chain. Cold War institutions provide important background; Shannon's classified predecessor dates to 1945, and later public-key work also explicitly addresses civilian/commercial communications. No algorithm catalogue, privacy-tool list or post-quantum branch remains in the active theme.

Active discovery contains 17 unique public works. Sidebar/index totals, ordinary search, random discovery, ID completion and the virtual directory use that active set; each Atlas still has one point per listed work. Withdrawn source files, semantic evidence and permanent routes are retained for compatibility. Explicit direct access can reveal the requested legacy work without restoring its former menu; there is no duplicate entity or invented influence edge. Personal linked records can still extend the user's local themes.

### Evolution of Cyberpunk: ten-work skeleton — 2026-12-11

The sidebar now adds **Evolution of Cyberpunk**, a retrospective reading route titled _From Mechanical Life to Digital Civilization_. It uses the user's ten-work minimum: Man a Machine (1747), Darwin among the Machines (1863), The Machine Stops (1909), Cybernetics (1948), Man-Computer Symbiosis (1960), Simulacron-3 (1964), The Shockwave Rider (1975), True Names (1981), Neuromancer (1984), and Snow Crash (1992). Frankenstein, Metropolis, Mirrorshades, films, contemporary technology projects and a generic Generative AI node remain outside this first skeleton; they can be considered later as distinct branches. Selection does not assert that all earlier authors belonged to the later literary movement, invented every associated idea or directly influenced the next work.

Eight new AF records (AF-000071–78) are added. Cybernetics and Man-Computer Symbiosis reuse AF-000026 and AF-000066; their original science category does not restore the removed menu. AI remains eleven works and cryptography six; active public discovery now has 27 unique works across three themes, with 78 retained canonical records overall. The existing lineage renderer presents ten non-interactive conceptual stage headings with ten actual work nodes; a timeline is also available. No runtime architecture, extra graph points or new global controls are added. The new knowledge piece adds only a topic concept and ten explicitly curatorial membership relations, with no invented historical-influence arrows.

Bibliographic checks distinguish La Mettrie's conventional 1747 date from the 1748 French imprint reproduced in the 1912 bilingual edition; Butler's 1863 essay from the linked 1900 newspaper reproduction; and True Names (1981) from the expanded 2001 collection/2015 ebook and its introductory excerpt. The final novels use publisher/catalogue information rather than presenting restricted books as free full text. Licklider's partnership of human and computer is not labelled as consciousness uploading or a synonym for Cyborg. Snow Crash is treated as an imagined virtual society, not an inevitable historical outcome.

Sources were checked against Gutenberg/its reproduced edition, Papers Past, UC Davis, the existing MIT sources, publisher entries, Open Library and Library of Congress. HTTP checks exposed verification/access responses for some publishers and the library catalogue; all ten retain explicit external opening rather than untested iframe claims. No browser, screenshot or full-text-download acceptance was run in this task. Topic/semantic/navigation tests assert exact ten-to-ten correspondence, three directories, canonical reuse and 27 active works.

### The Secret War: six chapters, public sources — 2026-12-11

The fourth public collection is **The Secret War — Intelligence · Espionage · Counterintelligence**, identified as COLLECTION 004. It is a bounded source directory rather than a chronology of technical inventions or an imitation intelligence agency. Its six chapters are Origins (1917–1939), The Invisible Front (1939–1945), The Cold War (1945–1991), The War Never Ended (1991–Present), Tradecraft & Technology, and Declassified Archives. These are editorial historical frames, not publication dates or claims that every collection is confined to one period. Origins starts with the Comintern guide (organization active 1919–1943); no unverified 1917 German-funding figure or invented Cheka document is inserted to fill that frame.

Only eight source entries are selected: the Library of Congress Comintern guide; the 1996 NSA–CIA VENONA collection; FBI Operation SOLO files; Gus Weiss's Farewell historical study; the FBI Ghost Stories release; GCHQ's Pyry Forest Meeting account; the Wilson Center Vassiliev gateway; and the Churchill Archives Centre Mitrokhin guide. The six user-requested archival families are represented, with Ghost Stories supplying the post-Cold-War case and Enigma remaining a technical side branch. VENONA is not expanded into thousands of individual message nodes, and no speculative contemporary allegation, intelligence-tech catalogue or unverified Swallows/Ravens story is added. The root and six chapter entities are headings/filters, not extra visible document points. Public activity now contains 35 unique records across four collections, with 86 retained canonical records.

`dlAtlas.sections` declares a nonempty, duplicate-free partition of the topic records, including stable section/node identities, titles, optional periods/descriptions and an actual record list. One declaration drives nested sidebar chapters, grouped central rows and ordered Atlas groups. Clicking a sidebar chapter uses the existing node/filter/URL state and filters the central index while retaining all eight records in the right-hand map; clicking it again clears the filter. A single selection inside the filtered list retains its chapter. Other themes keep their existing flat menus and views. A small `DataDirectoryEntries.astro` component preserves the shared source-link behavior. No additional global menu, renderer, account or backend is introduced.

The collection chrome adds a restrained public-source banner, actual collection identifier and chapter dividers. It has no imaginary classification level, simulated clearance, active operational map or fake metrics. Original source URLs, publication dates and editions are maintained separately from chapter time ranges. Institutional historical studies, translated intercepts, personal archival extracts and catalogue guides are distinguished. The Comintern guide describes onsite holdings and currently notes a workstation access issue; Mitrokhin's open typescript sections require appointments, and the repository does not certify all transcribed assertions. Vassiliev's notes are not presented as a complete release of KGB original files, and the Farewell article is not the entire dossier.

All eight source families were verified through identified institutional pages or documents. Independent HTTP requests received access-control responses from FBI endpoints; other entries and the VENONA/GCHQ PDFs responded successfully, without CORS permission for the reader. Entries therefore retain explicit external-source access rather than unverified iframe/full-text guarantees. Browser, screenshots and deployment checks were not run. Focused tests cover section partitioning, exact counts, shared-state filtering, unchanged right-hand scope, existing themes and personal persistence; types and production build passed. Local server schema cache was regenerated after it omitted the new section fields.

### The Secret Spy: name and relationship-based recruitment sources — 2026-12-11

The current display name is **The Secret Spy** in both locales. Stable `secret-war` category, topic, section and record identifiers remain unchanged, preserving existing links. The six-chapter structure remains; Tradecraft & Technology now includes three additional real sources: Kevin C. Ruffner’s 1999 Studies in Intelligence article (declassified CIA copy), CIA’s 2018 Romeo Spies account with the Stasi Records Archive as supporting evidence, and UPI’s contemporary 6 May 1986 report on the Shi Pei Pu–Bernard Boursicot convictions, corroborated by Le Monde. This brings the collection to 11 source nodes, the four-topic active set to 38 and retained canonical records to 89. Chapter filters still retain the complete 11-source Atlas.

The Ruffner article explicitly uses ravens/swallows in its opening discussion of KGB/Stasi practice; its main subject is an American operation in Austria. It is a historical study with author-position caveats, not a Soviet training manual. Romeo recruitment is identified as East German; the Chinese case is anchored to a reported French court outcome, not generalized into a national programme. All three sources use external access without a new iframe guarantee. No additional conceptual map points or global menus were added.

The term “临时夫人” remains unverified as the name of an intelligence institution. Conflicting historical accounts require further provenance work; it is not silently equated with cover marriages, Romeo operations or the Chinese case. No unsupported institutional claim or speculative contemporary accusation is entered into the public collection.

### China-related source additions — 2026-12-11

Five approved source records (AF-000090–AF-000094) extend The Secret Spy within its existing chapters: the Li Bai–Qiu Huiying cover-couple account in Tradecraft & Technology; Taomo Zhou’s 2013 archival study of China–Indonesia relations in The Cold War; and the Dickson Yeo, Japan AIST and South Korean military-secrets cases in The War Never Ended. The collection now contains 16 source nodes, ordinary discovery includes 43 records across four topics, and 94 canonical records remain available. Every source has a single chapter membership; chapter filters retain the entire 16-node map.

Record metadata distinguishes retrospective party history, scholarly interpretation, administrative investigation, a US guilty plea and court-outcome reporting. Cover marriage is not relabelled as sexual entrapment or a verified temporary-wives institution. The Indonesia study’s probable advance knowledge finding is distinguished from command of the movement; Japan’s trade-secret verdict is not labelled proof of intelligence-service direction. The Korean report attributes the recruiter’s agency claim rather than independently identifying an agency. Publication dates belong to the source, not the underlying operation. Original links and verification sources are maintained, with external access and no new iframe guarantee. No renderer, menu, schema or backend was added.

### Two bounded Cold War technology sources — 2026-12-12

AF-000095 (CIA Museum’s Berlin Tunnel / Operation GOLD account, supported by the declassified operational history) and AF-000096 (the 1995 CORONA document-and-imagery collection) join The Cold War chapter. They complement existing VENONA and Farewell sources with cable interception/counterintelligence and film-return satellite reconnaissance. The collection now has 18 source nodes, five in The Cold War; the active four-topic set has 45 records and the canonical corpus 96. The right-hand map retains all 18 when a chapter filters the index. No additional theme, menu, renderer or inferred causal edges were introduced. The exhibit’s unknown publication date remains absent; CORONA’s 1995 collection date is distinguished from its 1960–1972 successful reconnaissance operations. Links retain external access without a new embedded-reader claim.
