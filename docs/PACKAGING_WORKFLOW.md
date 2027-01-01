# Theme Packaging Workflow

## Current boundary: integration starter

Version 0.27.0 moves standard routes, config defaults/types/normalization, derived config/i18n modules, internal fonts and build wiring into the npm theme. New consumers receive a thin starter: Astro and content entrypoints, tsconfig, neutral site config, user-facing guidance and sample content/resources. They do not receive implementation copies or generated adapters.

The package exports `./integration`, `./config`, `./env`, `./runtime/*` and existing layout/component/build APIs. The [integration](../packages/theme/src/integration.mjs) registers Home, Help, Blog archives and articles, Tags, About, DL Data, Decoder, RSS, `/robots.txt` and terminal JSON. It registers the Fragments feed, detail pages, index JSON and preview JSON only when Fragments is enabled. It also configures MDX, math, search, social images, machine-readable exports and the sitemap. User content/configuration/public files/custom pages stay project-owned. Configured defaults resolve in the package so future compatible menu/button/page/default changes can ship through dependencies.

`packages/theme/package.json` files/exports/bin lists must cover the actual route/runtime/integration/CLI/font implementations; `scripts/check-theme-pack-cli.mjs` validates key tarball entries. `astro-theme` is the name-matching bin enabling `npx @anglefeint/astro-theme@latest upgrade`, alongside the existing new-post/new-page bins. The same primary bin exposes `new-fragment`, so old projects do not need added npm scripts. User fragment Markdown is never managed by the starter sync manifest or upgrader.

## Starter generation

`starter` is generated from [the distribution manifest](../scripts/starter-manifest.mjs). It includes neutral settings, guidance, sample posts, covers, favicons, the license and the environment example. The npm theme supplies fonts and runtime styles.

Before synchronization, the static check reviews the projected tree after planned removals. Before commit, the sync tool checks the actual file list against managed paths, dependency files and the generated cover manifest. Review unknown paths before adding them to the manifest or explicitly retiring them. Cleanup runs only in the distribution worktree. Personal sites keep their settings, content and media.

`starter-package.mjs` emits only Astro/theme runtime dependencies, check/TypeScript tools, projectSchema 1 and package-owned commands. The supported automatic upgrade combinations are listed in [UPGRADING](../UPGRADING.md). Maintainer releases still use npm. Existing rendering security overrides are retained. Main stays a workspace for development and the full public demo content library. Starter sync must not replace that library or the demo's identity/configuration.

## Consumer upgrades

Pre-0.27 projects intentionally cross a breaking boundary by creating a fresh starter separately and migrating site-config values, articles, music/images, custom pages and hosting settings. Do not pretend npm update can migrate the old copied skeleton. See [UPGRADING](../UPGRADING.md#0270-integration-starter-breaking-not-yet-published).

For schema-1 integration projects, the updater performs compatible dependency upgrades, exact target resolution, backup, doctor and recoverable dependency rollback. It also handles [verified default cover updates](../UPGRADING.md#default-cover-updates). It never calls maintainer starter sync, pushes or deploys. Unknown schemas and incompatible Node/Astro versions require deliberate migration; skipped package versions within the supported schema are allowed. Project marker/type/runtime helpers are internal contracts, not personal settings.

## Validation and delivery

Execution follows [Validation policy](VALIDATION_POLICY.md): choose independent technical checks; demo regression is user-owned. Do not run the browser tools below or Cloudflare/demo checks without explaining the operation/reason/scope/cost and obtaining explicit user consent. These are available capabilities, not a cumulative release checklist.

- `npm run check` and lint cover source, metadata, package configuration wiring, unit tests, package CLI, scaffold/type checking and build/About payloads.
- `npm run e2e` covers the complete functional browser suite. Bounded worker reruns diagnose resource timeouts without changing runtime behavior or weakening assertions. Optional appearance review still requires consent.
- `npm run check:installed -- --build --audit` installs the actual tarball without workspace links, checks the thin skeleton and exercises the locale/prefix/disabled/music/fragments build matrix with a blocking dependency audit.
- `npm run check:upgrade` uses an isolated unpublished future tarball and local fixture registry to run the real npm exec upgrade command. It skips a package version, introduces a menu/button/page and checks byte-for-byte preservation of config/content/music/images/host rules/custom pages. Unit tests separately cover incompatible targets, readonly preflight and failed-doctor rollback.
- `node scripts/check-music-browser.mjs` exercises actual audio/session/lifecycle behavior in an isolated Astro fixture.
- After authorized publication and starter push, complete selected technical evidence and public refs/announcement checks. Public-template acceptance contains browsers and needs consent; live demo verification belongs to the user. Local tarballs/fixture registries do not prove remote npm/starter delivery.

All audit findings and registry errors remain blocking release gates. Formal publishing/starter/tag/announcement steps follow [AI_WORKFLOW](AI_WORKFLOW.md), [MAINTAINER_WORKFLOW](MAINTAINER_WORKFLOW.md) and [PACKAGE_RELEASE](PACKAGE_RELEASE.md). Record actual 0.27.0 delivery results and pending remote steps in [its ledger](releases/0.27.0.md).

## Distribution consistency guard

Official starter sync uses buildStarterPackage as the single dependency policy; it must not copy main's runtime dependencies back after sanitizing the thin package. Git source/target reads use literal cat-file blob lookups so absent [lang] routes are null, not successful empty git-show pattern results. Public-template acceptance asserts exactly Astro and the theme as direct runtime dependencies. A final sync check must pass after delivery; factory-only fixtures cannot replace this check.

## Tutorial publication surfaces

The eight-locale series contains eight tutorials plus thirteen module dictionaries and their reference index. Edit the shared source in `src/content/blog/<locale>/starter-guide-*.md` and `config-*.md`. The demo renders those files. The [Starter manifest](../scripts/starter-manifest.mjs) builds `STARTER_CONTENT_MANAGED_FILES` by pairing every locale in `STARTER_CONTENT_LOCALES` with every slug in `STARTER_CONTENT_SLUGS`. Preserve URLs and original publication dates. Set `updatedDate` when revising the content. Translations retain CLI commands, configuration paths, actual default values and explicit anchors. Generic example names, prose, comments, image descriptions and table examples must be localized too; code fences are not translation exclusions. Use the actual Traditional Chinese defaults from [zh-hant.json](../packages/theme/src/i18n/locales/zh-hant.json) for examples in that language. Installation examples use one default wizard installation, with manual npm install only if the reader deliberately skips it. Review each article and use focused example/placeholder regression checks. Tutorial navigation and README demo links point to the matching locale. This maintainer synchronization does not run in the consumer updater and must never overwrite a personal blog's articles. Select validation under the current policy, including manifest coverage, localized links and affected starter tests for documentation changes. Demo verification belongs to the user; proposed agent live/browser checks require prior consent.
