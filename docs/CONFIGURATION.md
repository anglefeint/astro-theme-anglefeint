# Configuring your site

Edit the matching module below. A field omitted from your site inherits the [package default](../packages/theme/src/project/defaults.ts) through `defineThemeConfig`. For example, `theme.blogPageSize` sets the number of posts per page in Blog, filtered results and individual tag archives. The Tags directory lists all tags. Remove the field to follow future defaults. The demo has its own override.

| File                               | What to edit                                                                |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `src/settings/site.ts`             | Site name, author, production URL, description, sharing image and analytics |
| `src/settings/theme.ts`            | Feature switches, pagination, comments, homepage controls and shared footer |
| `src/settings/social.ts`           | Shared header/footer social links                                           |
| `src/settings/music.ts`            | Music switch and playlist                                                   |
| `src/settings/dl-data.ts`          | DL Data switch, ordered topic imports and optional initial topic            |
| `src/settings/dl-data/*.json`      | Optional local topics with records, translations, views and relations       |
| `src/settings/help.ts`             | Help station names, feature order, links and icons                          |
| `src/settings/locales/index.ts`    | Default language, routing and explicit language imports                     |
| `src/settings/locales/<code>.json` | That language's metadata, homepage, About and optional message overrides    |
| `src/site.config.ts`               | Assemble modules and apply package defaults once                            |

In the `site` object in `src/settings/site.ts`, uncomment and edit these fields. Keep the other settings and the `analytics` export.

```ts
title: 'My Blog',
author: 'Your Name',
url: 'https://your-domain.example',
description: 'Projects, reading, and everyday life.',
```

Set only the fields you want to override. Objects merge by field. Arrays replace whole lists, so keep existing tracks or social links when adding entries. Settings modules can import TypeScript, JavaScript or JSON files. Call `defineThemeConfig` only in `src/site.config.ts` and avoid importing that entry back into settings.

Set `defaultLocale` to a registered language. In `src/settings/locales/index.ts`, the keys of `locales` set the published languages and menu order. Remove a key to unpublish that language. Keep its JSON and articles to restore it later. For French, copy en.json to fr.json, translate the text and update the metadata. Import fr and add it to `locales`. Missing fields use theme or fallback translations.

The Starter imports four [official topics](#dl-data-imports) that update with the package. Dependency upgrades preserve the site entry, settings modules and personal JSON files.

## Night Express

The guide works independently of About. For settings from the former About dialog, see the [upgrade steps](../UPGRADING.md#unreleased--night-express).

Each stop remembers its last selected feature. Hover, click or use the arrow keys to switch features. During travel, the train keeps moving. At a stop, hovering over the guide or focusing it with the keyboard holds the departure countdown. Leaving resumes the remaining time. Stops with no enabled features are omitted. The About terminal still accepts `help` for its own commands.

Open **Frontier → Help** to board at the current page’s station. Blog archives and tags share Blog, individual posts open Article, and DL Data records open DL Data (`#data`). The homepage and pages without a matching station start at Home. The left arrow and passing train in the blog archive link to `/<locale>/help/#blog`. The About toolbar links to `/<locale>/help/#about`. Customize the menu label with `messages.help.menu` and the boarding prompt with `messages.help.board`. The theme provides `/<locale>/help/` by default. Set `theme.enableHelpPage` to `false` in `src/settings/theme.ts` to disable the guide and all entry points. The route skips disabled sections and omits Article when the selected language has no posts. AI Reading opens the configured site's language index, generated during the build.

Edit the exported object in `src/settings/help.ts`. In existing projects, import it in `src/site.config.ts` and pass `help` to `defineThemeConfig`. Use `features` to override an existing item's `title`, `description`, `href` or `icon`. Use new IDs in `extra` to add items with optional links. IDs in `order` appear first. Remaining items stay in their original order. Disabled features stay hidden.

Set `help.dwellSeconds` for the default stop duration (6 seconds) and override individual stops with `help.stations.about.dwellSeconds`, for example. Use 0 for immediate departure. Opening the guide or selecting a station starts its countdown. Local service also waits at each intermediate stop. Speed changes affect travel only. The [demo settings](../src/settings/help.ts) override the duration for five stops. New sites inherit 6 seconds at every stop. After a manual pause or with reduced motion enabled, press Play to depart. At the last stop, use Replay.

```ts
export const help = {
  dwellSeconds: 6,
  stations: {
    about: {
      dwellSeconds: 15,
      name: 'Studio',
      order: ['lights', 'photos'],
      features: { lights: { icon: 'eye' } },
      extra: {
        photos: {
          title: 'Photos',
          description: 'Open the gallery.',
          href: '/photos/',
          icon: 'media',
        },
      },
    },
  },
  controls: { train: 'maglev', fullscreen: { path: 'M4 10V4h6m4 16h6v-6', viewBox: '0 0 24 24' } },
} satisfies ThemeConfigInput['help'];
```

| ID        | Feature IDs                                                             |
| --------- | ----------------------------------------------------------------------- |
| home      | nav, latest, notes, door, music                                         |
| blog      | tags, jump, search                                                      |
| article   | toc, media, share, replay, queen, comments, rss                         |
| fragments | notes, comments                                                         |
| decoder   | text, call, address                                                     |
| data      | atlas, files, discover, terminal                                        |
| about     | launch, terminal, oracle, lights, ai, decode, keyboard, scripts, window |
| ai        | llms, webMcp, ard                                                       |

In each `src/settings/locales/<code>.json`, fields such as `messages.help.stations.about.name` and `messages.help.stations.about.features.photos.title` take precedence over shared settings. You can also localize `description` and `href`. Set `pageTitle`, `brand`, `destination`, `player` and action labels such as `full` under `messages.help`.

Use built-in icon names or SVG paths with a default viewBox of `0 0 24 24`. Supported `controls` keys are `train`, `express`, `local`, `fullscreen`, `exit`, `external`, `cruise`, `speed`, `play`, `pause`, `replay`, `music`, `volume`, `muted`, `prev`, `next`, `queue`.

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

## DL Data imports

In `src/settings/dl-data.ts`, import official topics from the theme and personal topics from local files. This example assumes you have created [research.json](DL_DATA.md#portable-topics).

```ts
import espionage from '@anglefeint/astro-theme/data/communist-espionage.json';
import research from './dl-data/research.json';

export const dlData = { topics: [espionage, research] };
```

Existing sites can change just the import path for an unedited official topic. Keep local imports for customized topics. Register each topic only once. Rebuild to publish the new data.
