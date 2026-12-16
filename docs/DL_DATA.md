---
doc_id: dl_data_terminal
doc_role: reference
doc_purpose: DL Data architecture, curator content contract, interaction and design decisions.
doc_scope: [architecture, routing, config, visual-system]
update_triggers: [architecture-change, feature-change, config-change, visual-change]
source_of_truth: true
audience: [maintainer, user]
depends_on:
  - src/settings/dl-data.ts
  - scripts/starter-manifest.mjs
  - packages/theme/src/project/dl-data.mjs
  - packages/theme/src/project/dl-topics.mjs
  - packages/theme/src/scaffold/data-init.mjs
  - packages/theme/src/content-schema.ts
  - packages/theme/src/routes/[lang]/dldata/[...record].astro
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
  - packages/theme/src/scripts/data-terminal/navigation/index.js
  - packages/theme/src/scripts/data-terminal/personal/data.js
  - packages/theme/src/scripts/data-terminal/personal/store.js
  - packages/theme/src/scripts/data-terminal/personal/workspace.js
  - packages/theme/src/scripts/data-terminal/personal/preferences.js
sync_targets: [translations/docs/DL_DATA.zh-CN.md]
---

# DL Data

DL Data opens at `/<locale>/dldata/`; each source retains a permanent `/<locale>/dldata/AF-000001/` address. Interactive URLs use fragments such as `#directory`, `#files/cyberpunk?record=AF-000071`, `#atlas/cyberpunk?view=timeline`, `#terminal` and `#search?q=turing`. The fragment stores the current location. Browser history tracks changes, including mobile pane switches. The desktop keeps its multi-pane layout. The legacy data route and request query parameters are no longer navigation inputs. Since 0.46.2, the About sidebar and shared header both link to the terminal in the current language. Setting `theme.dlData.enabled` to `false` hides both links and disables the routes. The default is `true`. BaseHead and the generic filesystem/session, native input/renderer and read-only reader used by About are reused. DL Data supplies its own entries and source-window adapter; About's modal, window state, stored preferences and backdrop are not mounted.

<a id="site-configuration-and-recursive-menus--2026-12-12"></a>

## Portable topics

The current starter source imports four editable topics in `src/settings/dl-data.ts`. The website selects the enabled languages. Keep translations with each topic and record. Missing fields use the original text. Package upgrades leave personal settings alone.

```ts
import intelligence from './dl-data/intelligence.json';
import cypherpunk from './dl-data/cypherpunk.json';
import cyberpunk from './dl-data/cyberpunk.json';
import espionage from './dl-data/communist-espionage.json';

export const dlData = { enabled: true, topics: [intelligence, cypherpunk, cyberpunk, espionage] };
```

Create a file such as `src/settings/dl-data/research.json`, import it and add it to `topics`. A minimal topic looks like this.

```json
{
  "id": "research",
  "title": "Research",
  "translations": { "zh": { "title": "研究" } },
  "records": [
    {
      "recordId": "AF-900001",
      "title": "A Cypherpunk’s Manifesto",
      "sourceUrl": "https://www.activism.net/cypherpunk/manifesto.html",
      "published": "1993",
      "translations": { "zh": { "title": "密码朋克宣言" } }
    }
  ]
}
```

Menu order follows the array. The first nonempty topic opens unless `defaultTopic` or a URL selects another. Remove both the import and the entry to retire a topic. Use `topics: []` for an empty DL Data page or `enabled: false` to hide the entry and skip its routes. Restart the dev server after changing imports or topic data.

Record and entity IDs must be unique across topics. The loader derives membership from `records` and `entities`. Keep references local. Optional `sections`, recursive `children`, `relations` and `views` live in the same JSON. With no views the Atlas uses a timeline. The four starter topics contain 45 records. Only the demo registers additional topics and retired permalinks.

On mobile, the solid green button identifies the active pane. Directory, Files, Atlas and Terminal switch views. Random is a separate action.

### Installing and editing topics

The four examples are The Evolution of Artificial Intelligence (11), Cypherpunk (6), Evolution of Cyberpunk (10) and Communist Espionage (18). A new starter gets files through `scripts/starter-manifest.mjs`. For existing projects, see [optional import](CONFIGURATION.md#optional-dl-data-examples). The command requires theme version 0.44.0 or later. Neither ordinary upgrades nor `config split` installs the examples.

- The registry controls inclusion. Keeping a JSON file on disk without registering it leaves it out of DL Data. Removing a registered topic removes its generated record pages unless the site preserves those IDs separately. Keep IDs stable when translating or renaming.
- The package derives membership and order from `records` and `entities`. Use HTTPS for `sourceUrl`. The JSON adapter also accepts `id`, `url` and a numeric `year` in place of `recordId`, `sourceUrl` and `published`. Use the canonical fields for a full date.
- Each topic can translate `title`, `subtitle`, `viewTitles`, `stageTitles`, `sectionTitles` and `sectionDescriptions` inside `translations[locale]`. Use view and section IDs as keys, and original stage headings for stages. Records accept `title`, `summary` and `note`. Entity translations use `label`. Set `titleDisplay` to `original-first` for bilingual work titles. The global locale list controls route generation and the theme supplies interface labels.
- Each section lists its record IDs. Sections must partition the topic. Omit `children` to derive folders from sections or list works directly. Simple topics need no entities or relations. The adapter supplies a timeline and never infers historical influence. Cross-topic links and retired addresses in the demo live separately in `src/data/unlisted.json`.

## Legacy content paths and recursive menus

Omit `topics` to use the existing `content.records`, `content.atlas`, `content.knowledge` directories and optional `menu`. Existing sites need no migration. These paths are relative to the project root. The following separate-file examples describe this mode.

Menu nodes have unique `id` values. A folder accepts `title`, `translations: { zh: '标题' }` and recursive `children`. `topicId` references an Atlas **ID**, automatically supplies its localized title and (when `children` is omitted) its chapters/works. Within a topic, `sectionId` references a declared chapter and supplies its localized name and works. A leaf contains only identity/navigation fields: `{ "id": "my-work", "recordId": "AF-000001" }`. It uses the canonical work's title and opening behavior. Empty `menu: []` derives the whole tree from Atlas topics/sections, preserving existing sites.

For example, a hypothetical topic `my-research` containing exactly AF-000001 and AF-000002 can use this recursive menu:

```json
[
  {
    "id": "research",
    "topicId": "my-research",
    "children": [
      {
        "id": "foundations",
        "title": "Foundations",
        "translations": { "zh": "基础" },
        "children": [{ "id": "first-work", "recordId": "AF-000001" }]
      },
      { "id": "second-work", "recordId": "AF-000002" }
    ]
  }
]
```

Every declared Atlas topic must appear once; its menu subtree must contain exactly its works, once each. Missing/unknown references, duplicate IDs/works, invalid chapters, empty folders and nesting beyond 32 levels fail clearly at build time. Shared works may appear in distinct topics while retaining one canonical record. Reordering/grouping references never adds graph nodes. Expanding a top-level or custom folder does not navigate the centre; section filters retain their existing behavior. Selecting a work reveals its ancestors; unrelated rendering preserves user expansion. Single-click selects a work; double-click/Enter opens it.

The right pane remains declarative: the configured Atlas directory owns `views` (`graph`, `timeline`, `tree`), `layout: 'lineage'`, stage partitions and chapter membership; the configured knowledge directory owns typed, evidenced relations. Renderer code is a separate closed registry. View order selects the initial view; URL view state overrides it. A visible graph point always references a real work, never a synthesized concept/person node. Adding editorial content does not require changing components.

Topic `translations.<locale>` supports `title`, `subtitle`, `stageTitles` (keyed by base stage title), `sectionTitles` / `sectionDescriptions` (keyed by section ID) and `viewTitles` (keyed by view ID). Unspecified fields fall back to the declaration; an empty translated section description hides it. All existing nine-language chapter labels now live in topic JSON, with no category-specific lookup in the localization module.

## Current surface

Open DL Data from the shared header. Desktop shows the directory, Files, Knowledge Atlas and console together. A top-level folder expands or collapses without changing the selection. Selecting a work synchronizes the file list and Atlas. Double-click a file, press Enter, use Open or issue `open AF-000005` to read it. Entry and direct links select content without requesting an external source. External-only sources ask for confirmation.

External HTML frames have a white backing for transparent pages with black text. The local reader keeps its dark surface. The first reader opens centered. More readers cascade and keep their own positions and tabs. Closing the last resets the cascade. Maximizing covers the shared header and footer inside the visible glass. The menu has an opaque background so terminal output cannot show through it.

At 720px and below, opening the plain DL Data URL starts in Data Directory so readers can choose a topic. Selecting a directory record switches to Files. Tap a row in Files, including a search result, once to open it. Repeating a search returns to Files even when the query is unchanged. Direct record, topic and search links still start in Files. The touch bar switches among the directory, files, Atlas and terminal, and offers random discovery. Use Search in the terminal. Exit search restores the previous selection when available. On desktop F2 and F5 toggle larger views. See [visual ownership](VISUAL_SYSTEMS.md#dl-data-bodydata-terminal-page).

## Source files

The following Markdown example applies only when `topics` is omitted.

Curator-owned files live in `src/content/dl-data/*.md`, loaded by the existing `dlData` collection. The frontmatter is structured data; Markdown bodies are not rendered. A minimal entry is:

```yaml
---
recordId: AF-000017
title: My source
category: internet-archaeology
sourceUrl: https://example.org/document
---
```

Stable IDs match `AF-` plus six digits; filenames do not determine URLs. Duplicate IDs and broken/self relations fail route generation. Categories are populated one-level slugs. `previewUrl` optionally chooses a directly readable version of the resource. Existing author, type, publication/index dates, source, summary, note, language, translation, tag and relation fields remain accepted data, but none requires a dedicated panel. Type defaults to WEBSITE; author/source/summary default empty, and dates are optional. The existing demo notes are preserved as data rather than displayed articles.

Personal DL Data files are not starter-managed content and upgrades must not overwrite them. Empty collections show an empty surface. No external document is mirrored and no new dependency/backend/account is added.

## Commands and navigation

`session.js` supplies the existing About `createFilesystem`/`createTerminalSession` with read-only link files at `/dldata/<category>/AF-000001.url`. These are actual InternetShortcut descriptors containing the selected HTTPS URL, not fetched or fabricated copies of the external document. `ls [-l|-a|-la|-al] [path]`, `cd [path]`, `cd..`, `pwd`, `cat`, `vi`, `vim`, `view`, `help` and `clear` use the existing parser/session. Relative/absolute paths, quoted input, Tab path completion and current-directory prompts are shared. Bare AF IDs are accepted as file-reading aliases. No second implementation of ls/cd lives in the DL Data model.

`cat` prints the link file; `vi`/`vim`/`view` open it in the existing read-only text reader. While reading, the directory is hidden and the source window is closed; `q`, `:q`, `:q!` or Escape restore the directory/source view. Existing j/k, arrow, PageUp/PageDown and Home/End document navigation remains. This is the About read-only reader, not a full Vim editor; no external text fetch, save or write is advertised.

`window.js` supplies `open` (without an ID), `close`, `minimize`, `maximize` and `restore` for the source pane. Close releases the active source tab, selecting another if available; minimize hides only the targeted window while preserving its loaded source and all neighbours. Open/restore reveal the window and the selected tab. Entering the vi reader hides the source window but keeps its tabs available. In the multi-window workspace, maximize enlarges only the targeted dialog within the desktop; restore returns its normal placement. The generic standalone window controller retains its guarded optional native-fullscreen implementation, but independent source dialogs use workspace maximization.

### Site search

`search start-here` uses the same language, sources and ranking as the header and WebMCP `search_site`. Tab completes indexed filenames. Try `vi start-here.md` to read indexed text or `open start-here.md` to visit the article. Fragment results use `fragment-<id>.md`. These files exist only in the current results. The Atlas includes only matching DL Data records. The index excludes personal files.

The [site search settings](CONFIGURATION.md#site-search) apply to every entry point. Disabling search removes F3, the terminal search command and its completions. Directory browsing and reading existing link files remain available. `open <AF-id>`, `random`, `download` and `whoami` stay in the DL Data model. `download` prints the available URL. Commands cannot run an operating-system shell.

`controller.js` restores selection and pane state from the URL fragment. For example, `#search?q=start-here&record=start-here.md` reruns the query and restores the selection. The previous directory is kept in browser history to support leaving search. Static record routes retain canonical links, language alternates and sitemap entries.

## Iframe lifetime and limits

The initial HTML contains an inert dialog template, with no live source window or iframe. No external source request is made until a user explicitly opens a source in the interface or command line; merely loading its permalink does not open a window. The titled iframe uses no referrer and a sandbox allowing scripts, same-origin access, forms and popups, without granting top navigation. Only configured HTTPS sources are used; no arbitrary address bar or proxy is added. Closing a source tab unloads its iframe; switching tabs does not. Page exit releases every source and clears the ephemeral tab strip. Tabs are not persisted to storage or automatically reopened on a root entry. The external-tab arrow remains available for sources that prohibit framing or require unsupported browser capabilities. A load event is never treated as proof that remote content rendered successfully. Escape closes the source window while focus is in the host page; the close button remains accessible above cross-origin iframe content.

External availability and browser appearance remain user acceptance concerns under [Validation policy](VALIDATION_POLICY.md).

## Design history

The dated notes below describe successive revisions. For current behavior use [Current surface](#current-surface) and [Portable topics](#portable-topics).

## Design revision — 2026-12-09

DL Data opens in a full-window source explorer. The terminal must expose the actual external material and keep input usable, rather than surround each link with an authored article. The initial explanatory copy, metadata, latest operation and per-click transcript were removed. Subsequent exploration tools retain the terminal-first, explicitly opened window model.

The previous simulated DL Data download and its timer/styles remain removed. Legacy `about.modals.dlData.title/subtitle` fields are accepted but unused; `about.sidebar.dlData` still labels the About entry. Historical research links and the original curated sources remain in Git and the individual source files.

The following feedback established terminal-first presentation: external white webpages must be temporary windows rather than the permanent workspace. The source dialog is now closed at root entry, the console remains a usable panel, and actual resource access opens the separate window. Existing commands and source data are retained.

## Floating-window drag and source tabs

`tabs.js` owns the window registry, stacking order and header tasks. Every record gets a cloned dialog, its own iframe and an individually disposed `window.js`/`drag.js` instance. Window visibility, minimize/maximize and position are local to that dialog. Header activation or a click on a window raises it and synchronizes the selected record without hiding neighbours. Only the active window handles Escape; an inactive iframe has a temporary host-side focus shield until its window is raised. No cross-origin content is inspected. The controller connects tab activation to the same DL Data session as directory/command navigation. There is no second source-selection state or cross-origin document inspection.

Drag the title bar to move the window. Buttons and links do not initiate dragging. Pointer capture and temporary iframe pointer exclusion keep dragging across embedded content; pointerup/cancel, closing or disposal end the gesture. Position is clamped below the actual header and inside the viewport, and re-clamped on resize or restore. Minimized/maximized geometry does not overwrite the normal position. Focusing the title bar allows arrow-key movement (Shift increases the step). Each window position is local to the current page, with no storage/configuration. Header tabs scroll horizontally rather than enlarging desktop chrome; mobile tabs use a second header row. Left/right/Home/End navigate tabs and Delete closes the focused tab. Explicit labels and focus styling remain.

The later multi-window correction replaces the single tab-switched viewer: header items now locate independent windows. Closing or moving one cannot change another source’s frame or position. The task toolbar uses pressed buttons controlling dialogs, rather than exclusive ARIA tab panels.

## CRT presentation and function strip

The visual reference guides the styling of surfaces and controls. The workspace presents native exploration panels, sources remain independent windows, and entry never opens a source automatically. No timeline, fake system telemetry, header subtitle or introductory paragraph is added. The native relation tool described below opens only on request.

With search enabled, `FunctionKeys.astro` presents five desktop actions: F1/help, F2/files, F3/search, F4/random and F5/graph. `function-keys.js` connects click/host-page key events to the existing terminal; F3 uses the native controller's bounded `setInput` API to prefill `search ` and focus input. Modified/repeated/composing key events and reader mode do not dispatch these commands. The strip shows the actual current directory, or `:q / Esc` during read-only viewing; reader mode disables the action buttons. The five buttons remain touch-sized on narrow layouts. Labels use the route vocabulary, with the existing English fallback outside translated fields. The strip is initialized/disposed with the page signal and does not run its own clock or fetch resources.

The CSS is one route-owned stylesheet, with the common CRT screen overlay below independent source windows so it does not degrade external documents. Forced colors removes texture, decorative shading and text glow. The visual reference's extra article/metadata panels are intentionally not introduced. Appearance remains user-reviewed under the validation policy.

## External-only sources

Per-record `openMode: external` and sandbox-incompatible PDFs request the route-owned CRT confirmation dialog (`confirm.js`). It states that the URL requires an external browser window and displays the full URL. Normal directory/search clicks, central double-click/Enter and terminal opens share this path. Only the confirm button synchronously calls window.open with noopener/noreferrer; Cancel or Escape opens nothing and returns focus. External sources never allocate iframe/window-task entries. The default iframe policy retains the desktop source-window behavior. Native anchor targets remain the no-JavaScript/modifier-key fallback.

The five demo records AF-000001 (PDF), AF-000003 (arXiv), AF-000004 (MIT), AF-000006 (EFF) and AF-000009 (W3C) are explicitly external following browser testing: the PDF cannot render in the sandbox and the other four enforce frame-ancestors/X-Frame-Options restrictions. AF-000001 opens the accessible Raspberry Pi PDF in the browser rather than using the Oxford source's access challenge. Curators can set this field for other sources. No cross-origin DOM probing, unreliable iframe load/error inference, proxy or header bypass is introduced; unmarked sources are not promised automatic runtime failure detection.

## Native exploration windows — 2026-12-09

`explorer.js` adds two views over the existing DL Data records, using the same `tabs.js` registry and independent drag/minimize/maximize/close lifecycle as source windows. F2 or `files` focuses the mounted file panel (the standalone view can also be mounted inside the shared window registry): the page directory on the left and source IDs/titles/types in the main file list, with the actual path and count. Directory navigation uses the shared shell's `cd`; shell search/category changes refresh the list. Click selects a row; double-click or Enter opens it using its existing iframe/external policy. Up/Down/Home/End move selection. The selected row also offers Relations.

F5 or `graph [AF-id]` focuses the mounted Atlas. Every point represents one indexed record, with exactly the same identities as the selected directory. Selecting an article changes only its highlight. Stage headings organize works without creating concept/person points or filtering away the map. Full-topic scope, zoom, scrolling and collapsed groups survive record selection. Network edges come only from explicit document-to-document relations or curator-owned related IDs; common tags do not generate lines.

Native windows contain no iframe and make no external requests. Source windows, file browsing and relation exploration coexist in the header task strip; selecting an existing tool preserves its state and position. Both native panels are visible on initial entry, reload and direct permalinks, without opening external resources. Closing every type of window resets the next window to the centre. A title-bar maximize button works for source and standalone native windows. This adds functional information density without restoring the rejected article-summary/metadata dashboard.

## Multi-panel correction and close controls — 2026-12-09

The reference contains simultaneously visible information panels. Hiding the native tools behind F2/F5 left the main screen sparse, so files and relations now mount directly in the workspace beside the directory, above a bounded console. F2 and F5 now toggle an enlarged file or Atlas panel above the console. Up to 720px, the footer switches between directory, files, Atlas and terminal with a separate random action. Terminal search brings results back to Files. The selected file opens with the Open link. Explicit vi/view temporarily takes over the workspace.

Window activation raises/restores the existing dialog and updates selection without executing another asynchronous `open`. This prevents a close gesture from racing with an activation-triggered open that could recreate the closed dialog. Long titles are ellipsized within a zero-minimum-width grid/flex title bar; close controls retain fixed width inside the window edge. Focused native-DOM tests cover initial panel rendering, no default source request, activation/close and focusing tools without duplicate dialogs. Browser appearance remains user-owned validation.

## Source-opening verification — 2026-12-09

All sixteen resources were exercised in the browser, and twenty-one source/preview/download URLs were checked by HTTP. Eleven resources render inside the sandboxed viewer; five open externally. A PDF URL (case-insensitive `.pdf`, including query/hash suffixes) always opens externally even if marked `iframe`, because Chrome blocks its PDF plugin inside this sandbox. External directory/search/file/graph links use native new-tab anchors; commands launch the same URL synchronously from user activation and allocate no blank internal window. Every embedded viewer also has a labelled external-open link below the document, in addition to its title-bar arrow. No automatic cross-origin failure detection is claimed.

The dev server had retained a generated content store without the new `openMode` field. Removing that generated cache and restarting regenerated the policy correctly; no dependency source was changed. A production build independently includes these flags. Browser checks confirmed all five external launches, no internal dialogs for those resources, the viewer's close control and the inactive About entry. The placeholder used in that test was replaced by a link in 0.46.2.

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

Record-row selection and Atlas node selection both update the shared record selection, without opening a resource. Document nodes highlight the corresponding central row; person and concept nodes filter the list through typed authorship/classification relations. Category/search changes select the first available matching record when the old one is outside that scope; zero matches leave no unrelated selected record in the Atlas. Opening a resource remains a separate action. `files`/F2 and the compatible `graph`/F5 command focus the native panels. Public person and concept nodes are supplied by the curated knowledge collection; missing historical influences and mechanisms are not generated.

The console is 132px high by default, expands on focus or its explicit control, and contracts when focus/host interaction leaves it or the user collapses it. Expanded height is bounded with CSS; vi/view still owns the full reading workspace. Resize handling stays with the existing terminal renderer. Screen scanline alpha is reduced by roughly half, retaining the CRT material and cursor without adding animation. These changes preserve the established panel layout. Browser/visual acceptance remains user-owned; this iteration uses selected technical checks only.

## Two public threads and personal workspace — 2026-12-10

Entry selects the first available curated topic unless the URL specifies another directory, while external source windows remain closed. The initial curated corpus has 70 canonical records, 86 person/concept/organization entities and 166 typed relations. **The Evolution of Intelligence** is restricted to the approved eleven-work reading list described below. **Cryptography, Privacy & Freedom** covers cryptographic foundations, public-key methods, cypherpunk writing, digital money, privacy infrastructure and quantum/post-quantum developments. The index retains the original supplementary computing and historical sources. Topic membership remains many-to-many where explicitly selected: Turing retains one identity across themes; Shannon is no longer in the narrowed AI list. The crypto view's extra computation links are explicit editorial context, not claims that each linked document is cryptographic research.

### Public data ownership and relation meaning

`dlData` owns document/project URLs and bibliography; `dlKnowledge` owns people, concepts and relations; `dlAtlas` owns topic membership, roots and available views. Topic `recordIds`, `entityIds` and `rootId` refer to canonical identities, rather than copied records. For topics with a populated recordIds list, that public list is authoritative. Classification does not automatically add public works. Personal linked records can extend a local theme. Derived directories and directoryOrder are shared by the sidebar, index, Atlas and virtual filesystem; a withdrawn public record retains its permanent URL and can be found in the full DL Data index without leaking back into the narrowed topic. `verified` means the bibliographic identity/date/version was checked against an identified source, not that the entire work was read, every assertion was verified, a publisher grants free access or an iframe was browser-tested. `edition` distinguishes the original work from the linked translation, reprint, revision or archive entry; `verificationSources` retain the relevant locators.

Relations have stable IDs, `from`, `to`, `type`, `basis`, `evidence` URLs and optional notes. Supported meanings are `influenced`, `builds_on`, `extends`, `challenges`, `implements`, `authored_by`, `belongs_to`, `precedes`, `related_to` and `cites`. Direction is literal: a document `authored_by` a person; a later document `cites` the earlier document. Authorship and citation roles are validated. Historical/source assertions require evidence; `curation` is allowed only for classification/general association. The public corpus deliberately uses sparse direct claims, such as the Bitcoin white paper citing b-money and Hashcash, while theme/group assignments are labelled editorial classification. Shared tags in legacy fallback views remain weaker than typed source relations. Unknown endpoints, duplicate identities, unsupported relation types and classification cycles fail validation.

The grouped view organizes works under non-interactive stage headings, using existing classifications as editorial metadata. A work appears exactly once even when it has multiple classifications. Stage labels are not selectable graph nodes and do not assert intellectual descent. Network uses the same works, grouped in stage lanes and ordered by publication date within each group; node labels show the work ID, date, title and author. Timeline also includes every work, with undated entries last. No person or concept is projected as an extra point. Selecting a record updates its highlight without replacing the renderer. Original semantic entities and evidence remain content metadata for maintenance and personal relations; they are not visible DL Data records.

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

If another tab blocks an IndexedDB upgrade, close the blocking tab and reload DL Data. A late open from the abandoned request is closed. It cannot replace or invalidate a newer connection.

`personal/store.js` stores one versioned snapshot in IndexedDB database `anglefeint-knowledge`, object store `workspace`. A transaction must commit before success/state changes are reported. A revision check rejects stale-tab overwrites and asks the user to reload. Storage denial, quota errors, invalid data and incomplete writes leave public browsing available and do not report successful persistence. Personal writes are serialized. Local storage is a browser-profile store, not an encrypted vault or cross-device service.

Opening DL Data starts a local read even before the first personal edit. The public catalogue is independent. The `local` and `export` commands wait for that read and queued writes. A failed read reports unavailable storage. Closing the workspace cancels a pending download. The exporter drops indentation when needed to fit the same 2,000,000-byte import limit without omitting any fields.

`export` downloads a versioned `anglefeint-knowledge` JSON envelope containing both the public snapshot and the editable personal layer. `import` validates the complete personal bundle, merges identical identities idempotently and rejects conflicting identities. `import replace` explicitly replaces only the personal snapshot. Imported public snapshots never overwrite the site's public corpus; references must resolve against current public IDs or imported personal entities. Unknown formats, invalid roles/URLs, source-less historical claims, cycles, collisions and oversized files are rejected before writes. The MVP caps files at 2 MB and personal data at 400 records, 400 entities (including topic roots), 2,000 relations and 50 topics; validation also preserves room for a round-trippable full backup. Export regularly: clearing browser data removes the local store.

Only the console expansion preference is restored from localStorage; view selection is restored from the URL, so each topic can supply its own initial view. Personal IDs, directory names and searches are kept in URL fragments rather than request query strings; personal content is never posted to an application backend. Source URLs are contacted only when explicitly opened. A personal link is local to that browser and is not a public server permalink. Page disposal aborts UI listeners and closes the local DB connection. No account, backend graph database, AI service or runtime crawler is added. This local implementation did not imply an npm release.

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

The file path strip now reflects the directory plus `$ ls` (or a search expression). The four-region layout keeps its phosphor palette and uses flat title bars, command labels, dotted row separators and a highlight on the active console. No transcript entry or pretend command execution is added for these labels. Sixteen focused loading/policy/window/controller/explorer tests passed; visual acceptance remains user-owned, with no new browser or screenshot regression for this adjustment.

### Two public themes only; cryptography narrowed — 2026-12-11

The public directory now contains only The Evolution of Intelligence (the unchanged eleven works) and Cryptography, Privacy & Freedom (six works). Computing history, Internet archaeology, science/mathematics and datasets are removed from the public menu. Public topic membership is authoritative whenever topics are declared; unselected public records no longer regain a directory through their original category. Personal folders and DL Data configurations without topics retain their existing behavior.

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

### Resident Evil: Universe Collection 005 — 2026-12-12

The fifth public topic, `resident-evil`, is a nonchronological universe directory with exactly 17 records (AF-000097–AF-000113). Its four declared sections contain 4 Organizations & Facilities, 4 Artificial Intelligence & Computing, 5 Biotechnology and 4 Related Records. It uses only the existing tree renderer; chapter selection filters the index while the Atlas retains all 17 source nodes. The active corpus is 62 records across five topics; 113 canonical records are retained.

Omit `kind` for ordinary topics. If an existing ordinary topic sets this field, remove it before building. For numbered collections the banner defaults to PUBLIC SOURCES. Set `"kind": "universe"` for fictional worlds such as Resident Evil to display UNIVERSE COLLECTION. Optional `dlData.continuity` contains Film Canon, Game Canon and/or Real World labels. Badges appear in static sidebar entries, native file rows and tree nodes, and labels participate in search. Umbrella Corporation, Raccoon City and T-Virus carry both fictional continuity labels without duplicating records or merging their histories. The Red Queen and White Queen entries explicitly select the Anderson-film versions; U.M.F.-013 and T-A.L.O.S. select game continuity. Film Canon here means the Anderson film series, not every Resident Evil screen adaptation. Human Cloning describes fictional film capabilities. No lore chronology or causal edges connect these sources.

Fictional sources identify Resident Evil Wiki and Project Umbrella as fan references, with Sony film material where available. Undated reference pages have no fabricated publication year. Real World entries use Apache documentation, Concrete Problems in AI Safety as an alignment research entry point, Berkeley’s A-Lab announcement as an autonomous-laboratory example, and Policy Horizons Canada’s biodigital foresight report. These are curatorial associations, not claims of technical identity, franchise inspiration or realized fictional capabilities. Apache Hive’s name is not evidence of a connection to The Hive. Original source access stays external; no unsupported iframe or licensed full-text claim is introduced.

### Shared site chrome and localized interface — 2026-12-12

`DataTerminalLayout.astro` owns the standalone document, BaseHead and shared Header/Footer composition. The data route continues to own the workstation and source payload. `styles/data-terminal/site-chrome.css` supplies route-scoped layout and existing shared chrome color variables without modifying CommonHeader/CommonFooter or borrowing About’s scene effects. The live workstation flexes into the remaining viewport; short landscape screens allow document scrolling, and the footer remains bounded on mobile. The duplicate return link is removed because global navigation now provides the site entry points.

The existing nine locales now have complete main-interface vocabulary, localized source-window controls and reader progress/navigation strings. Core translations remain in labels.js; interface and reader/control dictionaries live in `data-terminal/i18n/`. Localized chapter headings are projections over stable section IDs and unchanged record membership. Original document titles, collection identities, canon labels, shell commands and paths retain their source identity. Advanced personal-workspace diagnostic exceptions remain developer-oriented English strings. `page-chrome.js` adapts the shared language selector to the live source path and navigation fragment; personal navigation stays in the fragment. The reader document uses the selected locale rather than forcing every non-Chinese locale to English.

Focused non-browser tests cover nine-locale key coverage, reader controls, immutable chapter projections, source/fragment-preserving language changes and existing explorer/session behavior. Production output is checked for shared header/footer and localized payloads; browser and visual acceptance remain user-owned under the validation policy.

### VT-inspired display skin — 2026-12-12

The earlier `data-terminal-vt.css` skin (superseded below) was imported by DataTerminalLayout, isolated from workstation layout, shared chrome integration and interaction controllers. Its historical reference is the [DEC VT100](https://www.cc.columbia.edu/cu/computinghistory/vt100.html), especially character-cell order and display attributes; ruled panels and the retained F-key bar draw on later DOS file-manager conventions. This is not an exact VT100 simulation: its F keys, green brand palette, web typography, source windows and knowledge views are modern/adapted choices.

The skin introduces a narrow dark casing rim, black-green screen, reverse-video panel headings, double-line panel borders, stable ivory keycaps, restrained phosphor title glow and matching shared header/footer rails. Existing monochrome scan texture remains unchanged; there are no added animation loops, fake system metrics, image downloads or display-font dependencies. Responsive structure, navigation, locale data, knowledge content and terminal commands remain owned by their existing modules. Visual review is user-owned; selected technical evidence is formatting, document validation and a production build.

### Header/Footer reuse boundary correction — 2026-12-12

DL Data directly composes the existing Header.astro and Footer.astro wrappers, which delegate to CommonHeader/CommonFooter. Their existing CSS variables (`--chrome-bg`, `--chrome-border`, `--chrome-link`, `--chrome-active`, `--chrome-text-muted` and language-control colors) provide the page palette. No new header/footer implementation or appearance prop is introduced. Locale and link props continue to supply their existing content contract.

The earlier route-specific logo plate/prompt, header spacing and menu geometry overrides, compact horizontal footer, small footer type and clipped footer are removed. Shared components retain their ordinary layout, typography, spacing, shapes and mobile behavior. Terminal typography and VT styling now belong to the workstation; the VT stylesheet contains no site-header/footer selectors or chrome palette declarations. The full shared footer remains in page flow, with document scrolling for mobile/short viewports. Layout wrappers own placement only; page-chrome.js continues to preserve locale navigation and source-window bounds. Earlier descriptions of bespoke site-chrome rails are superseded by this boundary.

### Workstation-first page height — 2026-12-12

The workstation now fills at least the viewport below the shared header (desktop minimum 720px; mobile minimum 600px), instead of sharing a fixed viewport with the full footer. The shared footer follows naturally below the first screen. The existing chrome ResizeObserver supplies the actual header height; source-window bounds reserve the terminal function bar, not the offscreen site footer. The page can scroll without shrinking the file and Atlas panels to expose footer content.

### Localized collection content — 2026-12-12

The active 62 sources now carry eight display-title translations in their own Markdown frontmatter, alongside canonical English titles. Combined with English this covers the nine supported locales. The five collection JSON files carry translated collection titles/subtitles and all AI/cyberpunk reading-stage headings; concept entities carry translated classification labels. These are editorial display translations, not claims about official translated editions. Withdrawn canonical records retain their existing fallback behavior.

`i18n/content.js` projects records and knowledge immutably for the route payload; `i18n/topics.js` projects the content-owned topic translations. Original IDs, paths, source URLs, dates, relations and canon classifications are unchanged. The original title is retained as `originalTitle`, appears in file/graph hover text and remains searchable alongside every authored translation. Files, sidebar links, Atlas nodes, window titles and terminal descriptors share the projected records rather than maintaining separate translated indexes. Record types and canon badges receive localized display labels while retaining machine values. Existing translated summaries/notes are selected when present; untranslated provenance remains source text. External pages and PDFs are not rewritten or represented as translated documents.

The schema accepts optional translated titles/summaries/notes, topic display strings and entity labels. Focused tests verify all 62 source titles and every declared reading stage in all nine locales, source identity/URL preservation, original-title search, nonmutation and unchanged Atlas node counts. Production and live payload checks verify that locale content survives the content pipeline.

### Recognizable names and bilingual title policy — 2026-12-12

Title presentation is curated rather than inferred from a fabricated popularity score. The optional record-level `titleDisplay: original-first` formats a recognizable English title followed by a parenthesized locale title; Chinese/Japanese use full-width parentheses. Established localized classics retain their translated-primary names. `shortTitle` allows a concise English main title for a long research-work subtitle while `originalTitle` and source metadata preserve the full canonical title. Missing translations and English pages retain the canonical title; identical English/translated labels are not duplicated. One formatter in i18n/content.js serves all record views.

The active collection selects original-first presentation for 21 technical/research or less familiar source names. Examples include Attention Is All You Need, The Perceptron and Parallel Distributed Processing; familiar localized names such as 人性论、控制论、神经漫游者 remain translated-primary. Apache Hive and U.M.F.-013 translations avoid repeating their English name/code inside the parentheses. Revisions correct Simulacron-3’s Chinese display to 十三层空间, The Machine Stops to 机器停转 and the incomplete Attention title translation. The [Simulacron-3 edition listing](https://search.megbook.com.hk/mall/detail.jsp?proID=3007125), [publisher usage of 神经漫游者](https://www.jswenyi.com/wenhuaguancha/173.html), and [academic usage of 并行分布式处理](https://oa.ee.tsinghua.edu.cn/ouzhijian/pgm/pgm-pdf/deep_learning_ch.pdf) informed this audit. These are editorial naming choices, not a ranking or a guarantee that every display translation is an official edition title.

### Reader progress phase/reset correction — 2026-12-12

The source-window waiting template and each reader meter now explicitly start at value 0/max 100. `reader-progress.js` owns receiving, processing, rendering, ready and failed presentation independently for each reader. Known partial transfers show measured byte percentages; unknown totals show bytes/activity only. Download completion transitions to a localized document-preparation activity indicator, not a full bar implying the page is ready. Rendering uses activity rather than native indeterminate progress, and ready/failure clear the meter and transfer detail. Reduced-motion disables the small reader activity animation.

A full reload/retry clears page/scale, rendered content, extracted text, reader-ready markers and previous transfer state. PDF resolution commits only after the generation/disposal guard, preventing a superseded task from writing its result into the live reader. Existing timeout and cancellation policy remains. Local-reader windows keep their outer waiting screen until mountReader reports its own document UI is mounted, ignoring the iframe’s earlier blank-document load. `reader-frame.js` marks the intended srcdoc document and mounts exactly once after that document loads, ignoring blank or superseded documents. Readiness callbacks are scoped to the window abort signal; module-load failures show failure instead of waiting forever. The byte-calculation helper stays separate from these UI phases.

Non-browser regression tests cover old 100% state resetting, download-to-processing/render transitions, unknown totals, late progress, retry, parallel windows, blank iframe loads and close/reopen readiness races. No browser or remote PDF regression was run for this correction.

### Reader completion transition — 2026-12-12

At the maintainer’s request, the reader now presents a minimum one-second loading transition for fast/cached sources. reader-progress.js animates measured download progress within the first 90% of the presentation bar; byte totals remain actual transfer values. Only successful rendering starts the completion sweep. It uses the remaining minimum duration or a short 180 ms finish for slow sources, holds 100% for 80 ms, then reveals the prepared sheet. Unknown transfer totals retain bytes/activity without invented transfer percentages. Rendering no longer clears the visible bar. Reduced-motion avoids interpolated movement. Retry, new rendering, failure and disposal cancel pending completion promises and animation frames; generation guards prevent stale reveals. Focused tests use an injected clock/frame scheduler to verify fast and slow loads, completion visibility, unknown totals, independent windows and cancellation. Browser acceptance remains user-owned.

### Waiting-phase progress and Firefox verification — 2026-12-12

Firefox testing was explicitly requested for this correction. Refreshing and opening all eleven Intelligence records exposed two gaps: scans/text can wait without byte callbacks, and native PDF iframes bypassed the local reader meter. Source windows now create one progress controller immediately on opening, before lazy imports, response headers or image loads. The local reader shares this controller and its outer overlay through rendering; mounting its UI no longer hides the overlay or restarts progress. Native PDF/HTML frames use the same presentation until their nonblank load event. Cross-origin iframe loads cannot prove successful page/PDF rendering or expose byte totals, so this remains a browser signal rather than a document-content guarantee.

During waiting, processing and scan rendering, a gradually slowing activity curve advances the presentation bar below completion. Known transfer values can advance it further without moving backward; actual received/total byte values remain separate. This bar represents loading activity, not measured network percentage or ETA. Only a readiness signal starts the final sweep; the one-second minimum counts from opening, including all prior waiting. Retry/page rendering resets completed state, and abort/failure cancel frames and pending reveals. At the user’s request, Firefox was refreshed and the eleven records reopened individually; the slow Perceptron iframe visibly advanced from about 12 to 48 during waiting and later displayed its 23-page PDF. Automated clock tests also cover the pre-response wait and image-processing interval without any progress callbacks.

### Remaining-collection loading audit — 2026-12-12

At the user’s request, Firefox checks covered the other 51 active records: Cryptography 6, Cyberpunk 10, Resident Evil 17 and The Secret Spy 18. The current content policy sends 50 directly to the external-confirmation flow; each confirmation/cancel path was exercised individually. Only AF-000005 uses an internal remote-HTML iframe. It was refreshed, opened, closed and reopened: activity advanced during waiting, the manifesto body appeared, the overlay disappeared and reopening did not inherit a completed meter. This does not claim that all 50 third-party pages were rendered in the browser.

An independent HTTP response audit of all 51 sources returned 33 HTTP 200, one HTTP 202, sixteen HTTP 403 and one connection failure for Apache Hive. The Hive introduction was separately readable through web retrieval, so the connection failure was not treated as a dead URL. Access-denied responses were not silently rewritten as successful loads or used to replace otherwise valid sources. External-site access remains dependent on their own network/access policy.

Code review exposed a remaining remote-frame lifecycle gap: no terminal state existed if a native PDF/HTML frame never emitted load. frame-loading.js now watches nonblank load, error, timeout (25 seconds) and abort independently from progress animation. A source settles once, cancels its timer, and on timeout/error stops activity and shows the existing localized source notice; the original-source link stays available. A late load cannot overwrite failure, and closing a window cancels its timer. The local PDF/text/scan reader retains its own existing timeout policy. Focused non-browser tests cover blank loads, successful completion, errors, timeouts, late events and close/reopen isolation. Firefox verified the normal remote-HTML path after this change.

### Repeat-open animation duration — 2026-12-12

Source windows remember successfully presented source identities within the current workstation instance. First opens keep the default 1,000 ms transition; reopening a completed source uses 500 ms. Both retain the existing 80 ms full-bar hold and readiness gate, so a slow repeat load still waits for its content/browser load signal. Closing during loading, failure and cancelled completion do not mark a source as loaded. Identity includes record ID, source/preview URL, reader mode and scan configuration; a changed source starts with the original duration. The in-memory set survives window closure, without adding persistent storage or changing external opening. Page refresh starts a fresh session. Focused tests verify timing, slow repeated loads, successful reopen, changed URLs and close-before-ready callbacks.

### Verified embed alternatives and consistent file activation — 2026-12-12

Sidebar/search file entries now single-click to select and double-click to open, matching the central file index; Enter remains keyboard activation. Folder/section expansion remains single-click. Selection reuses the existing Atlas/index state transition without invoking source opening or external confirmation. Search result elements are retained when their record content is unchanged, so selecting a result does not destroy the DOM target between the two pointer clicks. Source controls and explicit open actions retain their existing behavior. Controller regressions cover selection, internal/external double-click, keyboard activation, folder behavior and search-element stability.

The source audit checked response redirects, actual titles, frame restrictions and content correspondence rather than treating HTTP 200 alone as embeddability. It enabled 29 additional public previews: Cryptography 4, Cyberpunk 5, Resident Evil 15, The Secret Spy 5. Combined with the existing 12, 41 of 62 active entries now use internal readers; 21 retain external confirmation. Topic membership, identifiers, dates of original publication and node counts are unchanged. Reader/progress/frame policy remains in the existing modules; source decisions stay in Markdown.

Resident Evil uses Project Umbrella’s short game-file transcriptions and explicitly labelled film-universe analysis instead of blocked Fandom references. Film history previews are contextual references, not dedicated profiles or official technical documents; game and film continuities remain separate. Earlier source locators are retained in verificationSources. Two initially selected long virus essays exposed slow embedded-video completion during Firefox verification; the final T-virus and G-virus previews instead use the BSAA Remote Desktop text files, both rechecked to completion. The [game transcript archive](https://www.projectumbrella.net/umf-013.html), [film history analysis](https://www.projectumbrella.net/anderson-movie-analysis-1.html) and [Alice section](https://www.projectumbrella.net/anderson-movie-analysis-3.html#Alice) are distinct source types.

Cyberpunk previews include [Gutenberg’s Man a Machine](https://www.gutenberg.org/cache/epub/52090/pg52090-images.html), Butler’s essay in the [1914 Canterbury Pieces transcription](https://www.gutenberg.org/cache/epub/3279/pg3279-images.html#page179), the university-hosted Machine Stops PDF, the MIT Press Cybernetics catalogue page and MIT’s Man-Computer Symbiosis full text. Catalogue/collected-edition previews are not labelled as unrestricted original editions. The previously cited Darwin Online page describes the search for another Butler dialogue rather than reproducing this essay, and was removed from this record’s locators. Publisher pages with SAMEORIGIN/frame-ancestors restrictions and human-verification pages stay external; no proxy, copied third-party text or security-policy bypass was introduced. The Korean-news preview was not promoted because browser verification remained inconclusive.

The task’s existing explicit Firefox testing authorization was used to verify sidebar selection/double-click and the new internal source types. Real iframe documents and completion were checked, including screenshot fallback where the accessibility tree omitted a cross-origin document. Preliminary waiting states were not counted as completed content; a batch timeout during browser automation was followed by inspection of the resulting windows. Selected technical checks cover opening policy, controller/index behavior, localized content identity and unchanged knowledge structure.

### Global navigation entry — 2026-12-12

The existing CommonHeader frontierItems list now includes the fixed product name DL Data and a locale-aware /dldata/ link. Desktop Frontier and the mobile Menu reuse that same list and existing HeaderLink active-section styling. No separate header/menu implementation, additional configuration or About-sidebar activation was introduced. The workstation keeps a visually hidden page heading; its visible product entry lives in the global dropdown.

### Flatter navigation and collection names — 2026-12-12

The visible repeated DL Data workstation heading and the outer expandable directory have been removed. The page retains an sr-only h1; its task strip contains source tabs only and collapses to zero height when no source is open. The zero-height strip stays in layout as the existing window-boundary/resize anchor, so opening, maximizing and dragging sources continue to use the shared chrome bounds without a new layout controller. Existing header/footer components remain unchanged. The five topic folders are now direct sidebar entries; meaningful per-topic chapters remain. Terminal commands use `/dldata` for public records and `/home/user` for personal files.

The curated topic display names are now The Evolution of Artificial Intelligence and Communist Espionage, including all nine locale titles, root-entity labels and category fallbacks. Chinese uses 人工智能的演进 and 共产主义间谍. Stable topic/category/entity IDs, record URLs, record membership, primary sources and relationship evidence remain unchanged. Existing content/i18n/controller tests verify the underlying structure, while built-output checks verify the hidden heading, flat directory markup, tab strip and localized names. Browser visual acceptance remains user-owned for this change.

### Topic expansion without navigation — 2026-12-12

Clicking a top-level sidebar topic summary now only expands/collapses its details element. It no longer executes cd or changes the central file list, selected record, Atlas, command directory or URL. Clicking a document still selects/navigates and double-click/Enter still opens it. Explicit terminal navigation and chapter filtering retain their existing behavior. Focused controller regressions verify that both expansion and collapse leave the URL and mounted index/Atlas nodes unchanged.

## Local browser check — 2026-12-12

A focused local-browser check covered topic expansion, record selection, Atlas synchronization/zoom, an embedded HTML source, external-opening confirmation and terminal Tab completion. It found a cross-topic chapter bug: clicking a chapter in a different topic applied its record filter to the previous directory. Chapter selection now atomically switches to the owning topic and preserves that chapter filter; top-level topic expansion still does not navigate the centre. Focused controller tests cover the cross-directory transition. Local Astro content caches were regenerated so chapter translations match current schema/data. Online/demo acceptance remains user-owned.

### Green-phosphor material and CSS ownership — 2026-12-12

The current skin follows green-phosphor references, including [cool-retro-term](https://github.com/Swordfish90/cool-retro-term), rather than the preceding olive/ivory treatment. Near-black glass, bright green accents, dark selected rows, localized title glow and a fine static raster replace pale filled headings and cream keycaps. Source documents retain their own appearance; no filter is applied to iframe content.

DataTerminalLayout imports the compatibility entry `styles/data-terminal.css` once. It delegates to `data-terminal/index.css`: `tokens.css` owns the palette, `layout.css` owns geometry/responsiveness, `controls.css` owns component appearance, `phosphor.css` owns replaceable screen material and `site-chrome.css` owns route placement plus existing shared chrome color variables. The native terminal renderer consumes these tokens. Shared Header/Footer retain their component geometry and typography. No new fonts, images or animation loops are introduced; reduced-motion and forced-color support remain.

The local reader's formerly embedded JavaScript CSS is now `data-terminal/reader.css`, loaded through Vite's public `?inline` interface into its isolated iframe. It imports the same palette tokens; native paper surfaces use white instead of cream, without recoloring scanned pixels. Reader loading, paging and zoom logic is unchanged.

### CRT enclosure experiment — 2026-12-12

DataTerminalLayout wraps the shared Header, workstation slot and shared Footer together in `dt-crt-machine` / `dt-crt-glass`: the entire page occupies one screen inside the enclosure. The isolated `crt-shell.css` adds a graphite enclosure, beveled recess, lower ventilation texture, elliptical glass corners, a curved specular highlight and edge shading. One continuous glass/raster layer covers the page screen, including the shared Header/Footer; the workstation has no separate monitor border. This is a CSS depth illusion, not geometric barrel distortion: no ancestor transform/filter is introduced, preserving viewport-fixed source-window positioning and readable text. Mobile reduces the enclosure thickness; forced colors removes decorative surfaces. No new scripts, images or motion are added. The fuller enclosure uses some viewport width and extends page height; the footer remains below the workstation.

### Edge-to-edge enclosure, scrollbars and footer spacing — 2026-12-12

The outer enclosure now has zero margin against the browser viewport, with small 12px top outer corners over a black page background and retained elliptical glass corners. The casing uses an intermediate 16–30px desktop thickness (10px/8px on mobile). Glass depth comes from border-radius, a shallow curved top reflection, edge shading, low-opacity scanlines/RGB phosphor texture and inset/outer box shadows, not transformed content. All textures are static. `scrollbars.css` is shared by the page and local reader: the document root, internal panels and reader use the same dark track and green thumb, with native scrolling and forced-color fallback. Cross-origin source iframe scrollbars remain controlled by their source documents.

CommonFooter exposes inherited CSS variables `--footer-padding-block-start` and `--footer-padding-block-end`, defaulting to its existing 2em/3em spacing. DL Data sets only its footer wrapper to 0.75rem/0.85rem. This deliberately extends the earlier color-only chrome boundary with opt-in vertical spacing; shared footer content and other pages' default layout remain unchanged. No site-config schema or fixed footer height is added.

### Maximized source boundary — 2026-12-12

Maximized source dialogs now fill the visible inner CRT glass, covering shared Header/Footer and terminal bars rather than reserving workstation chrome space. page-chrome.js projects the glass rectangle into viewport insets, updated on scroll, viewport resize and observed chrome/glass resizing. The fixed dialog remains inside the casing, including when the page is scrolled to its footer. Normal source placement, dragging and restore state are unchanged. Focused tests cover top-of-page, footer-scroll and small-screen bounds.

### Continuous terminal surface inside the CRT — 2026-12-12

The new `screen-layout.css` owns the interior adaptation separately from the physical casing: directory, file index, Atlas, console and function bar lose their enclosing rectangles and gaps, retaining only shared column/row separators. At narrower breakpoints the separators follow the stacked layout. Floating source-window outlines and interactive control boundaries remain. Shared Header/Footer keep their implementations but use transparent existing chrome background/border variables so they no longer form inset plates. Glass padding is 6px vertically/0 horizontally, with a single 6px workstation inset (4px on mobile) instead of stacked glass/workstation padding. The outer casing, reflection, source maximize bounds and footer spacing are retained.

The glass has no border, spread-shadow rings or green perimeter highlights; only blurred depth shading and broad surface reflections remain. The physical casing remains separate.

Following feedback on the heavy CRT experiment, the current material keeps scanlines and RGB stripes near the threshold of perception (08 black scanline alpha, 02/04 RGB alpha), removes text color fringing and uses only soft text bloom. Broad reflection and gentle edge shading supply depth without an obvious raster pattern. Shared-header logo text stays bright with reduced glow. The material remains static, pointer-transparent and borderless; source documents are not blurred or recolored, and forced colors removes the glow.

### Returning from search and reading from the Atlas — 2026-12-13

Exit search stays above the panels, including for empty results. Search history entries retain the previous browsing selection, chapter and view. A direct search URL falls back to browsing the current directory. Enlarged desktop panes offer Restore. Search results use a chronology in the Atlas. Selecting a work updates the title and Open link below the map.
