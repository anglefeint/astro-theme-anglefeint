# Anglefeint architecture

[中文](../anglefeint.md) · [Configure a site](CONFIGURATION.md) · [Visual design](VISUAL_SYSTEMS.md) · [Distribution](MAINTAINER_WORKFLOW.md)

## Code to documentation map

| Concern                | Read first                                                                             | Follow the behavior                                                                                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site configuration     | [Entry](../src/site.config.ts), [input types](../packages/theme/src/project/schema.ts) | [Defaults and merge](../packages/theme/src/project/defaults.ts) → [runtime settings](../packages/theme/src/project/config/)                                                                               |
| Routes and language    | [Integration](../packages/theme/src/integration.mjs)                                   | [Locale runtime](../packages/theme/src/project/i18n/runtime.ts), [standard routes](../packages/theme/src/routes/), [metadata](../packages/theme/src/components/BaseHead.astro)                            |
| Writing and publishing | [Collections](../packages/theme/src/content-schema.ts)                                 | [Article paths](../packages/theme/src/utils/article-paths.ts), [comments](../packages/theme/src/utils/comments.ts), [covers](BLOG_COVER_ASSETS.md), [sharing images](../packages/theme/src/social/)       |
| DL Data                | [Topic expansion](../packages/theme/src/project/dl-topics.mjs)                         | [Terminal](../packages/theme/src/scripts/data-terminal/), [data and reader boundaries](DL_DATA.md)                                                                                                        |
| Presentation           | [Layouts](../packages/theme/src/layouts/)                                              | [Components](../packages/theme/src/components/), [effects](REUSABLE_EFFECTS.md), [route scripts](../packages/theme/src/scripts/)                                                                          |
| Starter and upgrades   | [Distribution manifest](../scripts/starter-manifest.mjs)                               | [Starter scripts](../scripts/starter-package.mjs), [scaffolding](../packages/theme/src/scaffold/), [upgrader](../packages/theme/src/upgrade/), [package managers](../packages/theme/src/package-manager/) |

## Configuration ownership

The demo and personal blogs share [Astro integration](../astro.config.mjs) and [content registration](../src/content.config.ts). The demo imports its own settings. The Starter receives [neutral modules](../scripts/starter-templates/settings/) and an [entry](../scripts/starter-templates/site.config.ts.template) through the manifest. Never infer Starter defaults from demo values.

`src/site.config.ts` assembles site overrides. Each call to `defineThemeConfig` clones the package defaults before merging overrides. Objects merge by field and arrays replace whole lists. Check [environment overrides](../packages/theme/src/project/site-url.mjs) if the public origin differs.

[Node tools](../packages/theme/src/scaffold/project-config.mjs) load `defaults.ts` once per module instance with `jiti.import()`. They reload user configuration on each read so the CLI sees edits. Pass resolved values into prerendered code because bundled chunks cannot rely on source-relative paths.

Blog and tag lists read `THEME.blogPageSize` directly from the [resolved theme](../packages/theme/src/project/config/theme.ts) after [validation](../packages/theme/src/utils/blog-pagination.ts). The demo overrides the page size. The Starter inherits it. Home and Fragments use independent counts.

## Routing and content

The [Help route](../packages/theme/src/routes/[lang]/help.astro) builds station links per language. [Night Express](../packages/theme/src/components/night-express/NightExpress.astro) pairs those links with fixed positions in the panorama. The [guide](../packages/theme/src/components/night-express/features.ts) applies feature switches, shared settings and localized overrides before rendering. Pages pass an optional `helpHash` such as `#data` through their layout to [CommonHeader](../packages/theme/src/components/shared/CommonHeader.astro). Both header menus use the same localized link. The [journey controller](../packages/theme/src/components/night-express/journey.ts) matches URL fragments such as `#blog` and `#about` by station key, so disabling an earlier stop preserves the destination. A missing or unknown key opens the first visible stop. Switching languages on Help opens the localized `/help/` URL without a fragment, so the journey starts at the first visible stop. The unprefixed `/help/` shortcut in this workspace is a development redirect.

The package injects standard pages and rejects conflicting custom routes. Home prefix policy affects the default-language homepage. Pages, builds and CLI tools share [locale and homepage rules](../packages/theme/src/project/i18n/home.mjs). The site registers its languages in menu order. The default must be registered and stays enabled. The [translation catalog](../packages/theme/src/i18n/catalog.mjs) supplies missing fields only for registered languages. New Starters receive editable JSON copies. Locale switching can fall back to another page. SEO alternates must identify available translations. Never infer translation coverage from the language menu.

Article slugs and Fragment IDs identify translations. Preserve the same ID across translations of a Fragment and distinct IDs within a language. The detail URL survives repagination. A search exclusion or a future publication date does not make content private.

## Homepage preview ownership

The [preview formatter](../packages/theme/src/utils/fragment-preview.ts) bounds the extracted content. The [paging helper](../packages/theme/src/utils/fragment-preview-pagination.js) controls preview batches separately from the feed. [FragmentSignal](../packages/theme/src/components/FragmentSignal.astro) renders the initial batch. [Client paging](../packages/theme/src/scripts/fragment-signal-pages.js) fetches subsequent batches. Preserve an accessible link to the full list without JavaScript.

## Build integrations and SEO

- Articles and Fragments pass `THEME.footer.showCredits` to both the [social image key](../packages/theme/src/social/model.mjs) and the [renderer](../packages/theme/src/social/render.mjs) so the image URL changes with the credit line.
- [Search](../packages/theme/src/search.mjs) feeds a language-specific Pagefind index to the header, terminal and WebMCP. Await writes from Pagefind's public `getFiles` output before reading the manifest. The previous disk handoff could leave incomplete index files.
- [Machine-readable exports](../packages/theme/src/machine/) derive from eligible public pages independently of search. Check [AI diagnostics](../packages/theme/src/diagnostics/ai/) and [hosting rules](../packages/theme/src/hosting/) for discovery, canonical URLs and headers. Preserve user-owned files during cleanup.
- [Sitemap](../packages/theme/src/sitemap.mjs), feeds and social URLs must agree with the selected site origin. Deploy all generated assets, including hidden directories.

## Upgrades and user files

The upstream distribution worktree is disposable. An installed site belongs to its owner. Scaffolding must avoid overwrites. Official [DL Data imports](CONFIGURATION.md#dl-data-imports) resolve through the package. Site-owned JSON stays local. Upgrades preserve content, settings, custom routes and personal assets. [Default cover updates](../UPGRADING.md#default-cover-updates) require a matching official filename and checksum. For interruptions see the [upgrade guide](../UPGRADING.md). For publication see the [release tools](RELEASE_TOOLS.md).
