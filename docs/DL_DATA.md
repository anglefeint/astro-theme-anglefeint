# DL Data

DL Data opens at `/<locale>/dldata/`; each registered source has a `/<locale>/dldata/AF-000001/` address. Interactive URLs use fragments such as `#directory`, `#files/cyberpunk?record=AF-000071`, `#atlas/cyberpunk?view=timeline`, `#terminal` and `#search?q=turing`. The fragment stores the current location. Browser history tracks changes, including mobile pane switches. The desktop keeps its multi-pane layout. The About sidebar and shared header both link to the terminal in the current language. Setting `theme.dlData.enabled` to `false` hides both links and disables the routes. The default is `true`. BaseHead and the generic filesystem/session, native input/renderer and read-only reader used by About are reused. DL Data supplies its own entries and source-window adapter; About's modal, window state, stored preferences and backdrop are not mounted.

## Portable topics

Keep topic and record translations in the same JSON file. Missing translations use the original field.

Create a file such as `src/settings/dl-data/research.json`, then import it in [src/settings/dl-data.ts](../src/settings/dl-data.ts) and add it to `topics`. A minimal topic looks like this.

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

Record and entity IDs must be unique across topics. The loader derives membership from `records` and `entities`. Keep references local. Optional `sections`, recursive `children`, `relations` and `views` live in the same JSON. With no views the Atlas uses a timeline. The demo also registers Resident Evil.

On mobile, the solid green button identifies the active pane. Directory, Files, Atlas and Terminal switch views. Random is a separate action.

### Installing and editing topics

The [Starter](../scripts/starter-templates/settings/dl-data.ts.template) imports official topics from the installed theme. Local imports stay under your control. See [mixing official and local topics](CONFIGURATION.md#dl-data-imports).

- The registry controls inclusion. Keeping a JSON file on disk without registering it leaves it out of DL Data. Removing a registered topic removes its generated record pages. Keep IDs stable when translating or renaming.
- The package derives membership and order from `records` and `entities`. Use HTTPS for `sourceUrl`. The JSON adapter also accepts `id`, `url` and a numeric `year` in place of `recordId`, `sourceUrl` and `published`. Use the canonical fields for a full date.
- For topics with a `collection` value, Files shows the optional `subtitle` beside the title. Keep it short so it fits on one line.
- Each topic can translate `title`, `subtitle`, `viewTitles`, `stageTitles`, `sectionTitles` and `sectionDescriptions` inside `translations[locale]`. Use view and section IDs as keys, and original stage headings for stages. Records accept `title`, `summary` and `note`. Entity translations use `label`. Set `titleDisplay` to `original-first` for bilingual work titles. The global locale list controls route generation and the theme supplies interface labels.
- Each section lists its record IDs. Its optional `period` appears beneath the chapter title in the directory on desktop and mobile. Sections must partition the topic. Omit `children` to derive folders from sections or list works directly. Simple topics need no entities or relations. The adapter supplies a timeline and never infers historical influence.

## Topic directories

The only registry is `theme.dlData.topics`. Omitting it or providing `[]` selects no records. Each nonempty topic owns a root folder. Its optional `children` array can contain nested folders with a unique `id`, localized `title` and `translations`, chapter references via `sectionId`, or leaves such as `{ "id": "first", "recordId": "AF-000001" }`. Include each record exactly once. Unknown references, duplicate IDs, empty folders and nesting beyond 32 levels fail validation.

Maintain official topics in [the package data directory](../packages/theme/src/data/). The demo and Starter select topics independently through the same package exports.

## Current surface

Open DL Data from the shared header. Desktop shows the directory, Files, Knowledge Atlas and console together. Click the folder icon to expand or collapse it without changing the selection. Click the topic name to switch Files and the Atlas to that topic and clear the chapter filter. Select a chapter to filter Files, then select it again to clear the filter. Selecting a record synchronizes Files and the Atlas. Double-click a file, press Enter, use Open or issue `open AF-000005` to read it. Entry and direct links select content without requesting an external source. External-only sources ask for confirmation.

External HTML frames have a white backing for transparent pages with black text. The local reader keeps its dark surface. The first reader opens centered. More readers cascade and keep their own positions and tabs. Closing the last resets the cascade. Maximizing covers the shared header and footer inside the visible glass. The menu has an opaque background so terminal output cannot show through it.

At 720px and below, opening the plain DL Data URL starts in Data Directory so readers can choose a topic. Tap anywhere on a topic or chapter row to expand or collapse it without leaving the directory. Tap Files to see the selected topic or chapter, or tap a record to switch directly to it in Files. Tap a row in Files, including a search result, once to open it. Repeating a search returns to Files even when the query is unchanged. Direct record, topic and search links still start in Files. The touch bar switches among the directory, files, Atlas and terminal, and offers random discovery. Use Search in the terminal. Exit search restores the previous selection when available. On desktop F2 and F5 toggle larger views. See [visual ownership](VISUAL_SYSTEMS.md#dl-data-bodydata-terminal-page).

## Source files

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

## Module boundaries

- [Topic expansion](../packages/theme/src/project/dl-topics.mjs) supplies public data. The [personal workspace](../packages/theme/src/scripts/data-terminal/personal/) owns local notes, relations and browser storage. Preserve import validation, conflict protection and backups. Keep private content out of static routes and search indexes.
- The [Atlas](../packages/theme/src/scripts/data-terminal/atlas/) follows the topic's declared timeline, network or directory. References must resolve. Preserve selection between Files and Atlas.
- [Opening policy](../packages/theme/src/scripts/data-terminal/opening.js) selects external or embedded readers. Load a source only on explicit open. On close or replacement, prevent stale requests from updating the next window.
- Keep [terminal presentation](VISUAL_SYSTEMS.md#dl-data-bodydata-terminal-page) independent of topic names and record counts.

## Communist Espionage collection

The opening chapters trace revolutionary movements from 1789 and distinguish political affiliation from intelligence assignments. The Spanish Civil War chapter pairs Orwell’s memoir with the 1938 POUM judgment. The final two chapters cover globalization (1991–2017) and the new Cold War (2018 onward). The 2018 boundary reflects a shift in US defense strategy and is an editorial choice.

Assign each record to one chapter by subject, even when a case spans decades. Use `related` for further reading across chapters. Keep the source’s evidentiary status in the summary, especially when presenting allegations, court findings, fiction or testimony at a hearing. The tree shows editorial groupings. Its links do not establish collaboration or a chain of command.
