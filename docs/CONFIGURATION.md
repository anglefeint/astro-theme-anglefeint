# Configuring your site

Edit the matching module below. A field omitted from your site inherits the [package default](../packages/theme/src/project/defaults.ts) through `defineThemeConfig`. For example, set `theme.blogPageSize` to customize both Blog and tag lists. Remove that field to follow future defaults. The demo has its own override.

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

In the `site` object in `src/settings/site.ts`, uncomment and edit these fields. Keep the other settings and the `analytics` export.

```ts
title: 'My Blog',
author: 'Your Name',
url: 'https://your-domain.example',
description: 'Projects, reading, and everyday life.',
```

Set only the fields you want to override. Objects merge by field. Arrays replace whole lists, so keep existing tracks or social links when adding entries. Settings modules can import TypeScript, JavaScript or JSON files. Call `defineThemeConfig` only in `src/site.config.ts` and avoid importing that entry back into settings.

All nine built-in languages start enabled. Import and register new languages in `src/settings/locales/index.ts`. To disable a language, set `meta: { enabled: false }` in its module. The default language always stays enabled.

The Starter includes four editable DL Data topics. Dependency upgrades preserve the site entry, settings modules and personal JSON files.

## Sharing images

For posts and Fragment detail pages, leave `ogImage` unset for automatic cards. Set `theme.footer.showCredits` to `false` to hide theme credits in both the footer and automatic cards. Body images do not set this field. To override a card, use a frontmatter path such as `ogImage: /images/share.jpg` for `public/images/share.jpg`, a relative image such as `./share.jpg`, or an HTTPS URL. Use `site.ogImage` for site fallback only. A list URL with a hash shares the list card.

Local overrides (including `site.ogImage`) produce a separate 1200×630 JPEG in `/_social/custom/`, even when automatic text cards are disabled. The full frame is centered over blurred padding when proportions differ. Animated sources use the first frame. JPEG quality starts at 85 and drops if needed to target 500 KB. Keep originals intact and deploy the complete build output. Identical bytes share a cached card. External HTTPS URLs remain unchanged without network inspection.

## Site search

To index only articles, add or update `search` inside the `theme` object in `src/settings/theme.ts`.

```ts
search: {
  sources: { fragments: false, dlData: false },
},
```

Source switches control inclusion across the header, DL Data terminal and WebMCP. A post with `search: false` stays excluded. Fragments are indexed once per detail page. DL Data contributes only listed public records. Private browser data stays out. Excluding content leaves its public URL accessible.

Run `npm run build` after edits. Development reads the last build’s index. Deploy `pagefind/` with the matching HTML.

## Text headers and AI diagnostics

These optional fields belong in the existing `site` object. The example shows defaults. Deploy the complete build including `dist/_headers`. Set `hosting.utf8` to false if the host manages all text encodings. Terminal noindex stays active. Custom Content-Type settings and removals take priority.

```ts
hosting: { utf8: true },
aiDiagnostics: { samplePerLocale: 1, timeoutMs: 10000 },
```

Check the local build first. The default samples one document per language. Use `--full` for all indexed documents.

```bash
npm run build
npx astro-theme doctor ai
npx astro-theme doctor ai --json
npx astro-theme doctor ai --full --json
```

Run the following commands only when you want to send requests to the deployed site.

```bash
npx astro-theme doctor ai --live
npx astro-theme doctor ai --live --full --json
```

Local checks read `dist/_headers` and cannot confirm that the host applies the rules. Only `--live` requests the configured production origin (`PUBLIC_SITE_URL` overrides `site.url`). Requests run sequentially without cookies or JavaScript. Redirects, cross-origin requests and resources over 16 MiB are rejected. Set `site.aiDiagnostics.maxRequests` to override the limits of 150 resources per sample or 3,000 per full run. Use positive integers for all limits.

The checks cover discovery links, robots and Sitemap, RSS, ARD skills, WebMCP assets, language and canonical links, Markdown and full-text consistency. WebMCP tool execution and commercial search indexing remain unverified. Errors set exit code 1. Warnings appear in the report without failing the command. Live requests may appear in server logs.

**Homepage diagnostics.** With `i18n.routing.defaultLocalePrefix: 'never'`, check the default language at `/`. With `'always'`, check it at `/<defaultLocale>/`. Other languages keep their prefixes. RSS remains at `/<locale>/rss.xml` in both modes. A language with no exports still has a homepage and feed. When search is off, About alone does not require a WebMCP catalog. Published articles or enabled public Fragments still do. Turn off the built-in ARD integration if you manage a custom manifest.

## WebMCP and Agent Resource Discovery (ARD)

The demo and new Starters enable both features in the `site` object in `src/settings/site.ts`. Set either switch to `false` to disable it. Omitted switches default to off.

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

Run these commands from the project root with TypeScript installed. Single-file and standard split settings both work.

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

The preview reads source without executing it or writing files. The second command loads your configuration, adds missing The Evolution of Artificial Intelligence, Cypherpunk, Evolution of Cyberpunk and Communist Espionage JSON files under `src/settings/dl-data/` and appends their imports to the existing topic list. It leaves existing files, topic order and the enabled flag intact. A skipped file is never automatically registered. Restart the dev server to reload the collections.

The dry run only checks paths and source structure. ID conflicts can still block the actual import. If you set `enabled: false`, the command keeps it disabled.

The command backs up the edited settings file under `.anglefeint/backups/data-init-*/` and verifies the resolved settings. Verification failure rolls back the changes. Only registered topics generate pages. Omitting `topics` gives an empty list. Resolve conflicting IDs or unsupported dynamic settings manually. See [DL Data](DL_DATA.md) for the JSON format.
