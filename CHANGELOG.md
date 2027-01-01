# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

## [0.57.0] - 2027-01-02

[Release notes](docs/releases/0.57.0.md)

### Breaking changes

- Simplified Chinese is no longer supported by default in the theme or Starter. Traditional Chinese (`zh-hant`) remains available. To keep Simplified Chinese, [supply your own translations and register `zh`](UPGRADING.md#simplified-chinese).
- The theme publishes only the languages listed in `i18n.locales`. Include your default language and every other language you want to publish.

## [0.56.0] - 2026-12-31

[Release notes](docs/releases/0.56.0.md)

- Preview the Frontier menu on mouse hover and click to keep it open on desktop.

## [0.55.1] - 2026-12-30

[Release notes](docs/releases/0.55.1.md)

- Keep the mobile music drawer offscreen from first paint and prevent its tab from shifting the footer on short pages.

## [0.55.0] - 2026-12-30

[Release notes](docs/releases/0.55.0.md)

- Add a pulsing planetary halo, twinkling stars, drifting rocks and occasional meteors to Fragments.
- Preload the Fragments background and reserve space for the mobile header and sharing controls to reduce layout shifts.

## [0.54.1] - 2026-12-28

[Release notes](docs/releases/0.54.1.md)

- Use the local calendar date for new posts and point the development footer to `src/settings/social.ts`.
- Explain homepage introductions, language selection and sample post cleanup in all nine README editions.

## [0.54.0] - 2026-12-26

[Release notes](docs/releases/0.54.0.md)

- Preview blog posts on hover or keyboard focus and open an entire archive row with one click.
- Read the author and dates on the cover and find the context line just above the article body.

## [0.53.0] - 2026-12-26

[Release notes](docs/releases/0.53.0.md)

- Open Help at the current page’s station from the header, the blog archive or the About toolbar.
- Set a default stop duration or customize individual stations. Reading the guide holds the departure countdown even at higher travel speeds.

## [0.52.0] - 2026-12-26

[Release notes](docs/releases/0.52.0.md)

- Explore the site on Night Express, a localized Help page with configurable stops, icons and instructions.
- Control music from the train console and keep playback active when the controls close.
- See the [upgrade guide](UPGRADING.md) for custom Help routes and About keyboard labels.

## [0.51.0] - 2026-12-24

[Release notes](docs/releases/0.51.0.md)

- Open the music player from the left edge on phones and remember the last Mini or full view.
- Keep archive selections on return, open desktop previews in a new tab and go straight to articles on narrow screens.
- Give articles more room, load Red Queen on demand and keep About tools clear of the contents.

## [0.50.1] - 2026-12-24

[Release notes](docs/releases/0.50.1.md)

- Use the harbor artwork for the default share image and add previews to the npm README.
- Align the declared Node.js minimum with the Starter's Astro dependency. [Check local and hosted builds](UPGRADING.md#0501--nodejs-and-sharing) before upgrading.

## [0.50.0] - 2026-12-24

[Release notes](docs/releases/0.50.0.md)

- Browse Blog and Tags as connected harbor scenes. Preview articles in the list, filter by tag across pages and switch the desk lamp on or off.
- Render the first preview in the page HTML, release background effects on page exit and skip animation assets on compact screens.
- Retire the card view. Sites with custom archive imports should review the [upgrade guide](UPGRADING.md#0500--harbor-archives).
- Update the Starter's SVGO dependency chain and the maintainer HTML parser. Existing npm projects should check the [root override](UPGRADING.md#0500--harbor-archives).

## [0.49.3] - 2026-12-20

[Release notes](docs/releases/0.49.3.md)

- Refresh unchanged official default covers during upgrades, including six artwork fixes from 0.42.0. Preserve edited, added and deleted images. See [cover upgrades](UPGRADING.md#default-cover-updates).

## [0.49.2] - 2026-12-19

- Keep the DL Data directory open when tapping a topic or chapter on mobile. Chapter dates now appear beneath titles on mobile and desktop. See [release notes](docs/releases/0.49.2.md).

## [0.49.1] - 2026-12-19

- Official DL Data topics now update with the theme. [Switch existing imports](UPGRADING.md#0491--official-dl-data-topics) to opt in. Local files stay untouched. Click a folder icon to toggle it or its name to switch topics. See [release notes](docs/releases/0.49.1.md).

## [0.49.0] - 2026-12-19

- Share package defaults across the demo and starter. DL Data now uses a compact directory with pixel icons, inline topic subtitles and clearer selection. See [release notes](docs/releases/0.49.0.md).

- Simplify maintainer tests and remove the extra browser fixture build. The public starter check now runs its initial type check and build once.

- Shorten upgrade instructions and skip superseded DL Data steps when upgrading across multiple releases.

- Remove isolated Astro test builds, consolidate npm delivery under `release:tools` and load the DL Data stylesheet directly.

- The demo and starter now share one package configuration and locale runtime. Removed copied adapters, the `config split` command, retired About and search fields, Canvas terminal hosts and old effect imports. See [custom site changes](UPGRADING.md#0490--configuration-and-custom-imports).

- DL Data now builds only registered JSON topics. Removed directory loaders, separate menu input and retired demo records. See [upgrade notes](UPGRADING.md#0490--dl-data).

## [0.48.3] - 2026-12-17

- Fix false RSS and WebMCP findings on default-language redirects and About-only sites with search disabled. Check localized feeds, catalogs and document links more closely. See [release notes](docs/releases/0.48.3.md).

## [0.48.2] - 2026-12-16

- Make DL Data personal exports wait for pending edits, prevent empty backups after a failed read and keep large valid exports importable.
- Keep the Home passage open when keyboard focus moves inside it. Prevent duplicate rain animation loops and late canvas updates after disposal.
- Fix Red Queen replay stopping when an earlier video fails to resume after returning to the article.
- Extend UTF-8 response headers to HTML, RSS, sitemaps and robots.txt on compatible hosts. [Rebuild and redeploy](UPGRADING.md#0482--hosting-and-ai-diagnostics) to apply them.
- Add [`doctor ai`](docs/CONFIGURATION.md#text-headers-and-ai-diagnostics) for local checks of discovery links, multilingual exports and encoding. Deployed-site checks require `--live`.

## [0.48.1] - 2026-12-16

- Fix garbled multilingual text and punctuation in Markdown, Agent Skills and `llms` indexes on hosts that apply `_headers`. [Rebuild and redeploy](UPGRADING.md#0481--utf-8-for-text-exports) to apply the new response headers.
- Require `semver` 7.8.6 or later in the 7.x series for upgrade checks to address [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).

## [0.48.0] - 2026-12-16

- Share language-specific Pagefind search across the header, DL Data terminal and WebMCP. Configure indexed sources through `theme.search.sources`. See the [upgrade notes](UPGRADING.md) for agent tool and URL changes.
- Move DL Data to `/<locale>/dldata/` and keep navigation state in the URL hash. New starters include four editable collections, including the evolution of artificial intelligence.
- Add a draggable mobile About menu with separate help and keyboard actions, and floating controls for article navigation, copying and sharing.
- Keep the blog view switch open for repeated changes, streamline mobile reading and reduce repeated rendering work across the theme.

## [0.47.0] - 2026-12-14

- Extend standalone upgrades and Doctor to pnpm, Yarn Classic, Yarn 4 with node_modules, and Bun with a text lockfile under Node.js. Keep existing npm commands and project schema 1.
- Add interrupted-upgrade detection, previewed dependency recovery and manager-specific CLI guidance.
- Resolve Sharp for custom sharing images from the theme package in isolated pnpm builds.

## [0.46.2] - 2026-12-14

- Restore the About sidebar link to DL Data in the current language. Disabling `theme.dlData.enabled` hides it along with the header link. No configuration changes are required.

## [0.46.1] - 2026-12-14

- Reduce the homepage Fragments idle avatar download by over half at both pixel densities. The original 65-frame timing, hover reaction and reduced-motion still are preserved.
- Keep the close button above the preview scrollbar on desktop and mobile.
- Describe all WebMCP tool parameters, including the difference between list pagination and Markdown offsets. No settings changes are required.

## [0.46.0] - 2026-12-14

- Show selected [upgrade notes](UPGRADING.md) only for versions newer than the installed theme through the target. Preflight and successful upgrades use the same range, independent of site settings.
- Print complete commands pinned to the resolved target. Optional steps remain manual.
- Store notes in the version-keyed `releases` object of `migrations.json` (schema 2). The starter project schema remains 1.

## [0.45.0] - 2026-12-13

- Add independent WebMCP browser tools and ARD discovery for Blog, Fragments and DL Data. New starters enable both. Existing sites can opt in using the [upgrade guide](UPGRADING.md).
- Explain the switches during upgrade checks and successful upgrades. Streamline nine localized starter guides and README files.
- Use `/dldata` for public terminal files. Omit topic `kind` except for fictional universes. Website URLs stay unchanged.
- Reduce homepage avatar downloads and simplify Matrix music effect loading.

## [0.44.4] - 2026-12-13

- Open Data Directory on the plain DL Data landing page at widths up to 720px. Keep Files for record, topic and search links.

## [0.44.3] - 2026-12-13

- Generate a separate 1200×630 JPEG for local Post, Fragment and site sharing images. Preserve the full foreground and fill spare space with a blurred background. The encoder targets 500 KB.
- Reuse identical artwork across pages and locales. Local sharing URLs now use content hashes in `_social/custom/`. External HTTPS URLs and original files stay unchanged. See [upgrade guidance](UPGRADING.md).

## [0.44.2] - 2026-12-13

- Publish known image dimensions, MIME type and HTTPS image URLs consistently for posts, Fragments and site defaults. Warn about compatibility without rewriting artwork.
- Surface image guidance in upgrade checks, successful upgrades and the new starter's AI instructions. Correct the image tutorial in nine languages.

## [0.44.1] - 2026-12-13

- Show relevant optional configuration and DL Data previews during upgrade checks and after successful upgrades. Ship a machine-readable command catalog and update starter AI guidance. See the [upgrade guide](UPGRADING.md).

## [0.44.0] - 2026-12-13

- New starters include three editable DL Data topics with 34 records. Each JSON file holds its own translations, views and relationships. Existing sites can keep their content directories.
- Add the optional `data init` command for existing projects. It previews changes, preserves existing files and backs up the edited configuration. Ordinary upgrades preserve DL Data files.
- Give the mobile DL Data menu an opaque background so terminal output stays behind the menu.

## [0.43.0] - 2026-12-13

- Update `node-html-parser` and add a root `css-what` 8.1.0 override in main and the generated starter. Existing projects need the [root override](UPGRADING.md).
- Generate localized Fragment detail share cards with a dedicated valley background and optional per-entry `ogImage`. Untitled notes use a bounded excerpt.
- Add the experimental DL Data page, topic views, local reading workspace and CRT layout. The default-on route reserves `data` for the theme. PDF previews add `pdfjs-dist`.
- Organize new starter settings by purpose and provide an optional `config split` migration for supported inline configurations. See the [upgrade notes](UPGRADING.md) and [release record](docs/releases/0.43.0.md).

## [0.42.0] - 2026-12-08

- Move sweeping Cyber lights out of Blog/Tags into About’s default-off Searchlights action. Activation creates the effect; closing cancels animations and removes its live root and visibility listener. Reusable gradient/image beams and original sweep motion remain available.
- Use equal 2:1 archive covers with complete-image stretching, original normal colors and restrained hover/edge reflections. Restore compact continuous List rows, adopt cyan/yellow archive accents, repair pagination cut-corner frames and put Tags in shared navigation.
- Load six homepage Fragment previews per page with at most three visible at once; scroll within the batch while retaining page/jump/archive controls. Refresh Matrix counter colors. The demo explicitly uses the existing 12-post blog/tag page-size setting; package default remains 10.
- Repair six bundled default cover artworks and synchronize project/package inputs, responsive derivatives and provenance. Existing source filenames stay stable, but the displayed artwork changes.
- Synchronize architecture and nine-language Fragment documentation with starter templates. No dependency, public configuration field or project-schema migration is introduced. See the [release record](docs/releases/0.42.0.md) for compatibility and validation scope.

## [0.41.5] - 2026-12-08

- Tighten Cyber spotlight backing rectangles at build time while retaining finite reach, pivots and sweep timing. Prepare Tags beam colors instead of filtering the complete light host; retain group opacity and separate scene ownership. Raster edges can differ from the old rendering.
- Remove low-value full-screen glitch, faint haze and ambient flicker layers. Merge the main fog tint into the static base, retaining background depth without its independent node or drifting/breathing clock.
- Keep Blog/Tag selected-card glow stationary, choose the Blog Tags shortcut accent once per mount, and remove clipped image-level outer shadows. Retain rain, sweeping beams, cover crossfade/scan, cut corners, keyboard feedback and cached-page/disposal boundaries.
- No configuration, dependency or project-schema migration is required. Custom CSS targeting removed decorative layers must be adjusted. Local Firefox measurements show environment-specific GPU-time reductions, not universal device-utilization or input-latency gains. See the [release record](docs/releases/0.41.5.md).

## [0.41.4] - 2026-12-08

- Replace the article network Canvas color filter with a module-owned, once-prepared drawing palette; retain geometry, alpha, signals, drawing cadence and lifecycle. Overlapping colors closely approximate the former filter without claiming pixel identity.
- Keep About's 3px title divider statically illuminated and remove its moving layer, keyframes and visibility observation. Keep Decoder Lab reading-card corners statically glowing with stronger hover/focus feedback; remove the pulse-only adapter. The independent Decoder network remains unchanged.
- Include the previously source-prepared 0.41.3 changes: static music LEDs, removal of About micro-flicker and article prose backdrop blur, and build-prepared Blog/Tag card colors. npm 0.41.3 was not published; this release delivers the cumulative changes after 0.41.2.
- No configuration, dependency or project-schema migration is required. Local Firefox first-screen GPU-time comparisons are environment-specific; they do not guarantee a hardware-utilization or scrolling improvement on every device.

## [0.41.3] - 2026-12-08

- Keep music LEDs statically lit and remove their breathing keyframes/visibility observations. Remove About's full-screen micro-flicker layer while retaining terminal interaction, static scanlines, vignette and glow.
- Remove article prose backdrop blur/saturation while retaining its layered dark surface, border and shadows. Home blur, article network rendering and network color filters remain unchanged.
- Prepare normal/hover Blog and Tag card colors at build time in a disposable hashed cache; replace runtime image color filters with a 0.3s opacity crossfade. Keep article/Fragment sources independent and List recipes inert. Hover companions are lazy/low-priority; paired images add resource costs. SVG, animated and transparent covers retain the original single-image CSS path.
- No configuration, dependency or project-schema migration is required. Encoded colors/crossfade frames are not claimed pixel-identical; post-change GPU savings and browser appearance remain unverified.

## [0.41.2] - 2026-12-07

- Cache exact Matrix head-glyph phases at quarter-step DPR values from 1 to 2 through demand-driven eight-glyph bitmap batches. Keep bounded per-layer atlases, native fallbacks, font/resize/pause cleanup and unchanged rain motion, tails, glow and mirror behavior.
- Fit homepage Fragment thumbnails inside intact bounded frames without increasing window or entry heights; refine hover/focus with a soft full-record Matrix wash and brief CSS signals, retaining static reduced-motion feedback.
- Reuse the article intro's current reduced sample until its dimensions or prepared base changes; retain per-frame tint/composition, timing and complete cover framing without a frame-rate cap.
- Attach terminal wheel interception only while the interactive transcript is focused, scrollable and visible outside native reader mode. Skip unchanged DOM writes and reuse normal transcript measurements within each draw, retaining live input-wrap/layout updates and separate controller/renderer ownership.
- Synchronize current architecture/visual/cover references and correct stale Canvas-terminal and cover-scaling descriptions. No configuration, dependency or project-schema migration is required.

## [0.41.1] - 2026-12-07

- Stretch the full article cover into its compact monitor in both CSS and Canvas, intentionally allowing distortion; retain pixel reconstruction without edge derivatives and exclude paused time from intro playback.
- Deliver Red Queen as one 4.2s variable-frame-rate MP4 with a direct cut, remove the oval/one-second warmup and page-load gate, and retain native loading/pause/replay cleanup. Original sources remain available.
- Share a per-play numeric glyph atlas between Decoder Lab and About, lazily create expanded history details and pause offscreen reading-card pulses without changing the Decoder network or visible animation parameters.
- Refine the isolated Fragments share-menu material/hover, restore its pseudo-element base, and thin/accelerate Blog cover scan feedback with cold-white/cyan-green coloring. No configuration migration or runtime dependency is added.

## [0.41.0] - 2026-12-07

- Give only the Fragments share menu a Dark Templar/Dark Archon-inspired thin shadow-armor silhouette, restrained crimson background shading, green-white blade feedback and local platform icons. Keep article menu styling, sharing configuration and generic menu interactions unchanged.

- Keep article/Fragment share controls visible, use native sharing when supported and otherwise offer a shared lightweight X/Telegram/email menu configurable through `theme.sharing.platforms` (selection and ordering, same three defaults). Retain the separate copy-link action, nine-language labels and scoped lifecycle cleanup without third-party SDKs.

- Replace Red Queen's per-frame image decoder with native video/CSS monitor playback, and About terminal Canvas rendering with native DOM wrapping, scrolling and CSS cursor while retaining command/filesystem/session ownership. Deliver music through one processed entry, share resource cleanup without merging page states, move cover edge work into the existing build/export pipeline, and move card styling out of the Cyber shell. Use pre-encoded videos and lossless WebP idle avatar; originals remain available. Browser appearance/performance acceptance remains separate from non-browser checks.

- Replace About Contact's crossing scan/waveform with an accessible terminal command entry and shared block cursor. Preserve CRT alpha/timing via fixed-color opacity animation and title sweep geometry/timing via transform; pause About decorations through stable containers without changing Decoder network rendering.

- Coalesce terminal resize notifications, retain unchanged backing/layout/cursor caches and separate cursor invalidation from release. Give Home sole ownership of border lifecycle, pause shared cursor/music LED clocks when invisible, add tag-shortcut cleanup/offscreen pause, and deduplicate navigation CSS measurements without changing visual parameters or Decoder network rendering.

- Restore only the terminal cursor region on blink; initialize fixed numeric-reveal drawing state once. Pause offscreen/hidden article decorations and the unchanged home border scan, stop faded thinking pulses, and pause/resume About progress-modal delays with its visibility. Keep Decoder network rendering unchanged.

- Separate music deck presentation from audio control, skip unchanged and hidden-detail writes, coalesce Matrix reflection geometry reads and About reading updates per frame, and move the About pointer glow with transforms. Preserve effect styling and reading milestones.

- Defer WhiteRabbit Canvas/context creation until an eligible trigger, reuse current-path samples and particles across replay/resize, avoid unchanged backing resets and redundant per-frame state. Preserve four modes, one-second/30fps playback and SVG fallback; dispose releases retained resources.

- Skip Matrix glyph paints only when measured ink and glow are entirely outside the canvas, preserving simulation, visible density/speed, head glow and shared mirror frames. Select/restore the measurement font explicitly, share atlas/clipping padding and cover font invalidation/teardown with a combined test. Add no raster cache or animation loop; measured local gains are modest, not a 100× speedup.

- Draw the entire responsive cover into the article intro Canvas with centered destination scaling, avoiding density-corrected dimensions as source-pixel crop coordinates. Retain intro timing and buffer lifecycle.
- Keep Fragment copy/share controls borderless by limiting authored-content button styles to the body. Use the bundled site icon for tag archives' All posts link.
- Unify Blog and Tag list rows with opposing cyan/magenta corners and shared touch/keyboard feedback; keep Cards presentation unchanged.
- Position mobile article reading-stage notices below the header and preserve readable table columns inside build-time horizontal scroll containers, without adding client-side loading or table controllers.
- Remove the obsolete homepage article-click 3D passage and `theme.effects.enableHomePassage`; keep ordinary navigation, interaction-loaded inline previews and About Oracle. Remove the old field from personal configuration.
- Cache Matrix rain head glyphs and reuse matching atlases across resize; avoid redundant mirror backing-size/state writes. Gate avatar reaction loading by hover, fine-pointer and motion capability.
- Render article cover Canvas animation once, then release its buffers and retain the responsive image with CSS monitor texture/light. Modularize pointer glow, reuse network geometry, coalesce reading progress and avoid unchanged back-to-top writes; remove the text-overlapping edge blur.
- Gate Red Queen mounting by its visible article breakpoint, update its backing size on expansion and release playback resources when hidden.
- Separate tag-result composition/styles from the Blog archive. Use transform-driven cover scans, fixed-shadow opacity feedback, view-aware cover discovery with no-JavaScript fallback, and coordinated Cyber scene pause/resume/cleanup.
- Give Fragments an independent StarCraft shell, space/temple styles, pagination and music scene. Remove hidden Cyber DOM and inherited archive-card rules; preserve routes, translations, content, comments and neutral pagination behavior. Custom Fragment CSS targeting `body.cyber-page` should target `body.starcraft-page` instead.
- This section records pending source changes. No new npm version or generated starter delivery is claimed.

## [0.40.0] - 2026-12-06

- Generate individual Fragment pages from existing sources, with self-canonical metadata, real translation alternates and stable detail URLs for dates/copy/share. Retain old root-feed hash links and comment identities; keep optional titles inside the card and detail dates non-clickable.
- Add brighter cyan-silver date links with tapered psi-blade chevrons and layered hover/focus glow, retaining the Fragments scene and plain detail timestamps.
- Add three-entry homepage preview paging through static JSON, cached on demand, with page jumps, failure recovery and stale-response protection. Keep preview JSON out of sitemap and machine exports unduplicated.
- Refine the one-row Matrix terminal footer: borderless arrows, bracketed editable page readout, return-arrow jump button for mobile, short All → link, and an idle block cursor respecting reduced motion. Preserve typed page values when focusing jump.
- Set the public demo homepage to eight articles; theme/starter defaults remain three. Synchronize nine-language Fragment guidance, package README and upgrade references. No new dependency, setting or schema migration. See the [0.40.0 release record](docs/releases/0.40.0.md).

## [0.39.0] - 2026-12-05

- Add a compact mobile Menu/Search header with direct page links and a language selector at the bottom; retain desktop navigation and feature switches.
- Make the Contact navigation icon configurable through `theme.contactIcon`, with a bundled A default, custom image URLs and `false` to hide it.
- Reduce the collapsed mobile music player to one row with track title and aligned previous/play-pause/next/expand SVG controls; keep desktop and expanded layouts.
- Ship matching favicon SVG, multi-size ICO and Apple Touch PNG defaults, preferring existing site files and supporting bundled fallbacks/base paths. Native share-sheet previews remain browser-controlled.
- Synchronize nine-language demo/starter configuration guides and upgrade references. No dependency requirement or schema migration. See the [0.39.0 release record](docs/releases/0.39.0.md).

## [0.38.0] - 2026-12-05

- Refresh compatible main lockfile dependencies to clear the blocking release audit, including ESLint/RSS transitive packages and maintainer-only Wrangler/Miniflare; keep dependency ranges and overrides unchanged.
- Add consistent article and Fragment chain-link copying and browser-native sharing, with copy checkmarks, full-width failure fallback and stable Fragment links. Keep desktop titles centered and place mobile actions below titles.
- Fix article, Blog and Tags navigation offsets for wrapped/mobile headers. Align Tags and Cards/List in one measured control row, preserve cached article reading state, and retain independent Fragment chrome behavior.
- Deliver the package CLI executable-bit fix and UTF-8 machine-readable exports without a BOM. Refresh package/upgrade references and nine-language demo/starter guide pairs. No new configuration, dependency requirement or schema migration. See the [0.38.0 release record](docs/releases/0.38.0.md).

## [0.37.3] - 2026-11-17

- Highlight the Frontier arrow, bottom marker and current menu item on Decoder Lab and Fragments, including paginated Fragments. Use Decoder mint and Protoss crystal blue without adding animation or changing other navigation items.
- Extend the shared neon palette from nine to eleven colors, retaining variants 1–9 and adding reusable mint/crystal-blue tokens and named classes. Existing pagination variant settings/default 9 remain unchanged. Synchronize nine-language configuration references and starter templates. See the [0.37.3 release record](docs/releases/0.37.3.md).

## [0.37.2] - 2026-11-16

- Include Open Graph and large-image Twitter Card metadata in both static default-language Home redirect modes. Reuse the configured site image or bundled fallback, site title and localized description while retaining meta-refresh, canonical destination and `noindex, follow`. Sharing platforms still control fetching, caching and final preview selection. See the [0.37.2 release record](docs/releases/0.37.2.md).
- Deliver the corrected consumer-agent Fragment guidance through starter synchronization: default creation uses all enabled languages, with shared IDs/timestamps and no automatic translation.

## [0.37.1] - 2026-11-15

- Remove the prohibited accessible-name attribute from the Decoder output's plain `pre` element. The enclosing named result region, keyboard focus, decoding and appearance remain unchanged in both the standalone page and About dialog.
- Initialize Fragments navigation/title measurements before stable-link positioning on initial load, Astro page-load and persisted pageshow. Add no delay, wait or extra scrolling; preserve native anchors and cross-page fragment lookup. See the [0.37.1 release record](docs/releases/0.37.1.md).

## [0.37.0] - 2026-11-15

- Require patched Astro `^7.4.7` and refresh the main/starter target to `^7.4.12`, addressing the dynamic tag-name injection and Node image-endpoint advisories. Existing Astro 7 projects should update Astro before the normal theme upgrade.
- Give Fragments an original-StarCraft: Brood War-inspired space/deck background, transparent temple-framed notes, a sticky transparent heading and route-local Terran/Protoss/Zerg-inspired controls. Keep stable links, localization and the existing pagination model.
- Restyle the Fragments music player with dark alloy surfaces, compact spacing, flat queue rows and momentary button-press feedback. Playback behavior and other pages retain their existing contracts.
- Coordinate the Fragments comment dialog with a restrained Dark Templar/Dark Archon-inspired frame and Maelstrom-like binding-current loading decoration. Fragments uses the official `noborder_gray` Giscus theme locally; articles keep the configured theme. Preserve reduced-motion behavior and provider readiness/retry handling.
- Remove floating dust from Blog and Tags while retaining their rain, fog and light beams; support independently mounted rain/dust roots.
- Simplify the nine-language README introduction and AI-assistant guidance, add Fragments screenshot/promo assets, expand demo notes for long-pagination review, and add a nine-language StarCraft tribute article with the supplied carrier cover. See the [0.37.0 release record](docs/releases/0.37.0.md) for compatibility and the selected delivery plan.

## [0.36.2] - 2026-11-14

- Prepare persistent responsive images during normal builds and doctor in local/CI environments, reusing valid assets and repairing missing/stale/corrupted derivatives. Preserve explicit read-only checks, path/source/output safeguards and original media.
- Use the default create-astro installation flow in README/tutorials, avoid duplicate dependency installation, and correct localized tutorial/reference examples while retaining intentional Chinese configuration/default references. Synchronize distribution templates. See the [0.36.2 delivery record](docs/releases/0.36.2.md) for compatibility, validation and publication status.

## Maintenance - 2026-11-14 (no npm release)

- Collect release scope, version/docs readiness, virtual starter links, documentation suggestions and structured handoff files in `release:flow prepare`; never infer authorization, stage source or cache check results.
- Validate virtual starter links/guidance before expensive source checks. Generate and validate starter in an isolated temporary Git worktree with independent dependencies, preserving main and its dev servers. Keep audit, doctor/build, manifest-only staging and normal hooks; retain failures and refuse forced cleanup.
- Batch fixed-commit Git tree/blob reads for preflight and generation, preserving binary/empty files and distinguishing missing paths from Git errors. Update maintainer workflows and regression coverage. Package version remains 0.36.1.

## [0.36.1] - 2026-11-14

- Normalize article authors once for both bylines and generated social-image keys, including blank and padded frontmatter values.
- Honor the Fragments feature switch throughout image discovery, dev refresh, build validation and local CLI preparation. Disabled content and its unused derivatives no longer block the site; originals remain untouched.
- Close Red Queen verification/playback decoders and late frames on completion, cancellation and failure. Bound playback decode retries and image fallback retries without changing successful playback timing, artwork or effects.
- Reject invalid `theme.blogPageSize` values at configuration resolution; retain the default 10 and accept positive safe integers.
- Allow homepage corridor previews to retry failed module loads, retain successful modules and ignore obsolete activation failures.

- React to live system reduced-motion changes through an article-only motion scope; preserve reading controls, existing static fallbacks and normal startup timing.
- Build article routes from one locale/translation index: sort each locale once, select the same latest three related posts and pass menu/SEO maps directly, avoiding per-article full scans without cross-build caches.

- Reorganize nine-language READMEs, eight task-based tutorials and modular configuration references; preserve default CLI behavior. Refresh ten design/entry articles per locale and remove three redundant demo articles. Starter includes the localized welcome/tutorial/reference set.

No new configuration fields, dependencies or default workflow are introduced. See the [delivery record](docs/releases/0.36.1.md) for release status and validation scope.

## [0.36.0] - 2026-11-13

- Prepare persistent responsive images for Fragment Markdown/reference/HTML local sources, including public images; preserve originals, animation and vectors. Fill missing dimensions, prioritize the first feed image, lazy-load the remainder and reuse candidates in homepage previews. Load Fragment math CSS only when the current page contains formulas; builds validate committed assets without deployment-time encoding.

- Reuse persistent responsive cover variants on article details and draw the hero Canvas from the selected DOM image, avoiding a separate original-image request. Preserve monitor cropping/effects and eager/high priority. Include article KaTeX CSS only when math is enabled and the rendered body contains formula markup, covering Markdown and MDX without guessing from dollar signs in code or currency.

- Show About reading text and window chrome immediately, enable controls after binding, and keep section-title typing from changing layout. Load Oracle passage/font and About decoder controller/styles on interaction, with close/switch/disposal guards and retryable failures. Reuse shared decoder form markup while retaining the standalone decoder's initial styles/background.

- Add persistent Blog List/tag cover derivatives and `prepare-covers [--check]`: local dev/doctor prepares WebP width variants with source/recipe/output hashes, while build/config sync/CI doctor validate and copy committed bytes without host image-cache dependence. Keep original paths, vector/animated passthrough and article-body image processing. Use native srcset/sizes and two eager/high cover candidates, with remaining covers lazy. Preserve layout/effects and stage only starter-owned derived paths; no automatic npm publication or version bump in this preparation.

See the [0.36.0 delivery record](docs/releases/0.36.0.md) for preparation and actual delivery status. These changes are not included in 0.35.0.

## Repository-only maintenance

The following tools are already available in the repository. They do not require a theme npm version.

- Maintainer-only: add plan-first source/announcement orchestration. Connect selected checks and existing npm prerequisites to normal commit hooks, starter preflight, main push and single upload verification under one lock; publish reviewed announcement notes with exact-source tags and complete readback. Retain blocking audits, hooks, recovery and starter checks. Record wall/command/backoff/coordination time separately, mark overlaps and leave missing legacy metrics unknown. No package version, runtime or consumer/starter contract change.

- Maintainer-only: add a stable-release closeout prepare/verify tool to batch fresh registry/Git/starter identities, generate announcement notes and read back the exact published Release. Keep selected technical checks, npm download verification, starter audit/doctor and commit hooks. Prepare prose before source freeze and retain changing delivery refs/timings in announcements/local evidence instead of repeated self-recording closeout commits. No runtime, consumer script, package version or starter contract change.

- Maintainer-only: unify normal/recovery npm verification across tag, exact-version metadata and downloaded integrity/SHA1, automatically checking the publishing HEAD during normal delivery. Log each failure's stage/code/redacted reason/action; retry only named transient errors and stop immediately on identity/authentication/malformed/unknown failures. Keep the existing 12 attempts, 10-second interval and 15-second fetch timeout. That earlier maintainer-only delivery changed no theme package, consumer command or starter file; npm stayed at 0.33.2 at that time.

## [0.35.0] - 2026-11-13

See the [delivery record](docs/releases/0.35.0.md) for actual npm, starter and GitHub Release status.

- Add a homepage Matrix avatar entrance for enabled, nonempty localized Fragments: up to three bounded text/image/code previews, whole-card navigation, one preview-count/archive link and an independent close control. Preload the eye-smile reaction strip and reverse its current pose on hover/focus exit; retain static reduced-motion artwork and earlier asset variants. The panel stays below the header and overlays the entrance without sharing music-player state.
- Keep article OUTPUT word/token/model information while removing displayed reading time, latency and confidence. Preserve legacy content fields, remove article/title/body opacity entrances and panel breathing/scaling, and retain the background network and title light band.
- Increase spacing between full-feed Fragment cards. Add 24 bilingual demo case pairs with local image/code/layout edge cases; keep these samples and source artwork archives outside consumer starter content. Synchronize public guides and document the package/starter boundaries.

## [0.34.0] - 2026-11-12

See the [delivery record](docs/releases/0.34.0.md) and its linked GitHub Release for actual delivery status and measured timings.

- Add build-time About and Fragments Markdown companions to the existing machine-readable pipeline. Merge public Fragment pagination per language, preserving ID/time/body and stable share links; export About's public biography/contact and reachable AI text popup without terminal/tool/configuration dumps or comments. Unify language indexes/full-text bundles, discovery, noindex/disabled/deleted-content cleanup and user-file protection. Preserve article URLs and client effects/performance. Add configured language to site/article JSON-LD and AboutPage metadata. Synchronize nine-language README, npm README and demo/starter Guides 1, 3 and 5.

## [0.33.2] - 2026-11-12

See the [delivery record](docs/releases/0.33.2.md) for publication status and measured validation.

- Reuse the article back-to-top button in Fragments through one shared component, stylesheet and lifecycle-managed controller. Preserve article positioning, localize existing labels, respect reduced motion and avoid article-effect imports or animation loops. Sync nine-language README and demo/starter Guide 5.
- Split maintainer validation into independent tools chosen by the agent. Remove unconditional full pre-push checks and default browser, Cloudflare and demo acceptance; retain staged checks, blocking npm mechanics and starter doctor. Exceptional full checks and optional browser/hosting/demo investigations require explicit user approval. No historical-result cache or consumer doctor/upgrade change.

## [0.33.1] - 2026-11-12

See the [delivery record](docs/releases/0.33.1.md) for actual publication and acceptance status.

- Simplify Fragment sharing links to `/<locale>/fragments/#ID`, using the existing eight-character ID directly for card anchors, date links, copying and cross-page navigation. JSON page indexes and comment identities are unchanged. Synchronize nine-language README and demo/starter guides.
- Separate maintainer npm release operations from agent workflow policy: add a discoverable tool catalog, read-only dependency plans and composable execution with single-invocation deduplication. Keep all default gates, blocking audits, existing release flags and standalone recovery; no cross-invocation result cache.

## [0.33.0] - 2026-11-12

See the [delivery record](docs/releases/0.33.0.md) for actual publication and acceptance status.

- Replace the generic default OG placeholder with approved 1200×630 Anglefeint artwork. Add optional `site.ogImage` for public-root paths or HTTPS URLs; preserve article image precedence and share the default across Fragment hash links. Local overrides are byte-versioned; missing files fail the build.
- Generate eight-character alphanumeric Nano IDs in `new-fragment`, check Markdown frontmatter across languages, retry collisions and quote YAML IDs. Require exactly eight alphanumeric ID characters; reset demo identities across nine languages. Shared language ID/time remains; no legacy-ID compatibility, migration tool or new frontend dependency.
- Synchronize nine-language README and demo/starter Guides 1 and 5, npm README and upgrade/reference documentation.

## Maintenance - 2026-11-12 (no npm release)

Repository maintenance delivery; npm remains 0.32.0. See the [maintenance delivery record](docs/CODE_DOC_AUDIT.md#2026-11-12-maintenance-delivery-no-npm-release) for actual source/starter delivery and acceptance status. Existing users need no migration; package-source formatting will ship with a future package version.

- Standardize repository text checkout, editor saves and Prettier on LF. Normalize existing text line endings and mechanically format sixteen previously noncompliant files; preserve binary assets and existing uncommitted work. No runtime/API or consumer upgrade change.

- Maintainer-only: remove the duplicate build immediately after starter doctor/check; retain its build/runtime assertions and all release gates. Add observational input/environment/artifact fingerprints and separate evidence/command timings, plus per-command public-template acceptance durations. Add `release:verify` for read-only recovery of accepted npm uploads; it never republishes or syncs starter. No validation-result reuse, consumer script changes or npm version bump.

## [0.32.0] - 2026-11-12

See the [delivery record](docs/releases/0.32.0.md) for actual publication and acceptance status.

- Give Fragment cards the existing Blog card cut-corner neon frame and comment buttons a nearly transparent cut-corner outline with cyan hover feedback; replace date-link hover underlines with cyan highlighting and preserve keyboard focus feedback.
- Reuse Blog's Cyber pagination in Fragments: shared numbered links, neon styles, ellipses and optional page jump, controlled by existing `theme.pagination` settings. Fragment page size, stable sharing links, JSON indexes and comment IDs remain unchanged.
- Add stable Fragment sharing at `/<locale>/fragments/#fragment-ID`: clickable dates, compact copy controls and manual-copy fallback. Off-page targets use a lazily fetched, language-specific, content-versioned static ID/page index, with missing-entry/error feedback, stale-response isolation and one-hop navigation protection. No detail pages or comment identity changes. Nine-language README and demo/starter guides synchronized.

## [0.31.0] - 2026-11-11

See the [delivery record](docs/releases/0.31.0.md) for publication and acceptance status.

- Align `new-fragment` with `new-post`: default to all enabled project languages, sharing one ID and timestamp per invocation. Reuse locale parsing/normalization and `--locales` → `ANGLEFEINT_LOCALES` → project-language precedence; explicit lists bypass config loading. Sync nine-language README and demo/starter tutorials.

## [0.30.0] - 2026-11-11

See the [0.30.0 delivery record](docs/releases/0.30.0.md) for publication and acceptance status.

- Expand all nine maintainer demo languages with twelve translated Fragments each, preserving shared IDs/dates, and clarify Astro 7 in README installation guidance.
- Give Fragments a static, lightly separated cool-gray/teal title with an adjacent localized subtitle and compact card typography/spacing; keep Markdown lists single-column within the Cyber shell.
- Add a compact Cyberpunk signal loading state to fragment comments, with static reduced-motion fallback and retained iframe loading outside normal flow.
- Prevent hidden comment iframe resizing from creating loading scrollbars; keep the fragment dialog heading and close button outside the scrolling comment body.
- Extract reusable Matrix rain and signal loading into the existing theme package's `effects/` directory, retaining homepage lifecycle/frame sharing and fragment comment behavior without new dependencies.
- Extract the pure-CSS Cyber spotlight and white rabbit SVG/particle effects into `effects/`, preserving scene timing, homepage placement, four rabbit modes and lifecycle cleanup; support explicit containers and triggers without new dependencies.
- Extract Cyber rain into `effects/cyber-rain/` with independent container/viewport sizing and cleanup, retaining 48 CSS-animated drops, original random parameters, scene colors and mobile thinning without a new animation loop or dependency.
- Extract Cyber dust, article AI background, Decoder's distinct SVG network backdrop and Red Queen monitor (including play/loading controls) into reusable `effects/` components, preserving page adapters, media and startup policy; complete monitor cleanup by restoring its collapsed button and removing the play listener.
- Extract standalone key buttons, blink cursors, configurable startup text, hidden signals and Cyber environment layers with explicit DOM bindings and Astro views, preserving homepage defaults, scene timing and lifecycle behavior; leave mirror/corridor implementations unchanged.
- Enable article and fragment comments in the public demo configuration using its existing Anglefeint Giscus settings; package/starter defaults stay off.
- Give the FRONTIER Contact shortcut the normal resting link color so it remains distinct from the active Fragments or Decoder entry; retain hover/focus emphasis.

## [0.29.0] - 2026-11-11

- Add opt-in Fragments feeds with localized navigation, user-owned Markdown and `astro-theme new-fragment`.
- Optional lazy Giscus comment dialogs use stable fragment IDs, independent of article discussion mappings.
- Add nine-language demo/starter Fragments tutorials; preserve existing user files and defaults.

## [0.28.0] - 2026-11-10

- Add opt-in `theme.comments.shareAcrossLocales` (default false). Matching article slugs across locales can share one strict Giscus discussion and reactions; nested slugs remain distinct and existing mappings stay unchanged unless explicitly switched. No automatic GitHub discussion migration or consumer configuration writes.
- See [0.28.0](docs/releases/0.28.0.md) for upgrade instructions and actual delivery status.
- Separate Giscus setup, shared-mode configuration and rollback guidance into User Guide 4 in all nine demo/starter languages; Guide 3 links to it.

## [0.27.2] - 2026-11-10

- Fix a Pagefind build-output race: obtain complete index files through the in-memory API and await Node writes before completing search generation. Search configuration, filtering, URLs and browser behavior stay unchanged. Integration starters need no configuration migration. See [0.27.2](docs/releases/0.27.2.md) for actual delivery status and validation.

## [0.27.1] - 2026-11-09

- Keep the build-only social-image renderer in its original Node package context. This fixes pnpm dependency-isolation failures (`__dirname`/Sharp resolution) without changing image templates, fonts, PNG settings or public routes.
- Recommended patch for the 0.27 integration starter. No content/configuration migration is needed from schema 1; pre-0.27 projects still require the one-time fresh-starter migration.
- See [0.27.1](docs/releases/0.27.1.md) for actual publication and Windows/Linux consumer acceptance status.

## [0.27.0] - 2026-11-09 — Integration starter (breaking)

- Move standard pages/routes, configuration defaults/types/runtime, i18n/config wiring, archive atmosphere and internal fonts into the theme package. A thin starter retains user articles, site config, music/images and custom pages; existing cinematic behavior and route URLs are preserved.
- Add a real one-command npm upgrade entry with schema/Node/Astro checks, exact target resolution, dependency backup, doctor and recoverable dependency rollback. User source/assets/configuration are not overwritten; unsupported old skeletons or package managers stop with guidance.
- Add article sitemap real dates and generated static terminal JSON noindex rules, plus virtual-path URL checks. Correct default-cover documentation in all nine READMEs and package guidance.
- Pre-0.27 users must migrate once into a fresh starter, preserving personal values/resources/URLs rather than copying old standard routes/helpers. See [Upgrading](UPGRADING.md#0270-integration-starter-breaking-not-yet-published) and [0.27.0 release record](docs/releases/0.27.0.md). The earlier standalone starter-SEO proposal is superseded by this package integration.
- Delivery status and source/starter verification are recorded in the release ledger; old copied skeletons are not upgraded by npm installation alone.

## [0.26.0] - 2026-11-07

- Add About window controls and terminal commands: close to a sidebar About entry, minimize without changing document height or reading position, and fullscreen the reading panel with Escape/native exit handling. Remember local preferences without automatically restoring fullscreen; keep native Contact navigation and no-JavaScript reading usable.
- Refine the compact amber contents frame, rounded link hover, neutral Contact text with CRT/waveform cues, and contain border-runner overflow so it cannot produce a horizontal scrollbar.
- Existing projects must merge the matching project-owned About route as well as update the package. No new configuration keys. See [0.26.0](docs/releases/0.26.0.md) and [Upgrading](UPGRADING.md#0260-about-reading-window).

## [0.25.0] - 2026-11-05

- Show localized article authors beside the date, linking the site author to About and including the same URL in article structured data; guest names and disabled About remain unlinked.
- Add H2/H3 section-link copying with canonical URLs, inline success feedback, manual-copy fallback and keyboard/touch support. Keep existing heading IDs and omit generic domain-preview tooltips on copy controls.
- Package-only upgrade from the matching 0.24.1 starter; no new required configuration. See [0.25.0](docs/releases/0.25.0.md) for delivery evidence and migration.

## [0.24.1] - 2026-11-05

- Default archive pages to ten posts so a leading card plus nine regular cards fills three desktop rows. Keep explicit project overrides and final partial pages intact; update the matching starter defaults and guide examples. See [0.24.1](docs/releases/0.24.1.md) for migration and delivery.

## [0.24.0] - 2026-11-04

- Add persistent Cards/List archive views, compact responsive cards, continuous list numbering and totals, numeric dates and independently clickable tags.
- Add diagonal card/pagination frames, keyboard cover reflection, an amber About contents runner and mint/violet Decoder reading-card pulses with reduced-motion fallbacks.
- Improve Home counts, code-rain pointer feedback, mirror-crack signals, article hover feedback and the rabbit/ALL link without automatically activating the passage.
- Matching project-owned archive and Home routes provide full totals and offsets. No new configuration is required. See [0.24.0](docs/releases/0.24.0.md) for migration and delivery evidence.

## [0.23.0] - 2026-11-03

- Add a localized About contents rail beside the reading panel on wide screens, native section anchors and a highlighted Contact section; existing tool shortcuts remain independently positioned. Frontier provides a localized direct Contact link that respects the About switch.
- Extract About contents and Frontier menus into package-owned components, share section anchors and reading-width tokens, and separate typography from palette ownership. No new user configuration is required.
- Apply lossless PNG compression level 7 with adaptive filtering to static OG images, and refresh their versioned cache keys. The measured 126-image average fell from about 815 KiB to 643 KiB without palette quantization.
- Existing projects need the matching About route as well as the updated package. See [0.23.0](docs/releases/0.23.0.md) for migration and delivery evidence.

## [0.22.0] - 2026-11-03

- Add optional machine-readable site notes and links, field-wise locale overrides, explicit empty-value suppression and separate context in individual Markdown exports. Preserve default output when unconfigured; resolve standard Markdown destinations using the deployment URL/base without changing code examples. Updated package and project integration wiring are required; see the [0.22.0 delivery record](docs/releases/0.22.0.md).

## [0.21.0] - 2026-11-03

- Generate machine-readable article Markdown, root/language indexes and language full-text bundles automatically during static builds. Use public rendered metadata, respect noindex, resolve links and preserve MDX prose, code, GFM tables and formulas. UTF-8 markers preserve non-ASCII browser reading even without charset headers.
- Make article prose visible without JavaScript; place title/metadata before a compact monitor cover, group statistics in OUTPUT, tighten reading-panel padding and align Related with its outer edges.
- Compact the leading blog card and replace the blog index navigation buttons with a right-aligned Tags shortcut. Share nine neon palettes across tags/pagination; the shortcut changes color every three seconds with a 1.5-second transition and pauses while hovered/focused or hidden.
- Add four unbranded local WebP covers and select new-post covers with Node crypto randomness, sharing one selection across languages created by one command.
- Existing projects must add the build integration and migrate the old public llms placeholder; the matching starter is preconfigured. See [0.21.0](docs/releases/0.21.0.md) for delivery status, dependency updates and validation.

## [0.20.1] - 2026-10-22

- Update main/starter Vite to the patched 8.3.5 series after a blocking dependency audit; refresh locks without bypassing audit findings.

- Fit sixteen Decoder reading cards into two wide-screen rows with up to eight columns, compact card gutters/padding, and four/two/one-column responsive layouts.

- Expand Decoder Lab defaults from twelve to sixteen with Satoshi’s P2P/freedom reply, Szabo’s smart-contract essay, Chaum’s identity/privacy paper and Wei Dai’s b-money, nine-language titles, local cypherpunk covers and consistent UTM attribution. Configured lists remain complete replacements.

## [0.20.0] - 2026-10-20

- Mark the twelve default Decoder reading links with Anglefeint referral UTM parameters; custom configured links remain unchanged.

- Add an independent Frontier dropdown to the header, keeping About as a direct page link and following the existing Decoder enable switch.
- Add twelve illustrated Decoder Lab reading/resource cards linking to original essays and project websites, without reproducing full texts. Configure tribute copy and the complete uncapped card list through locale messages in `src/site.config.ts`; empty text/list independently hide them.
- Use locally bundled cypherpunk covers and responsive lazy-loaded images, up to six cards per wide-screen row, a highlighted monospace tribute, and tighter bottom spacing. Put Decoder Lab first in browser titles.
- The matching starter-owned Decoder route is required for reading cards and title changes; package updates alone do not rewrite user routes. No new adapter export or configuration switch is introduced. See [pending migration guidance](UPGRADING.md#0200-frontier-navigation-and-decoder-reading-cards). No npm or starter release has been performed for these changes.

## [0.19.0] - 2026-10-18

- Give Decoder Lab a compact cypherpunk-inspired workbench, randomized moving SVG network and localized address-inspection guidance.
- Extract reusable NetworkBackdrop and self-styled WindowShell components, and separate the music deck mount while preserving the single player session, track, progress and explicit initial-size behavior.
- Isolate optional Home/About initialization failures, extract signal preview/title reveal, and give article effects cancellable resource lifetimes.
- Add a concise cypherpunk tribute to nine-language READMEs and expand the starter tutorial with privacy, freedom and “Cypherpunks write code”. No configuration or adapter migration is required; see the [release record](docs/releases/0.19.0.md).

## [0.18.2] - 2026-10-18

- Reduce the gap between the homepage ALL link and hidden status row while preserving the link's touch target and independent signal reveal.
- Refresh the nine-language README screenshot gallery, including generic About content, blog pagination, related posts and Decoder Lab previews.
- Compatible presentation update with no configuration or adapter migration. See the [release record](docs/releases/0.18.2.md) for delivery status.

## [0.18.1] - 2026-10-18

- Start the music player compact in the initial HTML. Explicit `initiallyCollapsed={false}` opens it on desktop or mobile; explicit true keeps it compact. Preserve manual controls and playback/session state.
- Reveal the homepage pirate signal and trace independently on hover or text selection; select-all reveals both, with the cursor following only the trace. Reduce the panel's bottom padding without shifting content during reveal.
- Package-only presentation changes add no site-config field, route or starter adapter contract. See the [release record](docs/releases/0.18.1.md) for delivery status.

## [0.18.0] - 2026-10-18

- Add localized Decoder Lab pages with local text-processing chains, ERC-20/TRC-20 call interpretation and EVM/HyperEVM/TRON/Bitcoin address inspection. Six text codecs, strict validation and explicit processing history require no wallet or RPC.
- Share the quick About decoder and full workbench controller, codecs, actions and numeric animation. Parameterize total duration, fade, colors, opacity and trails; total 1.5–3 seconds includes the final 1.2-second crossfade.
- Extract reusable About window, terminal and lifecycle modules. Browse the configured virtual filesystem with ls/cd/cat/vi and read public articles within the original Canvas; dispose resources on close/navigation.
- Refine About’s neutral/amber style, file-folder accessibility and page-scoped translucent player skins. Add localized static Decoder usage guidance, structured data and discovery links.
- New routes/configuration require the matching starter; see [migration](UPGRADING.md#0180-decoder-lab-and-shared-about-modules) and [release record](docs/releases/0.18.0.md).

## [0.17.0] - 2026-10-16

- Add a wide-screen homepage terminal with selectable, scrollable text and a separate keyhole/key unlock interaction. Configure one English message for all languages, with optional per-language overrides.
- Reuse one passage player, scene and renderer for the terminal and About Oracle. Add projected door activation, drag-to-look exploration, shared reverse travel and right-click return; About closes with Escape or ×.
- Generate compact previews on demand, append courtyard geometry only when needed, retain one paused preview for 15 seconds and skip hidden courtyard groups after the door closes. Add a shorter rear hall with a right-angle elbow and flowing doorway surfaces.
- Refine the cinematic homepage heading, terminal section labels and all-posts link. Message fallback requires the matching starter adapter; see [migration](UPGRADING.md#0170-terminal-message-and-shared-oracle-exploration) and [release record](docs/releases/0.17.0.md).

## [0.16.0] - 2026-10-14

- Add optional `i18n.locales.<code>.site.homeTitle` for the visible homepage heading in built-in or custom languages. Missing/blank values follow the locale fallback chain, then the global site name including its environment override.
- Preserve global browser titles, navigation, footer, RSS and SEO site identity; long headings wrap within mobile bounds.
- Configure nine localized demo headings without copying demo branding into the neutral starter. This feature requires matching starter types/runtime/site adapter and theme package; see [migration](UPGRADING.md#0160-localized-homepage-headings).

## [0.15.0] - 2026-10-12

- Add optional `theme.footer.links` for a separate dot-separated footer link row, empty by default and independent of social icons and theme credits.
- Add independent `theme.home.showInitialize`, `showFollow` and `showTrace` switches, all enabled by default; the trace status uses a CSS cursor with reduced-motion support.
- These features require matching starter configuration/schema/defaults/adapters as well as the theme package. See [migration](UPGRADING.md#0150-home-switches-and-footer-links).

## [0.14.0] - 2026-10-11

- Add sequential Matrix terminal messages, four shuffled white-rabbit link decoders and a cracked/liquid mirror that repairs on click until refresh.
- Add a default-off, 8-second homepage passage and an independent About Oracle preview with four click-selected palettes, animated digital crows and click/Escape dismissal. Starter migration is required for the new configuration and About button; see [upgrade steps](UPGRADING.md#0140-matrix-homepage-and-oracle).
- Separate corridor, door, rain, courtyard, bench, Oracle and crow modules; add mixed-direction code flow and softly glowing character clusters.
- Unify homepage effect lifecycle with a single rain loop, idempotent controllers, background suspension, live reduced-motion handling and GPU/canvas cleanup. Separate music-player scene presentation from playback and add local Matrix reflection/ripple feedback.
- See [release record](docs/releases/0.14.0.md) for validation and delivery status.

## [0.13.0] - 2026-10-09

- Add global, default-enabled Markdown/MDX mathematics using Sätteri and build-time KaTeX. Inline `$...$` and display `$$...$$` produce HTML and accessible MathML without a client rendering engine.
- Bundle local formula styles/fonts; long display formulas scroll within article width. Exclude formula subtrees from search to avoid duplicate visual/MathML text. Invalid formulas stop the build with source context.
- Add `theme.math.enabled` and a package-owned `@anglefeint/astro-theme/markdown` processor entry. Starter/configuration migration is required for old projects; npm alone does not activate the processor. See [upgrade steps](UPGRADING.md#0130-global-markdown-and-mdx-mathematics) and [release record](docs/releases/0.13.0.md).

## [0.12.0] - 2026-10-08

- Add optional space-separated `social.links[].rel` for built-in, custom-image and text links. Identity relations such as `me` are explicitly opt-in; no platform receives them automatically. Normalize/deduplicate tokens while retaining `noopener noreferrer` and ignoring conflicting `opener`.
- Existing configuration keeps its behavior; matching 0.11.x starters need only an explicit package update to `^0.12.0`, with no adapter migration. Nine READMEs document Mastodon verification and the root HTML redirect limitation. See [release notes](docs/releases/0.12.0.md).

## [0.11.3] - 2026-10-07

- Preserve configured About paragraph/signature line breaks and blank lines while retaining normal wrapping. Scoped CSS only; no Markdown/HTML interpretation or configuration migration. See [release notes](docs/releases/0.11.3.md).

## [0.11.2] - 2026-10-07

- Group footer copyright, theme/Astro credits and optional custom tagline separately, with responsive wrapping and existing scene colors. Translate built-in footer credits into all nine built-in languages.
- Preserve user text, environment overrides, the credits toggle and empty defaults. No schema/adapter migration or client JavaScript is added. See [release notes](docs/releases/0.11.2.md).

## [0.11.1] - 2026-10-06

- Fix Home and article reading-panel horizontal overflow just above the 720px mobile breakpoint by accounting for existing padding and borders in desktop maximum widths. Keep the 720px wide-screen content width and existing mobile rules.
- Package-only patch for matching 0.11.0 starters; no configuration, adapter, route or content migration. See [release notes](docs/releases/0.11.1.md).

## [0.11.0] - 2026-10-06

- Add YouTube, Bluesky, LinkedIn, Discord, Telegram, Instagram, Facebook, WhatsApp and LINE to the existing social icons. No new runtime dependency.
- Support local SVG/PNG/WebP through `social.links[].iconSrc`, with file validation and automatic Astro base prefix. Shared header/footer order, keyboard focus, footer wrapping and header horizontal scrolling; existing mobile visibility remains.
- Update all nine READMEs and the starter social type. See [release notes](docs/releases/0.11.0.md) for upgrade boundaries and validation.

## [0.10.0] - 2026-10-06

- Add optional GA4 through one top-level `analytics.googleAnalyticsId`; empty by default, shared by all languages and themed pages.
- Skip development and localhost/loopback previews, asynchronously load the official tag once, and validate the Measurement ID. No new dependency or consent-management UI.
- Requires matching starter configuration types/defaults/adapter to enable; no article or page-route edits. See [release notes](docs/releases/0.10.0.md).

## [0.9.2] - 2026-10-06

- Give automatic article share cards a bundled cinematic code-rain, terminal and neon-network background, retaining the user's title, site name and author.
- Add a discreet `Theme by Anglefeint` image credit controlled by the existing `theme.footer.showCredits` setting; custom `ogImage` remains untouched.
- Protect multilingual/long-title readability and refresh generated image URLs. Package-only update for matching 0.9.0/0.9.1 starters; rebuild and redeploy. See [release notes](docs/releases/0.9.2.md).

## [0.9.1] - 2026-10-04

- Music colors automatically follow Home, Blog, Article and About shells, including controls, progress and scrollbars.
- Match About terminal framing, compact corners and monospace controls; preserve green status accents.
- Package-only update for the matching 0.9.0 starter; no configuration or route edits required. See [release notes](docs/releases/0.9.1.md).

## [0.9.0] - 2026-10-03

- Add Brazilian Portuguese, German, Russian and Traditional Chinese as enabled defaults, with UI, About, article skeletons, starter guides, demo content and README translations.
- Validate nine-language metadata, search, share-image glyphs and narrow-screen article layout; preserve existing routes and real-translation-only article alternates.
- Requires the matching starter; package updates do not overwrite user configuration or create translations. See [release notes](docs/releases/0.9.0.md) for migration and delivery status.

- Refresh compatible dependencies, including Astro 7.3.5, MDX 8.0.2, Sharp 0.35.5 and Vite 8.3.2; resolve fixable dependency advisories. One upstream cache advisory remains under a scoped, expiring static-usage review.

## [0.8.5] - 2026-10-01

- Standard article routes now discover real translations inside the theme package. Existing 0.8.3/0.8.4 starters get the correction through npm update without editing routes or adding settings.
- Preserve explicit `seoLocaleHrefs` overrides from 0.8.4; unknown custom routes omit automatic alternates. Language-menu fallbacks remain unchanged.
- Add package-only upgrade acceptance against frozen 0.8.3/0.8.4 starters, checking partial translations and source-file preservation.

## [0.8.4] - 2026-10-01

- Separate article SEO translation URLs from language-menu fallbacks. Only existing enabled translations appear in hreflang and OG alternate locales; omit `x-default` when the default-language article is missing.
- Requires the matching starter article route as well as the updated package. Existing custom routes without `seoLocaleHrefs` retain previous behavior; see [UPGRADING](UPGRADING.md).

## [0.8.3] - 2026-09-21

- Download each selected music track into a Blob before playback, fixing seek-to-zero on hosts that do not honor HTTP Range requests.
- Cancel obsolete downloads and release Blob URLs on track changes/destruction; preserve pause, retry and session-resume behavior.
- External audio now requires CORS. Playback waits for the full file; same-origin `public/music/` remains the simplest setup. See [upgrade notes](docs/releases/0.8.3.md).
- Synchronize all five README/tutorial translations and add browser coverage for HTTP 200 audio without Range support.

## [0.8.2] - 2026-09-21

- Keep music deck and playlist scrollbars teal instead of inheriting the article page's pink scrollbar color.

## [0.8.1] - 2026-09-21

- Attempt to resume active music sessions after ordinary navigation/reload; preserve manual pause and reconcile browser-history restores.
- Keep saved progress when autoplay is blocked, with localized click-to-continue feedback in five languages. Brief page-transition interruptions remain possible.
- Keep the existing music configuration, styles and page navigation. Compatible package-only update for the matching 0.8.0 starter; see [release notes](docs/releases/0.8.1.md).

## [0.8.0] - 2026-09-19

- Add linked footer credits with `theme.footer.showCredits` (default true); keep copyright and optional custom tagline when hidden.
- Give the public demo a named identity and five-language homepage/About introductions; omit an empty About email link.
- Generate starter configuration from a neutral template, shared by synchronization, drift detection and installed-package validation.
- Document footer configuration in all five User Guide 3 translations. The matching starter configuration is required; see [release notes](docs/releases/0.8.0.md).

## [0.7.0] - 2026-09-18

- Add an optional, default-off music player with independent native-audio core, guarded session storage and localized accessible controls.
- Restore the luminous glass deck, progress seeking, playlist, mute/volume and compact mode; place it at the lower left with mobile return-to-top avoidance.
- Load audio only after user interaction. No bundled songs or new runtime dependencies. Ordinary page navigation pauses music and requires an explicit resume.
- Add music configuration defaults/schema and adapter mapping; use the matching starter to enable the feature. See [release notes](docs/releases/0.7.0.md).

## [0.6.0] - 2026-09-18

- Enhance Matrix rain with luminous pale heads and varied trail lengths/speeds, preserving green rain and existing frame-rate limits.
- Add blue/pink reflected light to cyber card covers without weakening rain or spotlights.
- Animate bounded signal paths and arrival pulses on the existing AI network canvas.
- Add accessible, localized tool-title decoding and a brief window-edge glow to Hacker modals.
- Place About reading feedback outside the content panel on wide screens, matching article status positioning.
- Clarify the four cinematic identities in agent guidance and add focused browser regression coverage.
- Use equivalent literal HTML escaping in the starter About route for compatibility with the newer Astro language checker.

Compatible package update for the current starter; no new configuration or dependencies. See [release notes](docs/releases/0.6.0.md).

## [0.5.1] - 2026-09-16

- Use `簡體中文` as the default Chinese language menu label in the starter and package fallback. Keep custom `meta.label` overrides, `/zh/` routes and SEO locale metadata unchanged.
- Document language menu label customization in the user config example and all five READMEs.

Existing starter defaults are local files; npm updates do not rewrite them. See [release notes](docs/releases/0.5.1.md) for the optional label override and delivery evidence.

## [0.5.0] - 2026-09-16

- Add automatic article share PNGs generated with Satori and Sharp, using a bundled offline Noto CJK font. Explicit `ogImage` overrides generation independently of the hero; `theme.socialImage.enabled` controls automatic generation. Requires the matching Astro integration and config adapter. The font adds approximately 16.4 MB uncompressed to installation, not to browser page downloads.
- Simplify the header language selector to a single visible border, preserving native selection and keyboard focus feedback.
- Exclude nested workspace `node_modules` from documentation discovery.

Requires the matching 0.5.0 starter configuration and integration. See [release notes](docs/releases/0.5.0.md) for migration and delivery evidence.

## [0.4.0] - 2026-09-15

### Changed

- Upgrade the dependency baseline to Astro 7.3.2 and Sharp 0.35.4 to address the AVIF image-processing advisory GHSA-26w7-cxv4-gfx2, with matching official integrations. Require Astro `^7.3.2` in the theme peer range and explicitly preserve the previous HTML whitespace behavior.

- Tag directories and archives now share the blog's rain/dust effects, with softer ice-blue/lavender lighting, slower spotlight sweeps, retained flicker and a static reduced-motion background. The shared atmosphere component and route wiring are starter-owned; updating the npm package alone does not install them.

## [0.3.0] - 2026-09-14

### Added

- Click-to-preview article images with keyboard access, backdrop/Escape dismissal, and reading-position restoration. Linked images retain navigation.

- Automatic article code-block copy buttons with localized clipboard success/failure feedback, keyboard access, and fixed positioning during horizontal code scrolling.

- Configurable static tag browsing with localized directories, paginated tag archives, article links, and stable case-sensitive tag URLs.

- Static article search powered by Pagefind: localized header dialog, lazy loading, highlighted excerpts, global and per-article controls, and automatic build-time indexes. Full local search uses build + preview; dev mode displays a notice.

- Article table of contents for Markdown h2/h3 headings, with a sticky right sidebar on wide screens, inline contents on narrow screens, native collapse, localized labels, a site default (`theme.toc.enabled`) and per-post `toc` overrides. Custom/older article routes must pass `render(post).headings` to `BlogPost`.

### Fixed

- Corrected outdated social-link comments: empty links show non-clickable placeholders by default, not hidden icons. Runtime behavior is unchanged.

### Migration

- Use the matching starter to get search integration, tag routes and contents configuration. npm updates do not rewrite project-owned routes or config files. See `docs/releases/0.3.0.md` and `UPGRADING.md`.

## [0.2.12] - 2026-09-10

### Fixed

- Load actual TypeScript site config for post scaffolding in installed packages; report config errors instead of silently falling back to English. Explicit language overrides still work independently.
- Generate starter npm scripts and required dependencies explicitly; include root routing, sitemap config, content schema and CJK metrics in managed output and drift checks.
- Execute real adapter smoke checks in installed packages instead of accepting a source-text fallback.
- Validate non-empty string document identifiers and roles; keep purpose metadata optional.
- Skip the animated side monitor entirely when reduced motion is requested; rendering its animated asset as an image did not stop motion.
- Normalize starter cleanup paths on Windows, reject source/main sync targets, and retry pushes even when no new sync commit is created.

### Added

- Read-only diagnostics for known legacy starter commands and routing, with an upgrade checklist that preserves user customizations.
- Independent packed-theme installation tests for CLI commands, migration diagnostics, adapters and a default-locale/prefix-mode build matrix.

### Notes

- The supported release baseline is the latest starter with this theme package. For older project skeletons, creating a fresh template and migrating content/settings is recommended; package updates never rewrite user project files.
- See `docs/releases/0.2.12.md` for release scope and validation gates.

## [0.2.11] - 2026-05-31

### Changed

- Changed starter scaffold npm scripts to call the package-owned `anglefeint-new-post` and `anglefeint-new-page` bins directly instead of local wrapper files.
- Marked the old starter scaffold wrapper files as obsolete so future starter syncs remove them from generated projects.

### Notes

- See [`docs/releases/0.2.11.md`](docs/releases/0.2.11.md) for release details and validation summary.

## [0.2.10] - 2026-05-31

### Fixed

- Fixed starter `new-post` and `new-page` wrapper scripts so they load the installed theme package from `node_modules` instead of a maintainer-only `packages/theme` workspace path.
- Fixed published scaffold CLI bins so `anglefeint-new-post` and `anglefeint-new-page` execute through Node and support `--help`.

### Notes

- See [`docs/releases/0.2.10.md`](docs/releases/0.2.10.md) for release details and validation summary.

## [0.2.9] - 2026-05-31

### Fixed

- Hardened social metadata by honoring existence-aware locale alternates in page `<head>` output and adding image alt metadata for Open Graph and Twitter cards.
- Improved Windows-local pre-push validation by making package tarball and i18n integration checks avoid POSIX-only assumptions.

### Changed

- Hardened the maintainer npm publish workflow with a registry version guard, temporary npm cache isolation, and clearer dry-run ordering.

### Notes

- See [`docs/releases/0.2.9.md`](docs/releases/0.2.9.md) for release details and validation summary.

## [0.2.8] - 2026-04-02

### Changed

- Published `@anglefeint/astro-theme@0.2.8` with `peerDependencies.astro` widened to `^5.0.0 || ^6.0.0` so stable Astro 6.x installs satisfy peers without relying on the old beta range.
- Upgraded the root workspace to `astro@^6.1.3` and aligned official integrations (`@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `@astrojs/check`) with the stable Astro 6.1 line.

### Notes

- See [`docs/releases/0.2.8.md`](docs/releases/0.2.8.md) for release details and validation summary.

## [0.2.7] - 2026-03-09

### Changed

- Extracted blog post effect timing values into named constants so deferred canvas startup remains behaviorally identical but easier to tune and review.
- Moved BaseHead locale/alternate/schema derivation into a small shared helper without changing the rendered SEO output contract.
- Centralized theme-default i18n entry resolution in `astro.config.mjs` and added explicit generated-file warnings plus clearer overwrite messaging to the adapter sync workflow.

### Notes

- See [`docs/releases/0.2.7.md`](docs/releases/0.2.7.md) for release details and validation summary.

## [0.2.6] - 2026-03-07

### Changed

- Refined header and footer social icon presentation in the published theme package with clearer group spacing and calmer default icon tones.
- Moved social icon color/spacing ownership into the shared social menu component so header/footer styling no longer depends on fragile outer-scope link selectors.

### Notes

- See [`docs/releases/0.2.6.md`](docs/releases/0.2.6.md) for release details and validation summary.

## [0.2.5] - 2026-03-07

### Changed

- Renamed starter/runtime locale exports around enabled locales so the public adapter surface now matches the new `i18n.locales` model instead of carrying older `supported` terminology.
- Removed `SITE_HERO_BY_LOCALE` in favor of `getSiteHero(locale)` and aligned About-page adapter naming to `ABOUT_PAGE_ENABLED`.
- Deleted the stale `meta.dir` residue from integration fixtures and updated scaffold, adapter-check, and route consumers to the new selector/export names.

### Notes

- See [`docs/releases/0.2.5.md`](docs/releases/0.2.5.md) for release details and validation summary.

## [0.2.4] - 2026-03-07

### Changed

- Made `site.description` a real site-level default description fallback for the home page and removed the unused locale `meta.dir` surface from the starter config contract.
- Added a localized starter guide series for site setup, languages/routing, and comments/theme toggles so starter users can learn configuration from in-site content.
- Switched starter blog distribution to a whitelist-driven sync model so `starter` keeps only the onboarding posts instead of inheriting the full `main` article library.

### Notes

- See [`docs/releases/0.2.4.md`](docs/releases/0.2.4.md) for release details and validation summary.

## [0.2.3] - 2026-03-07

### Fixed

- Added explicit package exports for pagination utilities so installed-package starter projects can resolve `@anglefeint/astro-theme/utils/pagination` correctly after the pagination migration.

### Notes

- See [`docs/releases/0.2.3.md`](docs/releases/0.2.3.md) for release details and validation summary.

## [0.2.2] - 2026-03-07

### Changed

- Moved the cyber pagination component and its supporting pagination utilities out of the starter app layer and into `@anglefeint/astro-theme`.
- Updated the blog list route to consume package-owned pagination so future package upgrades can carry pagination fixes and styling changes.
- Removed the starter-owned pagination implementation from the managed starter surface and tightened local TypeScript path resolution for package subpath imports.

### Notes

- See [`docs/releases/0.2.2.md`](docs/releases/0.2.2.md) for release details and validation summary.

## [0.2.1] - 2026-03-07

### Changed

- Tightened locale runtime correctness around path stripping, hero resolution, Giscus locale mapping, and safer region-code fallback parsing in `new-post`.
- Improved visitor-facing UX with a visible mobile language switcher, modal focus management, longer reading toasts, and clearer replay-scan wording.
- Hardened JSON-LD serialization, RSS item mapping, adapter contract validation, and removed dead config/runtime surface that no longer had real behavior.
- Updated docs and submission-facing copy to match the current default-locale routing model and current config terminology.

### Notes

- See [`docs/releases/0.2.1.md`](docs/releases/0.2.1.md) for release details and validation summary.

## [0.2.0] - 2026-03-07

### Changed

- Rebuilt the starter i18n system around a single source of truth in `src/site.config.ts -> i18n`.
- Added structured locale metadata, localized UI overrides, per-locale hero copy, and localized About config under `i18n.locales`.
- Completed default-locale routing support with configurable `i18n.routing.defaultLocalePrefix` behavior across runtime, SEO, and sitemap generation.
- Hardened `new-post` so it follows configured enabled locales, supports region-code locales, and safely falls back for unknown locale templates.
- Added a minimal Playwright smoke-test layer via `npm run e2e:install` and `npm run e2e`.

### Notes

- See [`docs/releases/0.2.0.md`](docs/releases/0.2.0.md) for release details and validation summary.

## [0.1.40] - 2026-03-06

### Changed

- Closed the comments/runtime hardening phase with:
  - stronger Giscus mapping validation
  - localized remaining hardcoded system labels
  - improved metrics/runtime correctness for mixed-language content and comment integration
- Consolidated release/starter synchronization rules and documentation workflow ownership.

### Notes

- See [`docs/releases/0.1.38-0.1.40.md`](docs/releases/0.1.38-0.1.40.md) for grouped release details.

## [0.1.39] - 2026-03-05

### Changed

- Hardened the single-source starter synchronization workflow and release dependency restoration contract.

### Notes

- See [`docs/releases/0.1.38-0.1.40.md`](docs/releases/0.1.38-0.1.40.md) for grouped release details.

## [0.1.38] - 2026-03-05

### Changed

- Completed the transition toward a stronger comments configuration surface and safer release workflow ownership.

### Notes

- See [`docs/releases/0.1.38-0.1.40.md`](docs/releases/0.1.38-0.1.40.md) for grouped release details.

## [0.1.37] - 2026-03-05

### Changed

- Exposed the full Giscus attribute surface through theme config and continued hardening release gates.

### Notes

- See [`docs/releases/0.1.32-0.1.37.md`](docs/releases/0.1.32-0.1.37.md) for grouped release details.

## [0.1.36] - 2026-03-05

### Changed

- Improved about-page localization/runtime validation and tightened release safety documentation.

### Notes

- See [`docs/releases/0.1.32-0.1.37.md`](docs/releases/0.1.32-0.1.37.md) for grouped release details.

## [0.1.35] - 2026-03-05

### Changed

- Made comments configurable, removed remaining deprecated config surface, and improved starter/runtime safety checks.

### Notes

- See [`docs/releases/0.1.32-0.1.37.md`](docs/releases/0.1.32-0.1.37.md) for grouped release details.

## [0.1.34] - 2026-03-05

### Changed

- Continued pagination/config cleanup and maintainer workflow hardening.

### Notes

- See [`docs/releases/0.1.32-0.1.37.md`](docs/releases/0.1.32-0.1.37.md) for grouped release details.

## [0.1.33] - 2026-03-04

### Changed

- Introduced componentized config-driven pagination styles and continued about/runtime cleanup.

### Notes

- See [`docs/releases/0.1.32-0.1.37.md`](docs/releases/0.1.32-0.1.37.md) for grouped release details.

## [0.1.32] - 2026-03-04

### Changed

- Hardened about runtime validation and moved further toward fully config-driven localized about content.

### Notes

- See [`docs/releases/0.1.32-0.1.37.md`](docs/releases/0.1.32-0.1.37.md) for grouped release details.

## [0.1.31] - 2026-03-04

### Changed

- Expanded about modal copy and packaging quality during the org/starter cleanup phase.

### Notes

- See [`docs/releases/0.1.25-0.1.31.md`](docs/releases/0.1.25-0.1.31.md) for grouped release details.

## [0.1.30] - 2026-03-04

### Changed

- Continued starter/content/repo alignment work during the packaging and org migration phase.

### Notes

- See [`docs/releases/0.1.25-0.1.31.md`](docs/releases/0.1.25-0.1.31.md) for grouped release details.

## [0.1.29] - 2026-03-04

### Changed

- Improved about sidebar interaction styling and polished distributed starter/demo content.

### Notes

- See [`docs/releases/0.1.25-0.1.31.md`](docs/releases/0.1.25-0.1.31.md) for grouped release details.

## [0.1.28] - 2026-03-04

### Changed

- Aligned starter content and packaging during the midstream content/tooling cleanup phase.

### Notes

- See [`docs/releases/0.1.25-0.1.31.md`](docs/releases/0.1.25-0.1.31.md) for grouped release details.

## [0.1.27] - 2026-03-04

### Changed

- Added richer multilingual demo content and advanced cyber pagination behavior for the archive page.

### Notes

- See [`docs/releases/0.1.25-0.1.31.md`](docs/releases/0.1.25-0.1.31.md) for grouped release details.

## [0.1.26] - 2026-03-04

### Changed

- Continued packaging identity cleanup and starter-facing documentation/content refinement.

### Notes

- See [`docs/releases/0.1.25-0.1.31.md`](docs/releases/0.1.25-0.1.31.md) for grouped release details.

## [0.1.25] - 2026-03-04

### Changed

- Consolidated updates since the previous GitHub release (`0.1.3`) and aligned the public package with `@anglefeint/astro-theme@0.1.25`.
- Added Giscus comments support on blog post pages and tuned the theme integration.
- Added the unified `npm run release:npm` publish command.
- Added Husky/lint-staged guardrails around doc metadata validation and full pre-push checks.
- Refactored the About modal runtime into focused modules while preserving the public UX.
- Hardened blog detail effects, Red Queen playback timing, preload/decode behavior, and hashed asset cache headers.

### Notes

- See [`docs/releases/0.1.25-0.1.31.md`](docs/releases/0.1.25-0.1.31.md) for grouped release details.

## [0.1.24] - 2026-03-04

### Changed

- Added font validation checks and synchronized Red Queen lifecycle documentation with runtime behavior.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.23] - 2026-03-04

### Changed

- Finalized the first post-detail performance stabilization pass around hero rendering and monitor startup timing.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.22] - 2026-03-04

### Changed

- Localized read-progress toasts, extracted metrics, and continued detail-page lifecycle optimization.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.21] - 2026-03-03

### Changed

- Improved Red Queen preload/decoder behavior and reduced duplicate fetch risk during playback.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.20] - 2026-03-03

### Changed

- Continued post-detail animation and asset delivery optimization work.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.19] - 2026-03-03

### Changed

- Intermediate performance iteration during the blog-post stabilization phase.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.18] - 2026-03-02

### Changed

- Added config-driven locale/doctor improvements and expanded runtime/documentation contract coverage.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.17] - 2026-03-02

### Changed

- Hardened scaffolding, checks, and locale/config contract behavior in preparation for later runtime work.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.16] - 2026-03-01

### Changed

- Established the Astro 6 beta baseline and aligned runtime/schema/documentation expectations around it.

### Notes

- See [`docs/releases/0.1.16-0.1.24.md`](docs/releases/0.1.16-0.1.24.md) for grouped release details.

## [0.1.15] - 2026-03-01

### Changed

- Refactored theme effects scripts into smaller runtime modules under:
  - `packages/theme/src/scripts/blogpost/*`
  - `packages/theme/src/scripts/about/*`
- Replaced About page script-folder `set:html` string injection with component-rendered Astro markup.
- Added lint/format toolchain (`eslint` + `prettier`) with commands:
  - `npm run lint`
  - `npm run lint:fix`
  - `npm run format`
  - `npm run format:check`

## [0.1.14] - 2026-03-01

### Changed

- Migrated theme CSS source-of-truth to `packages/theme/src/styles/*` and removed duplicated app/public CSS copies.
- Updated shells and post layout to load theme CSS through Vite URL imports (`?url`) for hashed build assets.
- Attached blog list pagination styles from `CyberShell` so package consumers always receive consistent archive styling.

## [0.1.13] - 2026-03-01

### Fixed

- Restored language switcher styling by moving switcher UI styles into `LangSwitcher.astro` (component-local scope).

### Changed

- Social links now render non-clickable placeholder icons when `social.links` is empty, improving template discoverability.
- Footer shows a development hint to configure social links in `src/site.config.ts` when links are unset.

## [0.1.12] - 2026-03-01

### Changed

- Replaced blog post AI background network from server-rendered SVG nodes to client-rendered `<canvas>`.
- Added canvas performance guards in blog post effects:
  - DPR cap (`<= 2`)
  - FPS cap (`30fps`)
  - hidden-tab pause/resume lifecycle
  - reduced-motion fallback

## [0.1.11] - 2026-03-01

### Changed

- Moved client-side effects scripts from `public/scripts` to `packages/theme/src/scripts` and switched to module imports in layouts/pages.
- Let Vite pipeline handle script bundling for minification, hashed assets, and cache-friendly output.

## [0.1.10] - 2026-03-01

### Fixed

- Corrected Spanish accents in sample content and `new-post` scaffolding templates.
- Removed unused `messages.footer.tagline` fields from i18n message maps to avoid misleading configuration surface.

### Changed

- Added a second short demo post (`hello-world`) for each locale (`en`, `ja`, `ko`, `es`, `zh`) with minimal AI metadata fields for richer post-detail previews.

## [0.1.9] - 2026-03-01

### Fixed

- Added `public/styles/blog-list.css` to the published theme package.
- Added `locale` support to `FormattedDate` and wired locale-aware date rendering in blog list/post related sections.
- Added `prefers-reduced-motion` fallbacks for post-detail and about page effects scripts.
- Updated Chinese footer copy in i18n message maps.

## [0.1.8] - 2026-02-28

### Changed

- Enforced single app-source runtime wiring for package UI:
  - package layouts/components now read site config from `@anglefeint/site-config/*`
  - package layouts/components now read i18n from `@anglefeint/site-i18n/*`
- Added `@anglefeint/site-i18n` alias mapping in:
  - `astro.config.mjs`
  - `tsconfig.json`
- Updated package/release docs for the config+i18n alias contract.

## [0.1.7] - 2026-02-28

### Changed

- Unified app page shell imports to package paths:
  - `@anglefeint/astro-theme/layouts/shells/HackerShell.astro`
  - `@anglefeint/astro-theme/layouts/shells/CyberShell.astro`
- Removed duplicated app-level implementation directories:
  - `src/layouts/`
  - `src/components/`
- Updated architecture/internal docs to reflect package-source-of-truth paths under `packages/theme/src/*`.

## [0.1.3] - 2026-02-28

### Added

- Multilingual README sections for post scaffolding command usage.
- Upgrade guide (`UPGRADING.md`) and changelog links in all README language variants.

### Changed

- Published `@anglefeint/astro-theme@0.1.3` and moved starter scripts to consume the package CLI entrypoints.
- Removed package-level alias coupling for better portability and included `src/config/*` in the theme package files.
- Neutralized theme-review defaults by using `https://example.com` for the default site URL and hiding default social links.
- Synced starter consumption to `@anglefeint/astro-theme ^0.1.3` and `astro ^5.18.0`.
- Language switcher now preserves current route by default.
- Blog detail and blog pagination language switching now use existence-aware fallback:
  - If target-locale page exists, go to that page.
  - If not, fall back to target-locale blog index.
- Blog sample content is aligned to one post per locale (`welcome-to-anglefeint`).
- About page default content now uses neutral, non-placeholder profile/contact text.
- Theme CSS was split from `global.css` into route-theme files (`theme-cyber.css`, `theme-ai.css`) to reduce cross-theme coupling.

## [0.0.1] - 2026-02-17

### Added

- Initial public theme release.
- Multi-atmosphere route design (home/blog/post/about).
- i18n routes for `en`, `ja`, `ko`, `es`, `zh`.
- Config-driven customization via `src/config/*`.
- SEO basics: canonical, hreflang, sitemap, robots, RSS, and JSON-LD.
- Cloudflare Workers deploy-ready baseline.
- `npm run new-post -- <slug>` scaffolds posts across all locales.
