[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/en/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — One lightweight Astro blog theme. Six immersive worlds.</strong></p>

<p align="center">Matrix · Cyberpunk · Hacker · AI · Cypherpunk · StarCraft</p>

<p align="center">Built-in support for llms.txt, GEO, ARD and WebMCP makes it easier for AI crawlers to discover and read your full posts and for AI search engines to cite your work.</p>

<p align="center">
  <a href="https://demo.anglefeint.com/en/">Live demo</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Repository</a>
</p>

<p align="center">
  <a href="#installation">Install</a> · <a href="#ai-assistant">AI assistants</a> · <a href="#setup">Site setup</a> · <a href="#writing">Write</a> · <a href="#upgrade">Upgrade</a> · <a href="#deployment">Build and deploy</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[tutorial index](https://demo.anglefeint.com/en/blog/start-here/) · [configuration reference](https://demo.anglefeint.com/en/blog/config-reference/)

<a id="installation"></a>

## 1. Install and start

With **Node.js 22.23.4+**, run these commands in the parent directory for your blog:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Choose **Yes** to install dependencies, then open the URL printed by the terminal. If you skipped installation, run `npm install` before `npm run dev`. The starter includes its own AI guidance, so the command uses `--no-ai`.

<a id="ai-assistant"></a>
Ask your coding assistant to read the starter’s [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) before editing your blog.

<a id="setup"></a>

## 2. First setup: replace the site information

Edit the existing `site` object in `src/settings/site.ts`.

```ts
export const site = {
  title: 'My Blog',
  author: 'Your Name',
  description: 'Projects, reading, and everyday life.',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` is the public production address, not the local dev URL. Deployment `PUBLIC_SITE_URL` overrides it; check that variable first if an old domain remains after editing.

English is the default and all nine languages are enabled. Set your published languages in `src/settings/locales/`. Feature switches live in `src/settings/theme.ts`.

### Edit the homepage introduction

Each language has its own `site.hero` text below the homepage title. Set it separately from `site.description`. In `src/settings/locales/en.ts`, add `site` to the existing language object as shown below. Keep your other settings.

```ts
export const en = {
  site: { hero: 'I write about my projects, books and everyday life.' },
} satisfies LocaleConfigInput;
```

### Change the default language

To make Simplified Chinese the default, replace the entire example comment inside `i18n` in `src/settings/locales/index.ts` with this line.

`defaultLocale: 'zh',`

Other languages stay enabled. To disable Japanese, replace the empty object `{}` assigned to `ja` in `src/settings/locales/ja.ts` with `{ meta: { enabled: false } }`. Repeat for each language you don’t need. The default language always stays enabled.

### Remove sample posts

In each language folder under `src/content/blog/`, move the bundled `starter-guide-*.md` and `config-*.md` files outside the project. Keep `welcome-to-anglefeint.md` for a single welcome post or move it out too for an empty blog. Keep your own posts. If you keep the welcome post, replace its local tutorial links with the [Online guides](https://demo.anglefeint.com/en/blog/start-here/).

[Installation and first setup](https://demo.anglefeint.com/en/blog/starter-guide-1-configure-your-site/) · [Languages and homepage addresses](https://demo.anglefeint.com/en/blog/starter-guide-languages/) · [Site and shared interface](https://demo.anglefeint.com/en/blog/config-site-chrome/) · [Home](https://demo.anglefeint.com/en/blog/config-home/)

<a id="writing"></a>

## 3. Write your first article

Choose one command. The first creates one file per enabled language (nine on a fresh install, one if only English is enabled). The second explicitly selects English.

```bash
npm run new-post -- my-first-post
```

**Or English only**

```bash
npm run new-post -- my-first-post --locales en
```

Edit `src/content/blog/en/my-first-post.md` and visit `/en/blog/my-first-post/`. Use `--locales en,zh` for two languages.

Neither command translates the content. If you set `ANGLEFEINT_LOCALES`, both commands use that list when you omit `--locales`.

`new-post` sets `pubDate` to the local date on the computer running the command. Keep it, edit `title` and `description` as shown below, then write your post after the second `---`.

```yaml
title: 'My First Post'
description: 'Thoughts on starting this blog.'
```

**Drafts and future dates are not automatically hidden.** Generated language skeletons also become public in builds. Finish intended content and move unpublished files outside content collections before publishing. Neither `draft: true` nor `search: false` makes an article private.

[Write your first article](https://demo.anglefeint.com/en/blog/starter-guide-2-languages-and-routing/) · [Add images](https://demo.anglefeint.com/en/blog/starter-guide-images/) · [Article details and frontmatter](https://demo.anglefeint.com/en/blog/config-article/)

## 4. Publish a fragment

Fragments are off by default. Set `fragments.enabled` to `true` in `src/settings/theme.ts`, then create one entry.

**All enabled languages (9 files by default)**

```bash
npm run new-fragment
```

**Or English only**

```bash
npm run new-fragment -- --locales en
```

Keep the generated eight-character ID when editing files in `src/content/fragments/en/`. Running the command again creates a different entry.

[Publish a fragment](https://demo.anglefeint.com/en/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/en/blog/config-fragments/)

## 5. Create a custom page

```bash
npm run new-page -- projects
```

This creates `src/pages/[lang]/projects.astro`, using the `base` theme by default. Edit its content and visit `/<locale>/projects/`, such as `/en/projects/`. One file generates pages for all enabled languages without translating content or adding navigation automatically.

To choose a visual style, add `--theme`: `base`, `matrix`, `cyber`, `hacker` or `ai`. For example, `npm run new-page -- portfolio --theme cyber` creates another Cyberpunk page.

[Customize pages and features](https://demo.anglefeint.com/en/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. Images and sharing

Article bodies use ordinary Markdown images: place `photo.jpg` beside the article and write `![Image description](./photo.jpg)`. For a cover, set frontmatter `heroImage: ./cover.jpg` after creating the file. Public image URLs omit the public prefix.

Commit the original images. Development and production builds automatically prepare responsive covers and supported local Fragment images.

The theme creates a separate 1200×630 JPEG for local `ogImage` and `site.ogImage` files. It preserves the original and leaves HTTPS links unchanged.

[image tutorial](https://demo.anglefeint.com/en/blog/starter-guide-images/)

<a id="reference"></a>

## Configure features as needed

| Goal                                                   | Configuration reference                                                                                                                                                                      |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home, site information, navigation, socials and footer | [Home](https://demo.anglefeint.com/en/blog/config-home/), [Site and shared interface](https://demo.anglefeint.com/en/blog/config-site-chrome/)                                               |
| List size, tags and pagination                         | [Blog List and tags](https://demo.anglefeint.com/en/blog/config-blog-list/)                                                                                                                  |
| Contents, math, OUTPUT and search inclusion            | [Article details](https://demo.anglefeint.com/en/blog/config-article/), [Search and discovery](https://demo.anglefeint.com/en/blog/config-search/)                                           |
| About, terminal and Decoder                            | [About](https://demo.anglefeint.com/en/blog/config-about/), [Terminal](https://demo.anglefeint.com/en/blog/config-terminal/), [Decoder](https://demo.anglefeint.com/en/blog/config-decoder/) |
| Music and comments                                     | [Music](https://demo.anglefeint.com/en/blog/config-music/), [Giscus and shared discussions](https://demo.anglefeint.com/en/blog/config-comments/)                                            |
| Languages, analytics and public text supplements       | [Languages and fallback](https://demo.anglefeint.com/en/blog/config-languages/), [GA4 and AI context](https://demo.anglefeint.com/en/blog/config-analytics-ai/)                              |

### DL Data

In `src/settings/dl-data.ts`, import official topics from `@anglefeint/astro-theme/data/*.json` to receive updates with the theme. Keep custom topics in `src/settings/dl-data/`. The order in `topics` sets the menu order.

<a id="upgrade"></a>

## 7. Upgrade an existing blog

Save your changes and stop local servers. Check compatibility before upgrading.

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

Back up your site separately. `.anglefeint/backups/` stores dependency files and originals of default covers selected for refresh. Edited and deleted covers stay untouched. If interrupted, preview recovery with

`npx @anglefeint/astro-theme@latest upgrade --recover`

[Upgrade guide](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [Releases](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Check, preview and deploy for the first time

Run `npm run doctor` to check and build, then preview the result locally. Search, ARD and WebMCP are available in the built site when enabled.

```bash
npm run doctor
npm run preview
```

1. Set `site.url` or `PUBLIC_SITE_URL` to the production address. Commit content, image originals and generated files.
2. Set the hosting build command to `npm run build` and output directory to `dist`. For manual uploads, upload **all contents of a successfully built dist**.

3. Deploy at the domain root with directory-index routing. Arbitrary subpaths still require adaptation; setting Astro base alone does not establish full-site support.
4. Bind the domain and HTTPS with your host, then inspect Home, articles, language entries, images and search.

[Publish your blog on your own domain](https://demo.anglefeint.com/en/blog/starter-guide-deployment/)

## License

This theme uses the [MIT License](LICENSE).

## Theme styles

| Page           | Style                |
| -------------- | -------------------- |
| Home           | Matrix               |
| Blog list      | Cyberpunk            |
| Article detail | AI                   |
| About          | Hacker               |
| Help           | Night Express        |
| Decoder Lab    | Cypherpunk           |
| Fragments      | StarCraft: Brood War |

## Previews

**[Blog archive](https://demo.anglefeint.com/en/blog/) · [Tags](https://demo.anglefeint.com/en/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Share preview

![Anglefeint default share image](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Screenshots</summary>

| Home                                                           | Blog archive                                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog archive](public/images/theme-previews/preview-blog-list.jpg) |

| Tags                                                   |
| ------------------------------------------------------ |
| ![Tags](public/images/theme-previews/preview-tags.jpg) |

| Article                                                                  |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| Blog pagination                                                                   | Related articles                                                                |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![Blog pagination](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![Related articles](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · Cypherpunk resources                                                   |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
