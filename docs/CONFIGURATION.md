---
doc_id: configuration_modules
doc_role: user-guide
doc_purpose: Explain the personal configuration modules and compatible single-file entry.
doc_scope: [config, starter, routing]
update_triggers: [config-change, architecture-change, command-change]
source_of_truth: true
depends_on:
  - src/site.config.ts
  - packages/theme/src/project/schema.ts
  - packages/theme/src/project/defaults.ts
  - scripts/starter-manifest.mjs
  - packages/theme/src/scaffold/data-init.mjs
  - packages/theme/migrations.json
  - packages/theme/src/scaffold/upgrade.mjs
  - packages/theme/src/scaffold/config-transaction.mjs
sync_targets: [translations/docs/CONFIGURATION.zh-CN.md]
---

# Configuring your site

New starters keep `src/site.config.ts` as the entry and organize editable values by purpose. Existing single-file configurations still work and do not require migration.

Starting with 0.46.0, the upgrade CLI lists selected changes between the installed and target versions during `npm run upgrade -- --check` and after `npm run upgrade`. Versions select the notes. From 0.47.0, the detected package manager determines the printed commands without any site settings. Skip settings you already use and review each optional preview before applying it.

| File                             | What to edit                                                                |
| -------------------------------- | --------------------------------------------------------------------------- |
| `src/settings/site.ts`           | Site name, author, production URL, description, sharing image and analytics |
| `src/settings/theme.ts`          | Feature switches, pagination, comments, homepage controls and shared footer |
| `src/settings/social.ts`         | Shared header/footer social links                                           |
| `src/settings/music.ts`          | Music switch and playlist                                                   |
| `src/settings/dl-data.ts`        | DL Data switch, ordered topic imports and optional initial topic            |
| `src/settings/dl-data/*.json`    | One topic per file with records, translations, views and relations          |
| `src/settings/locales/index.ts`  | Default language, routing and explicit language imports                     |
| `src/settings/locales/<code>.ts` | That language's metadata, homepage, About and optional message overrides    |
| `src/site.config.ts`             | Assemble modules and apply package defaults once                            |

The maintainer repository also has `src/config/*` compatibility adapters. They are internal diagnostics, not these personal settings, and do not ship in new starters.

For example, edit the existing `site` export in `src/settings/site.ts`:

```ts
import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

export const site = {
  title: 'My Blog',
  author: 'Your Name',
  url: 'https://your-domain.example',
  description: 'Projects, reading, and everyday life.',
} satisfies NonNullable<ThemeConfigInput['site']>;
```

Retain the other exports in that file, such as `analytics`. `satisfies` checks field names and values without resolving defaults. `ThemeConfigInput` describes partial site overrides; `LocaleConfigInput` describes partial overrides for one language. Missing fields continue to use the theme's defaults. Arrays replace entire lists, so retain existing entries when adding tracks, social links or reading cards.

Settings are ordinary modules. A `.ts` file can import another `.ts`, `.js` or JSON file. Prefer explicit imports so the configuration remains easy to trace. Do not import `site.config.ts` back into a settings module: configuration values flow from settings through the entry into the theme runtime. Only the entry calls `defineThemeConfig`. This is file organization, not a new configuration engine or schema.

All nine package languages start enabled. Omitting a language or adding a file alone does not change this. Import a new language in `locales/index.ts`; disable an existing language using `meta: { enabled: false }` in its module. The default language is always enabled. Homepage/About overrides remain optional, and the package supplies missing translations.

Older inline examples still describe the same final field paths, such as `theme.fragments.enabled` or `i18n.locales.zh.about`. In a modular project edit the corresponding existing export; do not duplicate `theme` or `site` in the entry. Keep an older inline project as it is, or move values into modules while preserving its exports. Ordinary dependency upgrades do not migrate or rewrite personal files. The explicit migration command below is optional.

The starter distributes neutral settings files, not demo comments, playlists, About text or DL Data content. Upgrades change dependencies and preserve the entry, imported modules and personal JSON. CLI locale discovery and new-post/new-page commands still load the assembled `THEME_CONFIG` export.

The 2026-12-12 split preserved the demo's fully resolved configuration field for field. Focused checks cover neutral starter defaults, TS/JS/JSON imports, language edits/disabling, legacy inline configuration and settings preservation during dependency upgrades.

## Sharing images

For posts and Fragment detail pages, leave `ogImage` unset for automatic cards. Body images do not set this field. To override a card, use a frontmatter path such as `ogImage: /images/share.jpg` for `public/images/share.jpg`, a relative image such as `./share.jpg`, or an HTTPS URL. Use `site.ogImage` for site fallback only. A list URL with a hash shares the list card.

From 0.44.3, local overrides (including `site.ogImage`) produce a separate 1200×630 JPEG in `/_social/custom/`, even when automatic text cards are disabled. The full frame is centered over blurred padding when proportions differ. Animated sources use the first frame. JPEG quality starts at 85 and drops if needed to target 500 KB. Keep originals intact and deploy the complete build output. Identical bytes share a cached card. External HTTPS URLs remain unchanged without network inspection.

## Site search

Edit the existing `search` field in `src/settings/theme.ts` or `theme.search` in a single-file configuration. All four switches default to `true`. To keep only article results, use this value for `search`.

```json
{
  "enabled": true,
  "sources": { "articles": true, "fragments": false, "dlData": false }
}
```

Source switches control inclusion across the header, DL Data terminal and WebMCP. A post with `search: false` stays excluded. Fragments are indexed once per detail page. DL Data contributes only listed public records. Private browser data stays out. Excluding content leaves its public URL accessible.

Run `npm run build` after edits. Development reads the last build’s index. Deploy `pagefind/` with the matching HTML.

## Text headers and AI diagnostics

From 0.48.2, these optional fields belong in the existing `site` object. The example shows defaults. Deploy the complete build including `dist/_headers`. Set `hosting.utf8` to false if the host manages all text encodings. Terminal noindex stays active. Custom Content-Type settings and removals take priority.

```ts
hosting: { utf8: true },
aiDiagnostics: { samplePerLocale: 1, timeoutMs: 10000 },
```

Check the local build first. The default samples one document per language. Use `--full` for all indexed documents.

```bash
npm run build
npx @anglefeint/astro-theme@0.48.3 doctor ai
npx @anglefeint/astro-theme@0.48.3 doctor ai --json
npx @anglefeint/astro-theme@0.48.3 doctor ai --full --json
```

Run the following commands only when you want to send requests to the deployed site.

```bash
npx @anglefeint/astro-theme@0.48.3 doctor ai --live
npx @anglefeint/astro-theme@0.48.3 doctor ai --live --full --json
```

Local checks read `dist/_headers` and cannot confirm that the host applies the rules. Only `--live` requests the configured production origin (`PUBLIC_SITE_URL` overrides `site.url`). Requests run sequentially without cookies or JavaScript. Redirects, cross-origin requests and resources over 16 MiB are rejected. Set `site.aiDiagnostics.maxRequests` to override the limits of 150 resources per sample or 3,000 per full run. Use positive integers for all limits.

The checks cover discovery links, robots and Sitemap, RSS, ARD skills, WebMCP assets, language and canonical links, Markdown and full-text consistency. WebMCP tool execution and commercial search indexing remain unverified. Errors set exit code 1. Warnings appear in the report without failing the command. Live requests may appear in server logs.

**Homepage diagnostics in 0.48.3.** With `i18n.routing.defaultLocalePrefix: 'never'`, check the default language at `/`. With `'always'`, check it at `/<defaultLocale>/`. Other languages keep their prefixes. RSS remains at `/<locale>/rss.xml` in both modes. A language with no exports still has a homepage and feed. When search is off, About alone does not require a WebMCP catalog. Published articles or enabled public Fragments still do. Turn off the built-in ARD integration if you manage a custom manifest.

## WebMCP and Agent Resource Discovery (ARD)

Add these fields to the existing `site` object in `src/settings/site.ts` or inline in `src/site.config.ts`. Each switch defaults to off when omitted. The demo and new starters explicitly enable both.

```ts
webMcp: { enabled: true },
ard: { enabled: true },
```

- **WebMCP** loads a small module only when the browser exposes tool registration. `search_site` shares Pagefind matching and ranking with the header and DL Data terminal. It accepts text, URLs, slugs and IDs in the current language. The public catalog supplies metadata and article IDs for `get_article` (Markdown), `list_articles` and `list_fragments`.
- **DL Data** pages also expose `list_collections`, `get_record`, `get_relations` and `open_record`. The last one navigates the current tab to a public record on this site. These tools use the public page data and never query personal browser storage.
- **ARD** publishes `.well-known/ard.json` with separate Blog, Fragments and DL Data entries. Each includes localized page links in `metadata`, example queries, capabilities and a guide at `_agents/<module>/SKILL.md` (`blog`, `fragments`, `dldata`). Agents can follow the links without WebMCP. Enabling WebMCP adds the matching tool names to each entry and guide.

Blog appears for languages with published articles and a public blog index. Fragments requires a public feed with entries and `theme.fragments.enabled`. DL Data requires its public page and `theme.dlData.enabled`. Turning off `theme.search.enabled` removes `search_site` from the tools and guides. The same switch disables terminal search and its shortcuts. Directory browsing remains available.

Run `npm run build` then `npm run preview` to check the generated HTML and files. Development mode skips these exports. Serve the generated `.well-known` and `_agents` paths under your site base. If you maintain your own ARD manifest, leave the ARD switch off.

## Optional DL Data examples

The optional command requires 0.44.0 or later. Upgrade the project dependency first. Then run these commands from the project root with TypeScript installed. Single-file and standard split settings both work.

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

The preview reads source without executing it or writing files. The second command loads your configuration, adds missing The Evolution of Artificial Intelligence, Cypherpunk, Evolution of Cyberpunk and Communist Espionage JSON files under `src/settings/dl-data/` and appends their imports to the existing topic list. It leaves existing files, topic order and the enabled flag intact. A skipped file is never automatically registered. Restart the dev server to reload the collections.

The dry run only checks paths and source structure. Custom paths, resolved menu settings and ID conflicts can still block the actual import. If you set `enabled: false`, the command keeps it disabled.

The command backs up the edited settings file under `.anglefeint/backups/data-init-*/` and verifies the resolved settings. Verification failure rolls back the changes. Existing legacy content or a custom legacy menu must be migrated first to avoid hiding it. Resolve conflicting IDs or unsupported dynamic settings manually. See [DL Data](DL_DATA.md) for the JSON format.

## Optional migration from a single-file config

The `config split` command is available from version 0.43.0. Run it in an existing project with its dependencies (including TypeScript) installed:

```bash
npx @anglefeint/astro-theme@latest config split --dry-run
npx @anglefeint/astro-theme@latest config split
```

The preview parses source and lists targets without executing configuration or writing files/backups. Execution backs up the original entry under `.anglefeint/backups/config-split-<id>/`, moves declared site/theme/social/music/DL Data/language overrides into personal modules, rebases relative imports and retains original entry imports/exports. It does not fill personal modules with resolved package defaults, update dependencies, publish npm or run a build. The optional `aiReadableContent` field remains inline.

The migrator supports a direct `defineThemeConfig({ ... })` call with explicit keys and standard expressions/imported values. It retains expressions such as `process.env.PUBLIC_SITE_URL` rather than serializing their current result. Custom executable declarations, spreads/computed keys, calls/functions and `import.meta` need manual migration; the tool declines them before writes. Existing target files and symlinked settings directories are not overwritten. Already modular configuration is a successful no-op.

After writing, it reloads the real configuration and requires deeply equal resolved values. Failure restores the original entry and removes only unchanged files created by this migration. Backups remain for inspection; concurrent edits are retained rather than overwritten. Review the changes and perform your normal local checks. Source-level equality checks cover the active environment; supported source transformations preserve environment expressions for subsequent runs.
