---
doc_id: refactoring
doc_role: internal-guide
doc_purpose: Track modular refactoring, decisions and validation.
doc_scope: [architecture, agent-workflow]
update_triggers: [architecture-change, workflow-change]
source_of_truth: true
depends_on: [AGENTS.md, CONTRIBUTING.md, docs/VALIDATION_POLICY.md]
sync_targets: [translations/docs/REFACTORING.zh-CN.md]
---

# Modular refactoring plan

[简体中文](../translations/docs/REFACTORING.zh-CN.md) · [AGENTS](../AGENTS.md) · [CONTRIBUTING](../CONTRIBUTING.md) · [Validation](../docs/VALIDATION_POLICY.md) · [Doc sync](../docs/DOC_SYNC_WORKFLOW.md)

**Complete.** Step 73 closes this refactoring effort. Simplify individual modules during routine maintenance where useful. See the [closeout decision](#closeout).

Revise this plan as evidence changes. Keep IDs stable and use A/B suffixes for splits. Record date, reason, impact and next action in both languages when dependencies, risks or test gaps change the order or scope. Work on one module at a time for structural changes. A reviewed style batch may span modules when the same safety checks apply. Preserve existing edits.

Inspect callers, dependencies, package paths and tests. Establish API, ordering, failure and resource ownership contracts. Add missing behavior tests first. Compare metrics, focused tests and outputs before and after. Build as needed and check affected UI locally under the validation policy. The user owns online acceptance. No automatic commits or releases.

| Phase | Step | Scope                                                                                  | Status |
| ----- | ---- | -------------------------------------------------------------------------------------- | ------ |
| 0     | 00   | Baseline, contracts and test inventory                                                 | Done   |
| 1     | 01   | Machine exports, ownership and repeat builds                                           | Done   |
| 1     | 02A  | Config AST, import relocation and ordered split plan                                   | Done   |
| 1     | 02B  | Config transaction, concurrent edits and rollback                                      | Done   |
| 1     | 03   | Scaffold content commands and path guards                                              | Done   |
| 1     | 04   | Cover discovery, cache and output identity                                             | Done   |
| 1     | 05   | Astro route registration, then CLI dispatch                                            | Done   |
| 1     | 06   | Manager detection, upgrade snapshots and recovery                                      | Done   |
| 2     | 07   | Terminal sessions, commands and filesystem                                             | Done   |
| 2     | 08   | Terminal input, execution and disposal                                                 | Done   |
| 2     | 09   | Terminal renderer and reader isolation                                                 | Done   |
| 3     | 10   | DL Data model, menu, atlas and command rules                                           | Done   |
| 3     | 11   | DL Data navigation, preferences and search races                                       | Done   |
| 3     | 12   | DL Data explorer, reader and tabs individually                                         | Done   |
| 3     | 13   | DL Data controller and session ownership                                               | Done   |
| 3     | 14   | Decoder pipeline, asynchronous results and history                                     | Done   |
| 4     | 15   | About window geometry, mobile input and startup                                        | Done   |
| 4     | 16   | Matrix Passage playback, input and cancellation                                        | Done   |
| 4     | 17   | Matrix Passage rendering, geometry and frame cost                                      | Done   |
| 5     | 18   | Reusable effects, caches and pause/resume                                              | Done   |
| 5     | 19   | Home, Fragments, music and search interactions                                         | Done   |
| 5     | 20   | Utilities, search, social images and project config                                    | Done   |
| 6     | 21   | Astro components, routes, TS and SEO output                                            | Done   |
| 6     | 22   | Maintainer scripts and test fixtures                                                   | Done   |
| 6     | 23   | Rescan, compare API and package contents, document exceptions                          | Done   |
| 7     | 24   | Three independent regression fixes                                                     | Done   |
| 7     | 25   | DL Data personal workspace and Atlas                                                   | Done   |
| 7     | 26   | Data initialization                                                                    | Done   |
| 7     | 27   | White Rabbit animation                                                                 | Done   |
| 7     | 28   | Fragment comment lifecycle                                                             | Done   |
| 7     | 29   | Starter distribution sync                                                              | Done   |
| 7     | 30   | Second pass verification                                                               | Done   |
| 8     | 31   | Review remaining warnings                                                              | Done   |
| 8     | 32   | Metadata validation and issue order                                                    | Done   |
| 8     | 33   | Installed starter build assertions                                                     | Done   |
| 8     | 34   | Decoder detection, JWT and addresses                                                   | Done   |
| 8     | 35   | Numeric reveal and cancellation                                                        | Done   |
| 8     | 36   | SVG and canvas network backgrounds                                                     | Done   |
| 8     | 37   | Music deck presentation                                                                | Done   |
| 8     | 38   | Third pass verification                                                                | Done   |
| 9     | 39   | Review and prioritize                                                                  | Done   |
| 9     | 40   | Maintainer lock and subprocess logs                                                    | Done   |
| 9     | 41   | Template commands and evidence                                                         | Done   |
| 9     | 42   | Fragment hash navigation                                                               | Done   |
| 9     | 43   | Source window fullscreen ownership                                                     | Done   |
| 9     | 44   | Red Queen media playback                                                               | Done   |
| 9     | 45   | Rain glyph atlas                                                                       | Done   |
| 9     | 46   | Fourth pass verification                                                               | Done   |
| 10    | 47   | Red Queen resume ownership                                                             | Done   |
| 10    | 48   | Review 1,684 warnings                                                                  | Done   |
| 10    | 49   | Packed CLI contents and entry points                                                   | Done   |
| 10    | 50   | Registry identity and retry policy                                                     | Done   |
| 10    | 51   | Read-only recovery arguments                                                           | Done   |
| 10    | 52   | npm version ordering and evidence                                                      | Done   |
| 10    | 53   | Release flow option boundaries                                                         | Done   |
| 10    | 54   | Fifth pass verification                                                                | Done   |
| 11    | 55   | Pack failure cleanup                                                                   | Done   |
| 11    | 56   | Review 1,613 warnings                                                                  | Done   |
| 11    | 57   | Avatar decode and playback                                                             | Done   |
| 11    | 58   | Share surface and focus                                                                | Done   |
| 11    | 59   | Fragment frame definitions                                                             | Done   |
| 11    | 60   | Reader progress and cancellation                                                       | Done   |
| 11    | 61   | Audio source and playback attempts                                                     | Done   |
| 11    | 62   | Sixth pass verification                                                                | Done   |
| 12    | 63   | Snapshot and classify style findings                                                   | Done   |
| 12    | 64   | Brace and Boolean migration                                                            | Done   |
| 12    | 65   | Scope-aware declaration conversion                                                     | Done   |
| 12    | 66   | Ordered assignments and exceptions                                                     | Done   |
| 12    | 67   | Equivalence, checks and documentation                                                  | Done   |
| 13    | 68A  | Classify remaining warnings                                                            | Done   |
| 13    | 68B  | Release scope and evidence                                                             | Done   |
| 13    | 68C  | AI diagnostics and scaffold paths                                                      | Done   |
| 13    | 68D  | Search, sitemap and WebMCP                                                             | Done   |
| 13    | 68E  | Decoder and article interactions                                                       | Done   |
| 13    | 68F  | Rendering choices and texture layers                                                   | Done   |
| 13    | 68G  | Test scenarios and fixtures                                                            | Done   |
| 13    | 68H  | Eighth pass verification                                                               | Done   |
| 14    | 69A  | Classify 124 findings                                                                  | Done   |
| 14    | 69B  | Legacy adapter contract                                                                | Done   |
| 14    | 69C  | Closeout identity checks and doubles                                                   | Done   |
| 14    | 69D  | DL Data scenarios                                                                      | Done   |
| 14    | 69E  | Static render fixtures and asset assertions                                            | Done   |
| 14    | 69F  | Verification and rule review                                                           | Done   |
| 15    | 70A  | Dependency and ownership review                                                        | Done   |
| 15    | 70B  | Adapter diagnostics by project layout                                                  | Done   |
| 15    | 70C  | Document discovery and Git paths                                                       | Done   |
| 15    | 70D  | Site origin ownership                                                                  | Done   |
| 15    | 70E  | Personal store connection lifetime                                                     | Done   |
| 15    | 70F  | Verification and sync                                                                  | Done   |
| 16    | 71A  | Triage and reproduce                                                                   | Done   |
| 16    | 71B  | Personal backups and cancellation                                                      | Done   |
| 16    | 71C  | Cleanup and page interactions                                                          | Done   |
| 16    | 71D  | Build and rendering helpers                                                            | Done   |
| 16    | 71E  | Test and type diagnostics                                                              | Done   |
| 16    | 71F  | Audit remaining findings                                                               | Done   |
| 17    | 72   | Replace historical renderers with current output checks and resolve remaining findings | Done   |
| 18    | 73   | Post-refactor regression review and local browser comparison                           | Done   |

## 00 · 2026-12-16

Baseline includes local 0.48.2 changes on 7f4b0b0f. Retain the first pass on hosting and diagnostics/ai.

```sh
npm run lint:review
npm run lint:review -- --files
npm run lint:review -- packages/theme/src/machine
npm run lint:review -- --files packages/theme/src/machine
```

533 JS/MJS files, 0 errors and 3,367 warnings. Size or complexity flags affect 145 files (89 theme, 15 scripts, 40 tests, 1 tool). 42 files contain functions over 150 effective lines. Review TS and Astro separately.

Exceptions and issue log

- Review dictionaries, configuration, render loops and fixtures for cohesion. Preserve reference implementations.
- See 02A for a separate issue. Record reproductions and impact independently of structural edits.

## 01 · 2026-12-16

Keep `machine/generate.mjs` as the entry because tests and package checks depend on its path. A forwarding index would add indirection. Page collection and Fragment aggregation belong to `pages.mjs`, language indexes to `indexes.mjs`, and paths, manifest and export I/O to `files.mjs`. UI, configuration and upgrade contracts are unchanged, so user guides need no edits.

- Module files 4 → 7, effective lines 566 → 778, largest file 226 → 179, longest function 190 → 63, peak complexity 48 → 14, warnings 87 → 0. Explicit branches and module boundaries add lines. Repository warnings 3,367 → 3,280 and size/complexity flags 145 → 141 files.
- The first five test files passed before and after (26 tests). The nine-language fixture build also passed. Copied 2,098 existing HTML inputs to temporary directories, enabled both ARD and WebMCP twice, then disabled both. SHA-256 over file paths, contents and manifest file list matched the prior implementation in all three rounds. No online checks.

```sh
node --test tests/machine-readable.test.mjs tests/machine-pages.test.mjs tests/agents.unit.test.mjs tests/hosting-rules.test.mjs tests/ai-diagnostics.test.mjs
node --test tests/machine-pages-render.test.mjs
```

## 02A · 2026-12-16

Preserved the entry and signature of `planConfigSplit(ts, source, filename)`. Separated TypeScript structure checks, reference analysis and import relocation, and ordered file generation. Validate all fields before collecting references per destination to preserve error order. CLI, transaction, configuration and user steps are unchanged, so user guides need no edits.

- Planner files 1 → 3, effective lines 290 → 384, largest file 290 → 152, longest function 289 → 29, peak complexity 52 → 12, warnings 45 → 0. Explicit branches and separate functions add lines. Repository warnings 3,280 → 3,235 and size/complexity flags 141 → 140 files.
- Six existing and three new tests passed on both implementations. A one-off comparison of 280 inputs matched paths, order, contents and repeated splitting for 256 plans, plus error types and messages for 24 rejections. npm pack dry run included all three planner modules.
- Separate issue (fixed in 24). Importing `locale0` and using `i18n: { defaultLocale: locale0, locales: { en: {} } }` produces a duplicate language alias in `locales/index.ts` on both implementations. Reproduced in plan output only. Naming behavior remains unchanged.
- Follow-up completed in 02B. Checked the `config-split.mjs` and `data-init.mjs` callers of `config-transaction.mjs` for locking, concurrent edits, backups and failure recovery.

```sh
node --test tests/config-split-plan.unit.test.mjs tests/config-split.unit.test.mjs
npm run lint:review -- --files packages/theme/src/scaffold/config-split-plan.mjs packages/theme/src/scaffold/config-split-ast.mjs packages/theme/src/scaffold/config-split-imports.mjs
```

## 02B · 2026-12-16

Kept the transaction in one file. Extracted preflight, lock acquisition, backup, exclusive creation, atomic replacement and conditional rollback. The transaction tracks only created paths. Effective lines 141 → 173, longest function 138 → 43, peak complexity 34 → 6, warnings 22 → 0. All 15 tests across config-transaction, config-split and data-init passed before and after. Four new cases cover an occupied lock, a late file collision and concurrent edits to the entry or a generated file.

## 03 · 2026-12-16

Shared locale precedence and lazy config loading in scaffold/shared.mjs. Separated post creation and reserved route checks. Kept localized templates together. Across eight files, longest function 49 → 48, peak complexity 15 → 11, warnings 21 → 0. All 23 tests passed before and after, including two CLI fixtures for file preservation and locale overrides. Separate risk from inspection: new-page checks existence before a non-exclusive write. Concurrent creation could overwrite a file. No change to that policy here.

## 04 · 2026-12-16

Source discovery moved to covers/sources.mjs. Edge and tone preparation share disposable cache checks in cache.mjs. Persistent variants, output order, recipe and pixel formulas remain separate. Nine → eleven files, longest function 147 → 67, peak complexity 47 → 13, warnings 112 → 0. Fifteen focused tests passed before and after plus two fixture builds after. Updated the Fragment fixture to distinguish read-only validation from automatic build preparation and inspect actual math selectors because a shared non-math stylesheet also had a math filename.

## 05 · 2026-12-16

Separated route patterns, project setup and build export hooks. CLI commands dispatch to dedicated handlers, retaining doctor ai and hosting options from the working tree. Longest functions 111 → 43 (integration) and 100 → 30 (CLI). Combined warnings 21 → 0. 58 tests passed before and after. Matched output, errors and exit status for 23 help/invalid invocations. Integration wiring and packed CLI checks passed.

## 06 · 2026-12-16

Split lock discovery, adapter choice, version checks and Yarn validation. Kept recovery checksum, confirmation and exclusive claim ordering. Detection peak complexity 37 → 12, recovery longest function 54 → 48. Across 11 files warnings 62 → 0. All 41 package-manager and integration-upgrade tests passed on both implementations with npm, pnpm, Yarn Classic, Yarn 4 and Bun fixtures. Independent npm check:installed passed using a local tarball. No manager matrix or live release.

## 07 · 2026-12-16

Separated virtual path arguments, listing, file reads, completion and bounded JSON fetching. Sessions retain their own working directory. Longest session function 100 → 67 and peak complexity 26 → 11. The 21 focused terminal and DL Data tests passed before and after. Check local interactions with 08–09.

## 08 · 2026-12-16

Each controller owns its session state. input.js handles native edits, history, paste and completion. view.js owns focus, wheel subscription and scheduled sizing. A late completion test covers both newer input and disposal. All 22 focused tests passed before and after. Longest function 389 → 75, peak complexity 45 → 15, warnings 62 → 0 across these three files.

## 09 · 2026-12-16

Separated host restoration, DOM nodes, viewport measurement and frame updates. Kept the small reader intact. Longest renderer function 174 → 60, complexity 9 → 9. Terminal went from 7 files and 126 warnings to 9 files and zero warnings. All 32 focused tests passed, including instance isolation, DOM reads, teardown and both consumers. Local About ls, view and Escape and DL Data pwd and history recall worked. No visual measurements.

## 10 · 2026-12-16

Split recursive menu validation from child generation and localized titles, Atlas scope from edge and group construction, and shell dispatch from search, files and record commands. Preserved command priority, membership and ordering. Six files, warnings 92 → 0, longest function 220 → 59, peak complexity 51 → 15. All 81 DL Data tests passed before and after.

## 11 · 2026-12-16

Separated directory restoration, pane serialization and batched search reads. Tests cover invalid escapes, home and root routes, query privacy, shared requests, supersession, retry and optional storage. 81 existing tests plus 3 new cases passed. Warnings 24 → 0, peak complexity 25 → 13, longest function 36 → 40. Separate observation: supersession is checked before each batch. An already awaited final batch may still resolve to its original caller without replacing the active cache. Kept caller guards and timing unchanged.

## 12 · 2026-12-16

Separated explorer selection and listeners from DOM construction. The reader entry supplies CSS and PDF worker assets to a per-frame runtime with separate controls. Tab activation and disposal are independent of source mounting. New local text fixtures cover literal text, abort, cleared readiness and late responses. 84 existing cases plus 2 new ones passed. Production files 3 → 7, warnings 111 → 0, longest function 360 → 74, complexity 37 → 13. No live PDF or remote scan checks.

## 13 · 2026-12-16

The controller owns mounting, the abort signal and the current session. Separate modules handle navigation, page rendering, console, delegated events and personal data merges. Six files replace the controller, longest function 608 → 76, complexity 31 → 12, warnings 70 → 0. 86 DL Data cases passed before and after, 109 with related terminal, About and settings checks. Local cd /, graph selection, Timeline and browser back restored the directory and record. No external source opened.

Checkpoint after 02A → 13: 539 → 556 JS/MJS files, 3,235 → 2,573 review warnings, 140 → 116 files flagged for size or complexity. The label dictionary, personal workspace, Atlas views, window and progress helpers remain separate review items.

## 14 · 2026-12-16

Separated form controls and keyboard navigation from request revision, reveal animation and precision updates. Kept the bounded pipeline and lazy history content. Warnings 46 → 0, longest function 372 → 70, peak complexity 17 → 10. 28 focused tests passed before and after including a stale failure after edit or restart. Local Decoder decoded SGVsbG8= to Hello, expanded history, reused output and cleared both fields. Step 13 build finished with 2,097 pages and 1,421 indexed documents before these Decoder edits.

## 15 · 2026-12-16

Separated window mode, persistence, fullscreen, anchors and events. Extracted launcher dragging, modal decoder loading, title typing and reading progress. Startup still uses the existing effect scope. Seven files → eight, 77 → 0 warnings, longest function 329 → 70, peak complexity 20 → 13. 18 tests passed before and after including mobile drag and expanded window commands. Local About minimized and restored, opened the lazy Decoder and closed it with Escape.

## 16 · 2026-12-16

Separated input and door controls, overlay setup, clock, travel and animation loop. Kept the 30 fps scheduling condition. Warnings 49 → 0, longest function 356 → 79, complexity 39 → 14. 14 tests passed. A fixed-clock local draw stub produced identical normal and reduced-motion traces through door activation, pause, resume, keyboard look, reverse and repeated disposal with no remaining frame.

## 17 · 2026-12-16

Moved GLSL into shaders.js and separated GPU setup, buffers, draw groups and cleanup. Kept geometry math, vertex layout and shaders intact. Longest function 363 → 77, peak complexity 33 → 13, warnings 25 → 1. Kept the five-argument renderer API. 14 tests passed before and after. A mock WebGL comparison at two viewport widths with open and closed doors produced the same 1,540 calls including 44 draws and 8 shader sources. Local Oracle reached idle, responded to ArrowRight and returned focus on Escape. No FPS or pixel measurements.

## 18 · 2026-12-16

Prioritized the shared rain renderer and glyph cache, separating surface sizing, column creation, frame scheduling, font readiness and the atlas queue. Warnings 42 → 1, longest function 212 → 79, peak complexity 20 → 12. Preserved the five-argument cache draw contract. 37 tests passed before and after including deterministic render commands and lifecycle. Kept specialized atlas rasterization and unrelated effects intact for separate review.

## 19 · 2026-12-16

Separated home mirror GPU work, preview activation, Fragment paging and thumbnails, deck state restoration, search sessions and result markup. 36 tests passed before and after. Local wide-screen key opened the corridor, Fragment advanced to page 2, search returned 16 matches, and the music deck expanded and collapsed without playing audio. Five files, 130 → 3 warnings, longest function 306 → 83, complexity 18 → 15. Kept the single-use shader with its mirror and the cohesive lifecycle and pager functions (82 and 83 effective lines).

## 20 · 2026-12-16

Separated shuffle round validation, search bundle imports, public image path resolution and DL Data topic normalization and expansion. Kept validation order and shared import promises. Five files, warnings 36 → 0, longest function 69 → 44, peak complexity 29 → 13. 33 targeted tests passed before and after.

## 21 · 2026-12-16

Moved JSON-LD escaping to utils/head.ts and computed the shared header section path once. Kept locale overrides, About fallback, translation dictionaries and layout styles intact. Existing i18n-config tests could not resolve extensionless TS imports in Node. Reused the Jiti loader with unchanged assertions. 15 tests passed before runtime edits and 16 after, including multilingual script escaping. Across 63 built pages (nine locales × seven routes), canonical, alternate, OG locale/URL, robots and JSON-LD hashes matched. Local Chinese About returned zh-CN, its self-canonical and three JSON-LD types.

## 22 · 2026-12-16

Kept arguments, Git, file reads and reporting in suggest-doc-updates.mjs. Isolated change classification, direct matches and dependency traversal in doc-suggestions.mjs. Four CLI samples retained byte-identical output. Two new tests cover accumulated reasons, priority, cycles and missing targets. Five documentation and lint-tool tests passed. Review warnings 29 → 0. A type-check follow-up declared the mirror pause timestamp and made its WebGL stub explicit. Five mirror tests passed including double pause during repair.

## 23 · 2026-12-16

First pass complete. Compare Step 00 with the final working tree, including pre-existing edits on 7f4b0b0f.

| Read-only review                               | Before | After |
| ---------------------------------------------- | -----: | ----: |
| JS/MJS files                                   |    533 |   563 |
| Warnings                                       |  3,367 | 2,142 |
| Files above size or complexity thresholds      |    145 |    99 |
| Files with a function over 150 effective lines |     42 |    23 |

- ESLint passed. The separate review still reports 1,438 brace and 407 function-style warnings. Astro checked 779 files with zero errors or warnings. Three hints remain in Red Queen, release-flow and the Fragments browser fixture. The final focused selection passed 266 tests. The build produced 2,097 pages and 1,421 indexed documents. Local interaction checks are recorded above. No online acceptance, browser suites, full unit suite or performance measurements.
- Package preview contained 672 files including all 83 modified and 35 new theme source files. The original working tree already included hosting and diagnostics in the package. Compared with HEAD, exports and bin maps match and surviving edited JS/MJS/TS files retained their explicit exports. The packed CLI check passed. A static scan of 312 packaged JS/MJS files found no missing targets or cycles among explicit relative JS/MJS imports.
- Doc suggestions from 149 working-tree entries returned 146 direct matches, zero propagated or skipped and zero metadata errors. Updated internal ownership in ARCHITECTURE and VISUAL_SYSTEMS and both plans. The structural edits preserve commands, settings, upgrade steps and publication behavior. They require no additional public guides, starter copies or release notes.
- Retained cohesive dictionaries, rendering math, five-argument drawing APIs and comparison fixtures. In a second pass, review DL Data personal/workspace.js and atlas/views.js, scaffold/data-init.mjs, White Rabbit, fragment-comments.js and starter sync separately with behavior fixtures. Keep the naming collision (02A), creation race (03) and pending search batch (11) separate from refactoring.

## 24–30 · 2026-12-16

- 24. Each new reproduction failed before the fix. Locale aliases skip existing import bindings. The page CLI uses exclusive creation and preserves the existing collision message. A dangling link and three concurrent creators are covered. DL Data ignores superseded results after every await, including an empty result and the last batch. In-flight work is not cancelled.
- 25. Personal mutations moved to commands.js. Workspace retains validation, serial writes and notification. Atlas layout is independent of node and edge creation. Longest functions fell from 244 to 93 and 137 to 38 effective lines. All 87 DL Data tests passed.
- 26. Separated dependency checks, seed collection and source insertion while retaining the shared transaction. Longest function 112 → 62. All 15 initialization, transaction and split tests passed.
- 27. Separated trigger, animation and particle painting. Longest function 221 → 121. All 11 reference and lifecycle tests passed.
- 28. Split dialog, discussion state and embed transport. Longest function 231 → 108. A simulated client verified early messages, source filtering, focus return and teardown before and after.
- 29. Extracted Git snapshots, drift detection and distribution file operations. Shared the extra-post rule. No actual distribution sync was run.
- 30. In the six original files and their three new modules, review warnings fell from 171 to 7. Kept six longer functions to retain local ownership of workspace, animation and comment state. The sync entry remains 431 lines with explicit worktree and Git safeguards. Repository scan compared with Step 23 shows 563 → 567 files, 2,142 → 1,976 warnings, 99 → 97 flagged files and 23 → 20 files with a function over 150 lines.
- 145 focused tests passed. ESLint, tarball CLI and build passed (2,097 pages and 1,421 search documents). Astro reported zero errors or warnings and three unchanged hints. Locally checked Atlas selection, local listing, rabbit focus and comment initialization. No live Giscus, browser suites or performance measurements. Doc suggestions from 160 workspace entries matched 146 documents directly, with no propagated hits, skips or metadata errors. Updated architecture, visual ownership and both plans. No command syntax, public settings or migration steps changed.

## 31 · 2026-12-16

Of 1,976 JS/MJS warnings, 1,692 concern braces or function style, 80 concern branching or nesting, 104 concern size and 100 concern parameters or expressions. Packages account for 978, maintenance scripts 366, tests 631 and tools one. Prioritize validation order, deeply nested installed output assertions and runtime state boundaries. Preserve reference fixtures, dictionaries and rendering formulas. Review check-template separately because it spans distinct starter checks.

## 32–38 · 2026-12-16

- 32. Metadata validation separates document identity, field shape, allowed values, relationships and reporting. Peak complexity 64 → 10, longest function 152 → 38. A temporary fixture with repeated IDs, invalid fields, missing targets and absent metadata produced the same exit code and byte-identical diagnostics. The 146-document check passed.
- 33. The installed Starter runner retains fixture creation, build selection and temporary directory cleanup. Moved built-page checks to `scripts/check-installed-output.mjs`. The en/always smoke build passed before and after. The full matrix was excluded. The runner retains 410 effective lines, down from 638, with peak nesting reduced from eight to at most three.
- 34. Separated format hints, JWT shape and indentation limits, and Bitcoin prefix, checksum, program and type checks. Peak address complexity 29 → 11. All 18 focused Decoder tests passed.
- 35. Split DOM preparation and restoration, painter, playback and cancellation listeners. Longest function 164 → 75. Seeded drawing and cleanup tests passed. Locally SGVsbG8= produced Hello, history recorded Base64 and the temporary canvas was released.
- 36. Separated graph creation from drawing and frame scheduling in both network backgrounds. The SVG test passed before and after, covering the 720/721 boundary, reuse and cancellation. Kept the SVG and canvas lifecycle closures together at 120 and 112 lines to keep resize, pause and cleanup state local.
- 37. Split the music panel, playback indicators and expanded details. Peak complexity 19 → 7. The local expand control toggled aria-expanded in both directions without starting audio.
- 38. Review warnings fell from 1,976 to 1,797 across 567 → 569 JS/MJS files. Flagged files 97 → 91, files containing a function over 150 effective lines 20 → 17, complexity warnings 24 → 16 and excessive nesting 51 → 23. The edited scope retains only the three size exceptions above. No rules changed.
- The 53 selected tests passed. Local article loading mounted the AI canvas and its embedded comment widget automatically reported a missing discussion. No live comment interaction, automated browser suite, screenshot or performance benchmark. Doc suggestions covered 172 working-tree entries with 146 direct matches, zero propagated, skipped or invalid documents. Updated architecture, reusable effects and both plans. Public commands, settings, package exports and upgrade steps remain unchanged.
- ESLint passed. Astro checked 785 files with zero errors or warnings and the three previously recorded hints. The production build generated 2,097 pages and indexed 1,421 documents.

### Remaining review priorities after 38

Of 1,797 warnings, 1,557 concern braces or declaration style. The remaining 17 files with functions over 150 effective lines include 12 tests or reference fixtures, two maintenance scripts and three theme files. Keep frozen rendering references intact.

| Candidate                                                                         | Reason to review                                                            | Evidence needed first                                                                   |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `scripts/maintainer-session.mjs` and `scripts/check-template.mjs`                 | Session cleanup and independent Starter checks have different failure paths | Capture failure ordering and cleanup using temporary fixtures                           |
| `scripts/fragment-links.js` and `scripts/data-terminal/window.js` under the theme | Event ownership spans several interactions                                  | Verify focus, cancellation and repeated mounting                                        |
| `effects/red-queen/red-queen.js` and `effects/matrix-rain/head-glyph-atlas.js`    | Media and cache lifetime cross async boundaries                             | Compare fallback, pause and disposal behavior before edits                              |
| `scripts/matrix-passage/geometry.js`                                              | The 174-line function produces tightly coupled vertex data                  | Keep together unless a change can preserve buffer order with a deterministic comparison |

## 39 · 2026-12-16

Prioritize lock release, command failures, stale navigation, fullscreen ownership, media teardown and bitmap lifetime. Of 1,797 warnings, 1,557 are style, 44 complexity or nesting, 101 size and 95 parameters or expressions. Packages account for 863, scripts 302, tests 631 and tools one. Preserve geometry, frozen fixtures and the remote browser workflow. Test template commands locally with a stand-in CLI.

## 40–46 · 2026-12-16

| Step | Responsibility and retained behavior                                                                                                                        | Longest function before → after | Peak complexity before → after |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------ |
| 40   | Separate lock waiting, stage timing, subprocess logs and cleanup. Preserve failure ordering.                                                                | 194 → 69                        | 15 → 8                         |
| 41   | Move command arguments, readiness, evidence and child cleanup to `scripts/template-commands.mjs`. Keep browser assertions and scenario order in the runner. | 126 → 126                       | 18 → 14                        |
| 42   | Separate hash handling, shared index request and destination validation. Remount cancels stale work.                                                        | 145 → 80                        | 17 → 11                        |
| 43   | Separate native fullscreen ownership. Keep focus, placement and window commands in one closure.                                                             | 143 → 126                       | 15 → 12                        |
| 44   | Separate mounted player, playlist and media release. Preserve native playback and holds.                                                                    | 170 → 79                        | 10 → 9                         |
| 45   | Separate grid measurement, demand queue and bitmap copy. Keep phase ordering, padding and batch size.                                                       | 151 → 74                        | 18 → 15                        |

Step 46. With the same rules, 569 → 572 JS/MJS files, 1,797 → 1,684 warnings, 91 → 87 flagged files and 17 → 14 with functions over 150 effective lines. Complexity 16 → 13, depth 23 → 17, nested callbacks unchanged at five. The six original files plus one helper and two tests account for 137 → 24 warnings. The template runner retains 23, including its 603 lines and 126-line browser scenario. The source window closure accounts for one.

52 baseline tests passed. Final selection passed 144 related tests plus three template fixtures using a stand-in CLI and loopback server. Local checks covered a Fragment second-page jump with query and focus, Home canvas mounting, DL Data local summary and an isolated window with native fullscreen disabled, and wide article replay. Embedded Giscus reported a missing discussion. No comment interaction, remote template acceptance, browser suite, visual measurement or performance benchmark.

Doc mapping covered 182 working-tree entries and 146 direct matches with no propagation, skips or metadata errors. Updated architecture, reusable effects, maintainer workflow and both plans. Public configuration, exports and upgrade procedures are unchanged.

ESLint passed. Astro checked 788 files with zero errors or warnings and two existing test hints. The production build generated 2,097 pages and indexed 1,421 documents.

### Independent issue and next review

- In a native DOM fixture on both HEAD and the edited code, resume a hidden video, replay, then reject the old resume promise. The old rejection stops the new video. Track a separate fix with a regression test for ownership of visibility resume. No behavior change here.
- 1,463 remaining warnings concern braces or declaration style. Of 14 long-function files, 12 are tests or references. Keep Matrix Passage vertex order and frozen references intact. Review the pack CLI fixture and published-package verification next, using local fixtures for failure paths before changing release logic.

## 47–48 · 2026-12-16

Reproduced the stale resume failure before checking media identity. Both replay isolation and current-video failure recovery pass. Of 1,684 warnings, 1,463 concern style, 35 complexity or nesting, 96 size, and 90 parameters or expressions. Prioritize five active maintainer scripts with offline verification. Keep the old adapter diagnostic (the public alias uses integration), frozen fixtures and rendering math unchanged. No upload, remote recovery or repository commit.

## 49–54 · 2026-12-16

| Step | Boundary                                                                                                        | Longest function | Peak complexity |
| ---- | --------------------------------------------------------------------------------------------------------------- | ---------------- | --------------- |
| 49   | Pack, manifest and CLI checks. All 138 required entries retain their order.                                     | 191 → 25         | 13 → 13         |
| 50   | Keep tag, metadata and download stages visible. Separate identity validation, retry decision and measured wait. | 104 → 64         | 28 → 15         |
| 51   | Separate recovery argument parsing from identity validation. Restrict npm to view and pack.                     | 44 → 43          | 18 → 10         |
| 52   | Separate prerelease identifier ordering and reuse verification reporting across publication and recovery.       | 68 → 66          | 20 → 10         |
| 53   | Separate mode selection, argument collection and source validation. Keep execution opt-in.                      | 77 → 76          | 23 → 14         |

Step 54. Same 572 files and rules. Warnings 1,684 → 1,613, flagged files 87 → 82, files with functions over 150 lines 14 → 13, complexity 13 → 9 and depth 17 → 16. The five maintenance scripts went from 71 warnings to zero. The four touched tests retain 42 existing style and expression warnings. Keep frozen rendering references intact. Of the remaining warnings, 1,400 concern braces or declaration style. Review interaction cleanup in avatar and sharing controls next if behavior fixtures can isolate it.

64 focused tests passed. Local packing passed before and after, including a separate comparison of the manifest list and three simulated output formats. The local article played a second video after replay. The old rejection was injected in a DOM fixture. Embedded Giscus reported a missing discussion. No live comment interaction, remote verification, browser suite, benchmark or commit-producing test. Doc mapping found 192 working-tree entries, 146 direct hits, no propagation, skips or metadata errors. Updated the changelog, reusable effects, release tools and both plans.

Separate follow-up. The pack checker already uses process.exit on failures, which can bypass temporary cache cleanup. Keep that behavior out of the structural change and test failure cleanup in an isolated directory before modifying it.

ESLint passed. Astro checked 788 files with zero errors or warnings and two existing test hints. The production build generated 2,097 pages and indexed 1,421 documents.

## 55–56 · 2026-12-16

Reproduced cache leaks in isolated failures. Pack into the private temporary directory and unwind before setting exitCode. Preserve child status and user archives. Of 1,613 warnings across 573 files, 1,400 concern style, 30 complexity or nesting, 94 size and 89 parameters or expressions. Of 13 files with functions over 150 lines, 12 are tests or references. Keep vertex generation intact. Choose five interactive modules with focused tests. Compare the SVG output before moving static definitions.

## 57–62 · 2026-12-16

| Step | Responsibility                                                                                                                          | Longest function | Peak complexity |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | --------------- |
| 57   | Keep decode revisions and pointer/focus events together. Playback owns the reversible animation.                                        | 104 → 83         | 16 → 11         |
| 58   | Separate panel construction, viewport bounds, keyboard navigation and dismissal. Keep the five-argument open API.                       | 104 → 43         | 9 → 9           |
| 59   | Separate gradient and clip definitions from lazy path generation. Two consecutive SVG trees and the outline serialized identically.     | 114 → 35         | 5 → 3           |
| 60   | Separate transfer phases and byte labels from frame scheduling and completion cancellation.                                             | 115 → 75         | 9 → 9           |
| 61   | The player owns commands, subscriptions and play attempts. Each track owns audio, download, listeners and Blob URL. Pause retains them. | 141 → 107        | 15 → 15         |

Step 62. With the same review rules, 1,613 → 1,551 warnings, 82 → 79 flagged files, complexity 9 → 8 and long functions 81 → 77. The added pack fixture brings the scan to 573 files. The five interactive modules went from 65 warnings to three. Keep the avatar and player closures for local state ownership and preserve menu call compatibility. Three existing declaration warnings in the music test remain. Of 1,551 warnings, 1,344 concern braces or declaration style. Keep rendering fixtures intact. For a future pass, review the large DL Data controller test fixture for independently reproducible scenarios before splitting it.

124 selected tests passed, including failed pack, missing output, absent archive, tar failure, missing entries, malformed metadata and listener release. The POSIX executable fixtures do not run on Windows. A real local pack passed. Local browser checks exercised avatar activation and reversal, directly opened the fallback menu to check Escape and focus return, played a muted local track through an isolated player and checked completion and cancellation with isolated reader controls. No native sharing, external reader, automated browser suite or performance measurement.

Doc routing covered 199 working-tree entries and 146 direct hits with no propagation, skips or metadata errors. Updated architecture, release tools and both plans. No configuration, package exports or upgrade steps changed.

ESLint passed. Astro checked 789 files with zero errors or warnings and two existing test hints. The production build generated 2,097 pages and indexed 1,421 documents.

## 63 · 2026-12-16

Seventh pass starting point: 573 JS/MJS files and 1,551 warnings. Review 1,011 braces, 333 declarations, 14 coercions and 14 chained assignments across 285 files. Save current contents before editing. Exclude frozen rendering baselines. Preserve lexical captures, initialization order, event handler identity and assignment order. Validate syntax trees, local interactions, focused tests, distribution and build. In pass eight prioritize nested expressions, branching, signatures and cohesive function boundaries. In pass nine review remaining exceptions, lifecycle, duplication and possible enforcement separately. No warning quotas or rule changes in pass seven.

## 64–67 · 2026-12-16

The batch changed 136 theme files, 26 maintainer scripts and 120 test files. It used the JS/MJS review scope and kept all rules and thresholds unchanged.

| Review finding           | Before | After |
| ------------------------ | -----: | ----: |
| Missing braces           |  1,011 |    34 |
| Named function style     |    333 |     9 |
| Implicit coercion        |     14 |     0 |
| Chained assignment       |     14 |     3 |
| File and function length |     90 |   102 |
| Other findings           |     89 |    89 |
| Total                    |  1,551 |   237 |

- 64–65. Compared normalized syntax trees and comments before applying the automated changes. Reviewed lexical dependencies, early references, observer callbacks and module URLs. Preserved inline callbacks. All 46 outstanding findings in the four target rules belong to byte-identical Matrix Rain, Numeric Reveal and White Rabbit baselines.
- 66. Split assignments in original write order. Preserve one completion handler per animation and one rejection handler per transaction. The edge fixture computes intensity once.
- 67. The same 397 focused tests passed before and after. Two further selections of 21 tests each passed, with some overlap. Workspace link, integration, real local packing and static Starter distribution passed (295 files, nine READMEs). A Starter comparison exposed pre-existing Markdown table spacing and separator drift in the nine About reference templates. Synchronized formatting to the corresponding repository articles without changing their text or the comparison.
- Local checks covered Home disclosure, Escape and music panel toggling, About terminal listing, Decoder Base64, DL Data working directory, Blog pagination and article mounting. Embedded Giscus reported a missing discussion. No live interaction, browser suite, screenshot or benchmark. Doc mapping reviewed 477 working-tree entries, 146 direct matches and zero propagated, skipped or invalid documents.
- Next, Step 68 should distinguish extra layout lines from changes in responsibility. Braces and explicit returns raised flagged files from 79 to 89 and files with functions over 150 effective lines from 13 to 14. Review the 40 nested ternaries and 20 parameter findings first, then branching and ownership. Step 69 remains pending. Preserve all reference fixtures.
- ESLint, repository formatting, diff whitespace checks and metadata checks for 146 documents passed. Astro checked 789 files with zero errors or warnings and two existing test hints. The production build generated 2,097 pages and indexed 1,421 documents.

## 68A · 2026-12-16

Split Step 68 by responsibility. Of 237 findings, 53 belong to frozen references, including all 46 remaining style findings. Of the other 184, 99 concern length, 40 nested choices, 19 parameters and 26 complexity or nesting. Prioritize ordered path matching, diagnostic context, named tool schemas, shared result formatting, event ownership and reproducible render decisions. Keep public positional APIs, hot drawing coordinates, historical adapter checks, browser workflows and independent reference implementations unless evidence supports a safe change.

## 68B–68H · 2026-12-16

- **68B**. Release preparation uses ordered scope rules and separate version and message reads. A regression case protects starter precedence. Evidence collection isolates tool versions and ordering. The audit command retains platform selection. Peak preparation complexity fell from 14 to 8.
- **68C**. Grouped diagnostic context by resource and separated media checks from decoding. Peak response complexity fell from 20 to 12. Scaffold URI validation stays ahead of file operations.
- **68D**. Simplified search and sitemap output choices. Eight WebMCP definitions use named fields internally. Public names, schemas, pagination and read-only hints remain stable.
- **68E**. Shared token-call formatting while retaining JSON key order. Separated article control mounting, copy feedback and cleanup. Simplified terminal startup and selection checks. Clipboard retry and late completion cases passed against both implementations.
- **68F**. Split texture layers and crow placement, geometry and packing. Longest functions fell from 101 to 28 and 107 to 70 effective lines. Peak complexity fell from 19 and 17 to 9 each. A seeded comparison matched drawing commands at four widths, both mesh qualities and 1,007 timeline samples. Kept font, rain and timing thresholds local.
- **68G**. Isolated DL Data setup, close actions and localized assertions. The controller scenario fell from 430 to 297 lines. Keep its shared navigation history until individual starting states are reproducible. Simplified related-article expectations and release and DOM fixtures.
- **68H**. With unchanged rules, 573 → 574 files, 237 → 177 findings, 89 → 83 files flagged for size or complexity. Nested ternaries 40 → 1, parameters 20 → 16, complexity 8 → 5, depth 16 → 10, nested callbacks 5 → 1, length 102 → 98. Fourteen files still contain functions over 150 lines. Thirteen are tests or references. The remaining geometry writer owns vertex batches.
- 178 selected tests passed, plus the local HTTP diagnostic case. ESLint, integration wiring and static starter checks passed. Local checks covered decoding, About commands, blog rain and article controls. Build produced 2,097 pages and indexed 1,421 documents. Astro checked 790 files with two existing test hints and no errors or warnings. Updated architecture, visual and release tooling notes. No online acceptance, browser suite or release actions.
- Step 69 starts with 124 findings outside the 53 frozen reference findings. Review large scenarios and adapter contracts before deciding whether to change any rule. Preserve drawing coordinates, compatibility APIs and browser-only cases without adequate independent coverage.

## 69A · 2026-12-16

Of 124 findings outside the frozen references, 54 are in the theme, 12 in scripts, 57 in tests and one in tooling. Review 95 length, 15 parameter, nine depth, three complexity, one callback and one ternary finding. Prioritize independent failure paths and repeated setup. Preserve the historical adapter diagnostic (eight missing aliases on main), shared navigation state, browser-only scenarios and rendering hot paths. Keep thresholds fixed for comparison.

## 69B–69F · 2026-12-16

- **69B**. Separated legacy file discovery, alias validation and runtime export diagnostics in `scripts/check-adapter-contract.mjs`. Peak complexity 21 → 9. The current checkout still exits with status 1 and exactly the original eight missing alias/path messages. A temporary layout with those entries passed before and after. Current package integration and starter checks passed. Keep the historical command separate from current validation.
- **69C**. Split remote refs and package identity validation from batched reads in `scripts/release-closeout.mjs`. Preserved read order, ancestry checks and failure precedence. Split Git command simulation from committed-file responses. The longest production function fell from 91 to 75 lines, the fixture from 107 to 67. Keep the 452-line tool together while prepare and verify share evidence and receipt handling.
- **69D**. Moved mounting into `tests/fixtures/data-terminal-controller.mjs`. Both mobile entry routes now run from fresh mounts. Desktop phases retain the same navigation, frames and disposal sequence. Seven independent collection tests clone one demo load. Controller and knowledge test maxima fell from 297 and 315 to 59 and 71 lines.
- **69E**. Shared isolated build setup in `tests/fixtures/render-site.mjs`. The helper removes a failed seed, and callers close successful fixtures. Kept separate rebuild policies for comments and fragments. Separated feed, pagination, metadata, preview and cover assertions. Longest functions in feed and cover tests fell from 213 and 155 to 56 and 50 lines. Isolated avatar pixel comparison without changing alpha or color tolerance.
- **69F**. With unchanged rules, JS/MJS files 574 → 576, total findings 177 → 160, non-reference findings 124 → 107. Files exceeding size or complexity limits 83 → 74, files with functions over 150 lines 14 → 10. Of the 107, 84 concern length, 15 parameters, six depth, one callback and one ternary. All three non-reference complexity findings cleared. The 53 frozen findings remain visible.
- 25 focused unit/report tests and seven static build tests passed. Compared all 410 assertion sites in nine edited tests, accounting for formatting and frame references. Forced a seed failure and confirmed cleanup. ESLint and Astro checks passed with two existing test hints. No site runtime, configuration or distributed starter change. Used isolated builds without online, browser or release operations.

### Rule decision and follow-up

Keep warnings advisory at the existing thresholds. Avoid blanket test exclusions and suppressions. Prioritize length combined with branching, repeated setup or unrelated state owners. Keep the geometry batches, localized labels and positional drawing calls together. The 634-line template check includes a browser workflow that needs separate authorization to exercise. Revisit that workflow and the remaining long test harnesses when their contracts change. Future reports should keep the full total and break out frozen references.

## 70A · 2026-12-16

Static scan of 801 JS/MJS, TS and Astro files found 1,190 resolved relative edges and no cycles in that subset. Check duplicated logic for drift and prioritize the legacy diagnostic, document tools and blocked IndexedDB opens. Retain independent copies in migration templates and frozen tests. Keep page-specific lifecycle decisions with their owners.

## 70B–70F · 2026-12-16

- **70B**. The main checkout reproduced all eight legacy diagnostics in 69B. The checker now selects the package integration for projects extending the theme tsconfig and verifies registration in the loaded Astro config. Copied layouts retain the alias, path and export checks. Tested current, missing registration, incomplete and complete legacy cases.
- **70C**. Three failures reproduced in temporary projects. Git discovery returned a directory instead of its new files, suggestions scanned DL Data Markdown skipped by validation, and malformed array fields stopped routing. Both document tools now share discovery, sidecar parsing and array checks. Suggestions and release preparation share NUL-delimited Git path handling. Compared the same explicit input before and after. A mocked preparation run retained both paths of a rename containing Unicode, an arrow and a newline without making a commit.
- **70D**. The maintainer site URL entry re-exports the implementation used by package builds and diagnostics. Mode selection, environment precedence and the import path stay stable.
- **70E**. Four cases failed against the original personal store. Late success after blocking now closes the abandoned handle, an old error or version change cannot clear the retry, and synchronous open failures leave no cached rejection. The store owns the revision, the connection helper owns request identity, and the workspace still serializes writes. No schema change. Local DL Data list and record pages both returned personal counts and showed public content.
- **70F**. The follow-up scan covered 805 files and 1,196 resolved relative edges with no detected cycle. It does not prove the absence of cycles through aliases, generated routes or computed imports. The scan compared whitespace-normalized bodies of named function declarations outside tests. Keep migration copies, localized compatibility adapters and independent rendering references. Shared lifecycle and random helpers already have many direct consumers. Introduce no additional global owner.
- JS/MJS files 576 → 580, findings 160 → 159, non-reference findings 107 → 106, size or complexity flags 74 → 73. All 13 edited code and test files passed review without findings. The 61 selected tests, current integration and static starter checks passed. The production build generated 2,097 pages and indexed 1,421 documents. Astro checked 796 files with two existing test hints and no errors or warnings. Keep future reviews focused on reproducible contract drift and state races.

## 71A · 2026-12-16

Separate the two Astro hints from 159 optional review findings, including 53 frozen findings. Test failure paths first. Preserve independent visual references, public signatures, exception ordering and validation limits. Verify each changed group and inventory every residual finding.

## 71B–71F · 2026-12-16

- **71B**. Four regression cases failed on the previous workspace. A failed initial read could yield an empty backup, leaving the page could trigger a late download, a local listing could miss a queued edit and indentation could push valid data over the import limit. Listings and exports now wait for queued writes and verify availability and lifetime. Only oversized formatted JSON falls back to compact encoding. Database schema, envelope and import limits stay unchanged.
- **71C**. Two more regressions covered missing idle cancellation and a second scroll restoration on page swap. Cleanup now runs even on browsers with only the idle request API. The comments dialog releases its scroll lock once. Split event binding, animation ownership, dialog presentation and source window commands.
- **71D**. Separated surface sizing, geometry writers, glow allocation, shader sources and spotlight sampling. Keep the existing positional arguments of importable scripts and callbacks. Compared six seeded scenes, eight WebGL call traces including failures, and ten mock provider outputs. All matched the original.
- **71E**. Extracted fixture setup from test sequences, kept all three rendering references byte-identical and fixed two test hints. The release mock verifies the Git command. The fragment selection check verifies input type and selection support.
- **71F**. Reviewed JS/MJS files 580 → 587. Findings 159 → 79. Files exceeding size or complexity guidance 73 → 17. Outside frozen references 106 → 26, including long functions 66 → 3, long files 17 → 12, parameters 15 → 11 and depth, callback nesting or nested ternaries 8 → 0. No thresholds or exclusions changed.

### Retained findings

- The independent numeric reveal, Matrix rain and White Rabbit references account for 22, 16 and 15 findings. All 34 automatic brace fixes target these files.
- The three remaining long functions own comment request ordering, player source lifetime and a CSS rain browser scenario. Keep each sequence together until a separately testable responsibility emerges.
- Eleven signatures retain drawing hot paths or existing argument order for animation, camera, geometry, renderer, sharing and social metadata.
- Twelve long files comprise one locale dictionary, five maintenance workflows and six test collections. Revisit when a fixture or workflow stage can run independently.

Standard ESLint, 210 selected tests, documentation checks and formatting passed. Production built 2,097 pages and indexed 1,421 documents. Astro checked 803 files with zero errors, warnings or hints. Focused local checks covered Home, About and Oracle, Decoder, articles, Fragments and DL Data. Used a temporary in-page image for preview. No automated browser suite, remote acceptance, real commit, upload or release.

## 72 · 2026-12-16

Step 72 supersedes the reference policy in Step 71. Before changing production code, record seeded drawing results from the current Matrix rain, White Rabbit and numeric reveal implementations. The 25 rendering tests passed before and after removing the three historical implementations. Keep [command digests and behavior checks](REUSABLE_EFFECTS.md) for future comparisons.

- JS/MJS files reviewed 587 → 598. Warnings 79 → 0. Files flagged 17 → 0. Removing old copies retired 53 findings. The other 26 covered 11 argument lists, three functions and 12 files. No rule, threshold or exclusion changed.
- Grouped rendering and social image inputs while preserving positional calls. Separated discussion requests, music playback, terminal labels, maintenance options, generated file checks, browser steps and test fixtures.
- ESLint and 272 selected tests passed. Six scene variants, nine locales plus fallback and 24 installed settings cases matched the previous workspace. Production built 2,097 pages and indexed 1,421 documents. Astro checked 814 files with zero diagnostics.
- Checked Home, About, Fragments, an article and DL Data locally. No browser suite, pixel or performance measurements, live checks, commit or release.

## 73 · 2026-12-16

Compared the working tree with an isolated build of 7f4b0b0f using the same nine additional article files. Both builds produced 2,115 pages and 1,430 search records. All 27 external CSS files matched by content. The 2,116 HTML file paths and markup matched after stripping script blocks and normalizing asset hashes and Astro scope IDs.

- Reproduced three issues on the earlier implementation and before patching the workspace. Keep the Home preview open during internal keyboard focus transfers, prevent a second rain loop when a frame subscriber pauses and resumes, and ignore late AI network resize callbacks after disposal.
- Browser preparation now uses the existing TypeScript configuration loader. Adjusted stale tests for the configured archive page size, visible navigation, mobile launcher, terminal transcript, disabled window controls and About searchlights.
- ESLint and maintainability review covered 598 files with no findings. Astro checked 814 files with zero diagnostics. 331 selected technical tests and 33 authorized local Chrome scenarios passed.
- Compared Home, Blog, article and About at 1440 × 900 and 390 × 844. Seeded captures matched in document height and canvas sizes without horizontal overflow. Touch emulation covered navigation, view changes, contents and the About dialog. Separate live-clock samples of about 2.2 seconds per case yielded P95 animation callback intervals of 16.7–16.8 ms in both builds. These short samples cannot establish sustained physical-device performance.
- No online acceptance or release.

<a id="closeout"></a>

### Closeout decision · 2026-12-16

Keep the current module boundaries and bug fixes. The short Step 73 samples showed no clear frame interval regression. The available evidence does not justify another repository-wide rewrite for size alone. Revisit state passing when changing the relevant module, following the [contribution guidance](../CONTRIBUTING.md#local-reasoning-and-size).

Using the same two build inputs as Step 73, sum the individually gzipped external scripts requested by desktop Chrome. Values are bytes. Script request counts stayed the same on each page.

| Page    | Before | Current | Increase | Main page-specific increases                |
| ------- | -----: | ------: | -------: | ------------------------------------------- |
| Home    | 22,088 |  24,838 |    2,750 | Home effects 1,831, fragment preview 316    |
| Blog    | 11,005 |  11,625 |      620 | Only 20 beyond the shared increase          |
| Article | 25,660 |  27,068 |    1,408 | Article script 536, link actions 264        |
| About   | 22,178 |  24,774 |    2,596 | Terminal controller 1,089, About script 905 |

Each increase already includes 600 bytes shared by all four pages, comprising 437 for music, 101 for search and 62 for other shared scripts. The 14,476-byte increase across all emitted JS chunks includes code loaded on demand. Actual page transfers also depend on caching and server compression.

In `packages/theme/src/scripts/terminal/controller.js`, input and view modules now share state through an object. Property accesses such as `state.input` and argument passing survive minification. Isolated module comparisons showed little impact from brace and function declaration style in the samples. Chunk totals locate the increases but cannot assign an exact byte cost to individual bug fixes.

This follow-up records maintenance guidance and findings only. User configuration, installation, upgrades, public APIs and release status are unchanged, so the user guides and release history remain current for this decision.
