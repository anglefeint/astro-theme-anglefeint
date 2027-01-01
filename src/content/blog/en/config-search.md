---
tags: ['Anglefeint', 'config']
title: 'Configuration Reference: Search and Content Discovery'
subtitle: 'Search entry, article inclusion, language indexes and other discovery routes.'
description: 'Actual search settings, messages and per-article inclusion, distinguished from latest posts, related posts, tags, RSS and machine-readable exports.'
pubDate: '2026-11-13'
updatedDate: '2026-11-13'
heroImage: '../../../assets/blog/default-covers/cyber-02.webp'
---

Start with [writing posts](/en/blog/starter-guide-2-languages-and-routing/), or [preview/deployment](/en/blog/starter-guide-deployment/). See [installation](/en/blog/starter-guide-1-configure-your-site/) for configuration location, and the [reference index](/en/blog/config-reference/) for other modules.

The header and DL Data terminal share one Pagefind index per language for articles, individual Fragments and listed public DL Data records.

<a id="enabled"></a>

## theme.search.enabled: global search switch

- **Type / default:** boolean / true.
- **Status and purpose:** active. Shared headers display search, participating articles get index markers, and the completed build produces static Pagefind resources.
- **Limits:** false removes the standard entry and this build's indexing. Per-article search: true cannot override global off. It does not delete posts, prevent Internet indexing or clean old deployed index files.
- **Example:** theme: { search: { enabled: false } }.

<a id="sources"></a>

### Search sources

The header, terminal and WebMCP `search_site` share this index. Turning off `theme.search.enabled` disables all three. Personal files stay local.

`theme.search.sources` — All three sources default to true. Disable each independently.

```js
export const theme = {
  search: { enabled: true, sources: { articles: true, fragments: true, dlData: true } },
};
```

<a id="article-search"></a>

## Per-article search: not a site.config field

| Location                                                      | Type / default                                             | Status, purpose and limits                                                                                                                          | Example       |
| ------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| frontmatter.search in `src/content/blog/<locale>/某篇文章.md` | optional boolean / unset by schema, true in article layout | Conditional: outputs the indexing root when global search is on. False does not remove lists, recommendations, RSS, machine exports or public URLs. | search: false |

To exclude one article from site search, add to existing frontmatter:

```yaml
search: false
```

Do not write theme.search: false or add top-level search: false. It is not a privacy switch. There is no draft/future-date filter; keep unready content outside collections. See [article fields](/en/blog/config-article/#frontmatter).

### What is indexed?

Standard articles emit data-anglefeint-search only when both switches permit it. Marked content includes title, visible subtitle and body. When `subtitle` matches the displayed context, Pagefind indexes the text once in the context line. Other context lines have no separate index field.

Navigation, player, footer, comments and related posts are excluded from the article body. frontmatter.description is not directly used as this UI's result excerpt; tags are not configurable filters. Pagefind returns title metadata/body excerpts. No OCR or audio/video transcription is performed.

Search by text, URL, slug or ID. `search start-here` → `vi start-here.md` / `open start-here.md`.

<a id="messages"></a>

## messages.search: ten messages

Full prefix: `i18n.locales.<locale>.messages.search.`. All are optional string overrides using built-in language text/fallback. Defaults below are Traditional Chinese / English. Examples are field values. All are conditional on the corresponding search entry/interface/state.

| Field         | Traditional Chinese / English default                                                   | Purpose, limits and placeholders                                                                      | Example value                                |
| ------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `label`       | 搜索 / Search                                                                           | Search-entry accessible name/tooltip and dialog title, not a query.                                   | `"SearchArticles"`                           |
| `close`       | 關閉搜尋 / Close search                                                                 | Close-button accessible name/tooltip; visible esc/icon stay fixed.                                    | `"Close search"`                             |
| `placeholder` | 搜索全站… / Search this site…                                                           | Input placeholder and accessible label; does not prefill a query.                                     | `"Enter article keywords"`                   |
| `hint`        | 在目前語言中搜尋內文、網址或編號。 / Search by text, URL or ID in the current language. | Production hint before a query.                                                                       | `"Search articles in the current language."` |
| `loading`     | 正在搜索… / Searching…                                                                  | Searching/preparing status, not a timing/loading-policy setting.                                      | `"Searching…"`                               |
| `empty`       | 查無結果。 / No matches.                                                                | No-result message; may also appear without an index for the language.                                 | `"No matching articles found."`              |
| `error`       | 無法載入搜尋，請再試一次。 / Search could not load. Please try again.                   | Failure loading language manifest, search module or result details, not build-error text.             | `"Search is unavailable; please retry."`     |
| `retry`       | 重試 / Retry                                                                            | Retry-button text; retries engine loading without rebuilding an index in the browser.                 | `"Reload"`                                   |
| `more`        | 載入更多 / Load more                                                                    | Loads another batch without changing batch size.                                                      | `"More results"`                             |
| `results`     | 找到 {count} 筆結果 / {count} results                                                   | Found-result count. Preserve literal {count}; first occurrence is replaced. Not displayed-card count. | `"{count} articles found"`                   |

Messages render as text, not executable HTML. Empty strings replace labels without hiding controls and may harm accessible naming. {count} is not appended automatically to custom results text; retain it once to show the number.

### Mergeable example

[Where to edit settings](/en/blog/config-reference/#settings-files)

```ts
theme: { search: { enabled: true } },
i18n: {
  locales: {
    en: {
      messages: {
        search: {
          label: 'Search articles',
          placeholder: 'Enter article keywords',
          results: 'Found {count} articles',
          empty: 'No matching articles found.',
        },
      },
    },
  },
},
```

<a id="language-and-loading"></a>

## Language, resource loading and results

- Build output pagefind/ includes language manifest anglefeint.json and Pagefind modules. The dialog loads the index only for a nonempty query.
- Resource paths include Astro BASE_URL. Missing pagefind/, HTML-only deployment or resource URLs rewritten to HTML can fail loading. There is no public index-path setting.
- The client compares document html lang with the manifest case-insensitively. Missing current-language indexes yield no results, not fallback English search. Effective page language, not message fallback, chooses articles.
- Input debounces about 200ms. IME composition waits until completion; form submission can search immediately. Empty terms do not search. Timing is not configurable or an AI request.
- Each batch loads at most eight result details, then “more.” No pageSize option. The count is total matches, not current batch size. Only same-origin result links survive; excerpts retain text/mark highlights rather than arbitrary article HTML.
- Pagefind determines order. No theme ranking/recommendation parameters exist; message fallback does not add another language's articles.

See [language metadata](/en/blog/config-languages/#meta). Search messages change UI, not content generation or index languages.

<a id="preview"></a>

## Local search preview

Dev uses the last built index. Run `npm run build` after changing content.

After preparing content, run locally:

```bash
npm run build
npm run preview
```

preview serves build output. Rebuild after editing posts, language metadata, inclusion switches or site paths to test a new index. Deploy pages and pagefind together. Editing in dev does not update production indexes.

With no indexable articles, an identifiable empty language manifest still allows empty-result UI. Indexing failures stop the build rather than silently publishing false success. Retry reloads existing resources; it cannot repair builds or create missing articles in a visitor's browser.

<a id="discovery"></a>

## Settings for other discovery routes

These reuse their original modules' fields/defaults rather than adding search configuration:

| Path or location                                  | Type / default                            | Purpose, limits and example                                                                                              | Reference                                                     |
| ------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| theme.tags.enabled                                | boolean / true                            | Tags and standard tag pages, e.g. theme: { tags: { enabled: false } }; does not delete tags or disable full-text search. | [Tags switch](/en/blog/config-blog-list/#tags-enabled)        |
| Article frontmatter.tags                          | optional string[] / unset                 | Tag archives and labels, e.g. ['Astro', 'Notes']; not current recommendation relevance or a search allowlist.            | [Article fields](/en/blog/config-article/#frontmatter)        |
| `i18n.locales.<locale>.messages.blog.related`     | string / built-in language defaults below | Related-post heading, text only; example 'Keep reading'.                                                                 | [Article messages](/en/blog/config-article/#article-messages) |
| `i18n.locales.<locale>.messages.blog.relatedAria` | string / built-in language defaults below | Related-area accessible name; example 'More articles'.                                                                   | [Article messages](/en/blog/config-article/#article-messages) |

Related posts are the latest three current-language posts excluding the current one, not tag/content/canonicalTopic similarity. No relatedCount, related switch or manual recommendation list exists in site.config. With no other posts the area disappears. search: false posts can still be recommended.

| Message                   | Traditional Chinese / English default |
| ------------------------- | ------------------------------------- |
| messages.blog.related     | 相關文章 / Related                    |
| messages.blog.relatedAria | 相關文章 / Related posts              |

<a id="public-outputs"></a>

## RSS, SEO and machine exports are not site search

| Entry                            | Current behavior and relationship                                                                                                                                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/<locale>/rss.xml`              | Per-enabled-language article-summary feed. Title uses the site name, description messages.blog.archiveDescription. Items use title, description, pubDate and public URL. search: false does not exclude them. Not full-text RSS, and no RSS switch exists inside theme.search. |
| Page metadata and search engines | Separate from site-search indexes. search: false adds no noindex and does not disable sitemap or control Internet crawlers.                                                                                                                                                    |
| Public machine-readable text     | Articles/About/Fragments have separate export pipelines independent of Pagefind. See [language context](/en/blog/config-languages/#ai-context). search: false is not a privacy filter.                                                                                         |

Use real site names, domains and feed descriptions. See [deployment](/en/blog/starter-guide-deployment/) for public URLs and [list descriptions](/en/blog/config-blog-list/#archive-messages) for RSS archiveDescription. No site-search result does not mean the content is not public.

Global search, per-article search and all ten messages have consumers. No old search compatibility fields need filling. Unused article canonicalTopic does not become an index category by proximity to search settings; see [article compatibility](/en/blog/config-article/#legacy-frontmatter).

Return to the [reference index](/en/blog/config-reference/).
