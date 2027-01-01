# Astro Themes Listing Draft

## Short Description (EN)

Multi-atmosphere Astro theme: Matrix home, cyberpunk archive, AI-style article pages, and hacker-themed About page.

## 簡短描述 (zh-Hant)

Anglefeint 是一款 Astro 部落格主題，首頁有 Matrix 風格的程式碼雨，文章列表呈現賽博龐克的霓虹雨夜，文章與 About 頁面則分別採用 AI 閱讀介面和駭客終端機風格。

## Long Description (EN)

Anglefeint is a static Astro blog theme with four cinematic atmospheres:

- Home: Matrix-inspired code rain and terminal visuals
- Blog archive: rain-soaked cyberpunk neon, with Cards/List views and browser-local view memory
- Articles: an AI-inspired reading interface
- About: an optional hacker-style profile page

Publish Markdown and MDX articles with built-in mathematical formulas, search, tags, a table of contents, code copying, image previews and automatically generated social cards.

The eight default languages are English, Japanese, Korean, Spanish, Brazilian Portuguese, German, Russian and Traditional Chinese. Configure the languages you need, with localized routes and per-language RSS feeds.

SEO features include sitemap generation, robots.txt, canonical URLs, hreflang links for available article translations, and JSON-LD metadata.

Customize your site identity, social links, About content and feature settings from one configuration file. Music, Giscus comments and Google Analytics 4 are optional.

Create an article: npm run new-post -- my-first-post

Create a page: npm run new-page -- projects --theme hacker

Build once and deploy the generated static files to your hosting provider or web server. No production Node.js server is required. Configure your public site URL before deployment.

## 詳細描述 (zh-Hant)

Anglefeint 是一款純靜態 Astro 部落格主題。首頁採用 Matrix 風格的程式碼雨，文章列表呈現賽博龐克的霓虹雨夜，文章頁提供 AI 風格的閱讀介面，也可啟用駭客終端機風格的 About 頁面。

支援 Markdown 和 MDX 寫作、數學公式、全文搜尋、標籤、文章目錄、程式碼複製、圖片預覽及自動產生分享圖。預設啟用英文、日文、韓文、西班牙文、巴西葡萄牙文、德文、俄文和繁體中文。可自行選擇發佈語言，每種語言都有獨立的網址和 RSS。

內建 sitemap、robots.txt、canonical 和 JSON-LD，並為已發佈的文章譯本提供 hreflang 連結。可自訂網站資訊、社群連結、About 內容和功能開關，也可啟用音樂、Giscus 留言及 GA4。

建立文章：npm run new-post -- my-first-post

建立頁面：npm run new-page -- projects --theme hacker

建置後將靜態檔案部署到託管平台或自己的伺服器即可，無須在伺服器上執行 Node.js。上線前請設定正式網址。

## Key Features (EN)

- Language-specific Pagefind search across articles, Fragments and public DL Data records
- Automatic Markdown article contents and per-language tag directories with paginated archives
- Code-block copy buttons and keyboard-accessible article image previews
- Astro 7 static output
- MD + MDX content collections, with global default-on build-time mathematics
- Automatic article social cards; optional music, Giscus comments and GA4
- Locale routes (`en`, `ja`, `ko`, `es`, `pt-br`, `de`, `ru`, `zh-hant`)
- Route-specific atmosphere system
- Single-entry config via `src/site.config.ts` (site identity, social links, About content, feature toggles)
- Optional About section via `theme.enableAboutPage`
- Sitemap + robots + locale RSS

## 核心特性 (zh-Hant)

- 建置時產生 Pagefind 索引，可搜尋目前語言的文章、碎片和 DL Data 公開資料
- 自動建立 Markdown 文章目錄、各語言的標籤目錄及分頁封存
- 一鍵複製程式碼，支援鍵盤操作的文章圖片預覽
- Astro 7 靜態輸出
- 支援 MD 和 MDX 內容集合，預設於建置時處理數學公式
- 自動產生文章分享圖，可選用音樂、Giscus 留言和 GA4
- 多語言路由（`en`、`ja`、`ko`、`es`、`pt-br`、`de`、`ru`、`zh-hant`）
- 各頁面有獨立的視覺風格
- 透過 `src/site.config.ts` 統一管理網站資訊、社群連結、About 內容和功能開關
- 透過 `theme.enableAboutPage` 啟用 About 頁面
- 內建 sitemap、robots.txt 和多語言 RSS

## Suggested Tags

- blog
- portfolio
- dark
- cyberpunk
- creative
- multilingual
- mdx
- content

## Demo + Setup Links

- Live Demo: `https://demo.anglefeint.com/`
- Repository (HTTPS): `https://github.com/anglefeint/astro-theme-anglefeint`
- Repository (SSH): `git@github.com:anglefeint/astro-theme-anglefeint.git`

## Submission notes

For rich-text listing forms, paste commands as plain text; copied inline-code styling can create low-contrast backgrounds. The examples above are executable commands, not shell alternatives separated by pipes. This file is reusable submission copy, not evidence that the external listing has been updated. Navigation currently has Home, Blog and optional About; do not advertise an arbitrary configurable menu.
