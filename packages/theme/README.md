# Anglefeint

[![npm version](https://img.shields.io/npm/v/%40anglefeint%2Fastro-theme)](https://www.npmjs.com/package/@anglefeint/astro-theme)
![Node.js 22.23.4 or newer](https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white)
![Eight languages](https://img.shields.io/badge/i18n-8%20languages-0A7EA4)
![MIT license](https://img.shields.io/badge/License-MIT-2EA043)

Build a multilingual Astro blog with six visual styles, from a Matrix-inspired home page to a rain-soaked harbor. Write in Markdown or MDX, publish short Fragments and curate DL Data collections.

[Live demo](https://demo.anglefeint.com/) · [Tutorials](https://demo.anglefeint.com/en/blog/start-here/) · [Configuration](https://demo.anglefeint.com/en/blog/config-reference/) · [GitHub](https://github.com/anglefeint/astro-theme-anglefeint)

[![Matrix home page](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/public/images/theme-previews/promo-overview.jpg)](https://demo.anglefeint.com/en/)

- **Eight languages** are enabled by default. Choose which ones to keep and search published posts with built-in full-text search.
- **AI-readable exports** include `llms.txt` and Markdown versions of articles.
- **Connected scenes** let readers move between the [blog archive](https://demo.anglefeint.com/en/blog/) and [tag directory](https://demo.anglefeint.com/en/tags/). Small screens and reduced-motion users get static backgrounds without downloading the animated scenes.

![Harbor blog archive and five-screen tag directory](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/public/images/theme-previews/promo-cyberpunk.jpg)

## Start a blog

Use **Node.js 22.23.4 or newer**. Choose **Yes** when Astro asks to install dependencies.

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Edit `src/settings/site.ts` to set your site name, author and public URL. Choose languages in `src/settings/locales/` and enable optional features in `src/settings/theme.ts`. The starter includes guidance for coding assistants in `AGENTS.md`.

## Publish

Choose one command per row. Enable `theme.fragments.enabled` before publishing Fragments.

| Create   | All enabled languages       | English only                             |
| -------- | --------------------------- | ---------------------------------------- |
| Article  | `npm run new-post -- hello` | `npm run new-post -- hello --locales en` |
| Fragment | `npm run new-fragment`      | `npm run new-fragment -- --locales en`   |

Both commands create one file per language without translating the text. If you set `ANGLEFEINT_LOCALES`, it supplies the language list when you omit `--locales`. Fragment files created together share an ID. Running the command again creates a new Fragment.

For the English article, edit `src/content/blog/en/hello.md` and visit `/en/blog/hello/`. Review every generated file before publishing. Future dates and `draft: true` do not hide posts.

| Task                                   | Command                                      |
| -------------------------------------- | -------------------------------------------- |
| Create a custom page                   | `npm run new-page -- projects --theme cyber` |
| Check and build locally                | `npm run doctor`                             |
| Preview the built site and test search | `npm run preview`                            |

Set your host's build command to `npm run build` and publish the entire `dist/` directory at the domain root. Include hidden directories such as `.well-known/` for discovery files.

## Upgrade a starter

**Breaking change.** The theme and Starter no longer include Simplified Chinese by default. Traditional Chinese (`zh-hant`) remains available. To add Simplified Chinese, provide your own translations and register `zh` in `src/settings/locales/index.ts`. See the [migration guide](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md#simplified-chinese).

Save your work and stop local servers. Run the compatibility check first.

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

The upgrader supports standalone schema-1 projects using npm, pnpm, Yarn 1, Yarn 4 with `node_modules`, or Bun with `bun.lock`. Keep one lockfile. It backs up dependency files and selected default covers, refreshes only unchanged official originals and runs the project checks. Use `upgrade --check` to preview cover updates. Keep a separate backup of your content and settings.

If interrupted, preview recovery with `npx @anglefeint/astro-theme@latest upgrade --recover`. For migration steps and version-specific changes see the [upgrade guide](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) and [releases](https://github.com/anglefeint/astro-theme-anglefeint/releases).

## Night Express

Open Help from the header menu or the train in the blog archive. See the [configuration guide](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/docs/CONFIGURATION.md#night-express) for station names, translated descriptions and custom SVG icons.

## Integrate with an existing Astro project

Install the package in a project using Astro `^7.4.7`.

```bash
npm install @anglefeint/astro-theme
```

Create `src/site.config.ts` and export your settings.

```ts
import { defineThemeConfig } from '@anglefeint/astro-theme/config';

export const THEME_CONFIG = defineThemeConfig({
  site: { title: 'My Blog', author: 'Your Name', url: 'https://example.com' },
});
```

Register the theme in `astro.config.mjs`. It supplies the standard routes. Check for conflicts with existing pages.

```js
import { defineConfig } from 'astro/config';
import anglefeint from '@anglefeint/astro-theme/integration';
import { THEME_CONFIG } from './src/site.config';

export default defineConfig({ integrations: [anglefeint(THEME_CONFIG)] });
```

Expose the theme collections in `src/content.config.ts`.

```ts
export { collections } from '@anglefeint/astro-theme/content-schema';
```

Compare your [TypeScript settings](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/tsconfig.json) and [project scripts](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/package.json) with the starter. Installing the package alone does not create starter scripts. To create an article with the installed CLI, run `npx anglefeint-new-post hello --locales en`.
