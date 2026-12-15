[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/zh-hant/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint — Matrix / Cyberpunk / Hacker / AI" width="1600" />
  </a>
</p>

<p align="center">為人類讀者與 AI 智慧代理打造，具有多種電影氛圍的 Astro 個人內容發佈主題。</p>

自動生成 `llms.txt`、多語言索引、全文合集與文章 Markdown，方便 AI Agent 讀取和引用內容，支援 GEO（生成式引擎最佳化）。

**ARD** 為每個可用模組提供一份 `SKILL.md` 指南。在支援 **WebMCP** 的瀏覽器中，AI 助手可以搜尋全站、列出碎片並探索 DL Data。

<p align="center">
  <a href="https://demo.anglefeint.com/">線上展示</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">程式碼儲存庫</a>
</p>

<p align="center">
  <a href="#ai-assistant">AI 助手</a> · <a href="#installation">安裝</a> · <a href="#setup">網站設定</a> · <a href="#writing">寫文章</a> · <a href="#upgrade">升級</a> · <a href="#deployment">建置與部署</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[入門目錄](https://demo.anglefeint.com/zh-hant/blog/start-here/) · [設定參考](https://demo.anglefeint.com/zh-hant/blog/config-reference/)

<a id="ai-assistant"></a>

## 用 AI 助手協作

使用 AI 助手建立部落格時，請先讓它閱讀新專案中的 [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md)。

<a id="installation"></a>

## 1. 安裝並啟動

需要 **Node.js 22.12.0 或更新版本**，模板基于 **Astro 7.4.7+**。在準備存放部落格的目錄執行：

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

安裝精靈詢問是否安裝相依套件時選 **Yes**，啟動後開啟終端機顯示的網址。若略過安裝，請在啟動前執行 `npm install`。範本已內建 AI 指引，因此使用 `--no-ai` 略過通用指引。

<a id="setup"></a>

## 2. 首次設定：換成自己的資訊

開啟 `src/settings/site.ts`，修改現有的 `site` 物件，保留其他欄位與匯入。舊版單檔專案可直接修改 `src/site.config.ts`。新範本預設啟用兩項 AI 功能。舊專案可依需求加入範例中的兩個開關。

```ts
export const site = {
  title: '我的部落格',
  author: '你的名字',
  description: '記錄專案、閱讀和生活。',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` 是正式網站的公開地址，不是本機 dev 地址。部署環境中的 `PUBLIC_SITE_URL` 會覆寫它；改了設定卻仍使用舊網域時，先檢查這一項。

預設語言為英文，初始啟用九種語言。在 `src/settings/locales/` 選擇發佈語言，在 `src/settings/theme.ts` 調整功能開關。

[安裝與首次設定](https://demo.anglefeint.com/zh-hant/blog/starter-guide-1-configure-your-site/) · [選擇語言和首頁地址](https://demo.anglefeint.com/zh-hant/blog/starter-guide-languages/) · [網站與公共介面](https://demo.anglefeint.com/zh-hant/blog/config-site-chrome/) · [首頁](https://demo.anglefeint.com/zh-hant/blog/config-home/)

<a id="writing"></a>

## 3. 寫第一篇文章

```bash
npm run new-post -- my-first-post --locales zh-hant
```

編輯 `src/content/blog/zh-hant/my-first-post.md`，開啟 `/zh-hant/blog/my-first-post/` 查看文章。繁中與英文可用 `--locales zh-hant,en`。預設會為所有啟用的語言建立檔案，內文需自行翻譯。

```md
---
title: '我的第一篇文章'
description: '記錄這次開始寫部落格的想法。'
pubDate: '2026-11-13'
---

在這裡開始撰寫內文。
```

**目前沒有草稿或未來日期自動隱藏功能。** 生成的各語言範本也會隨建置公開，發佈前應完成需要的內容，並將未準備公開的檔案移出內容集合。`draft: true` 和 `search: false` 都不能讓內容變成私密文章。

[寫第一篇文章](https://demo.anglefeint.com/zh-hant/blog/starter-guide-2-languages-and-routing/) · [添加圖片](https://demo.anglefeint.com/zh-hant/blog/starter-guide-images/) · [文章詳情與 frontmatter](https://demo.anglefeint.com/zh-hant/blog/config-article/)

## 4. 發佈一條碎片

碎片預設關閉。先在 `src/settings/theme.ts` 中將 `fragments.enabled` 設為 `true`，再建立一則碎片。

```bash
npm run new-fragment -- --locales zh-hant
```

在 `src/content/fragments/zh-hant/` 編輯檔案，保留產生的八碼 ID。再次執行命令會建立另一則碎片。

[發佈一條碎片](https://demo.anglefeint.com/zh-hant/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/zh-hant/blog/config-fragments/)

## 5. 建立自訂頁面

```bash
npm run new-page -- projects
```

生成 `src/pages/[lang]/projects.astro`，預設使用 `base` 主題。打開這個檔案修改內容，然後訪問 `/<語言>/projects/`，例如 `/en/projects/`；一個檔案為所有啟用語言生成頁面，不會自動翻譯內容，也不會自動添加導覽入口。

需要指定視覺風格時可添加 `--theme`，選用 `base`、`matrix`、`cyber`、`hacker`、`ai`；例如 `npm run new-page -- portfolio --theme cyber` 建立另一個 Cyberpunk 頁面。

[頁面自訂教學](https://demo.anglefeint.com/zh-hant/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. 圖片與分享預覽

文章內文使用一般 Markdown 圖片；例如把 `photo.jpg` 放在文章旁邊，寫 `![圖片描述](./photo.jpg)`。封面在 frontmatter 中設定 `heroImage: ./cover.jpg`，先放好對應檔案；public 圖片網址不帶 public 前綴。

請提交圖片原檔。開發與建置時會自動為封面和支援的本機碎片圖片產生多種尺寸。

主題會為本機的 `ogImage` 和 `site.ogImage` 另行產生 1200×630 JPEG 分享圖。原圖保持不變，HTTPS 外部連結沿用原網址。

[圖片教學](https://demo.anglefeint.com/zh-hant/blog/starter-guide-images/)

<a id="reference"></a>

## 依需求要設定功能

| 想做什麼                             | 設定字典                                                                                                                                                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 調整首頁、網站資訊、導覽、社交和頁尾 | [首頁](https://demo.anglefeint.com/zh-hant/blog/config-home/)、[網站與公共介面](https://demo.anglefeint.com/zh-hant/blog/config-site-chrome/)                                                             |
| 改列表條數、標籤和分頁               | [Blog List 與標籤列表](https://demo.anglefeint.com/zh-hant/blog/config-blog-list/)                                                                                                                        |
| 改文章目錄、數學、OUTPUT 或搜尋收錄  | [文章詳情](https://demo.anglefeint.com/zh-hant/blog/config-article/)、[搜尋與內容發現](https://demo.anglefeint.com/zh-hant/blog/config-search/)                                                           |
| 設定 About、終端機或 Decoder         | [About](https://demo.anglefeint.com/zh-hant/blog/config-about/)、[終端機](https://demo.anglefeint.com/zh-hant/blog/config-terminal/)、[Decoder](https://demo.anglefeint.com/zh-hant/blog/config-decoder/) |
| 開啟音樂或評論                       | [音樂](https://demo.anglefeint.com/zh-hant/blog/config-music/)、[Giscus 與多語言討論共享](https://demo.anglefeint.com/zh-hant/blog/config-comments/)                                                      |
| 調整語言、統計或公開文本補充         | [語言與回退](https://demo.anglefeint.com/zh-hant/blog/config-languages/)、[GA4 與 AI 補充](https://demo.anglefeint.com/zh-hant/blog/config-analytics-ai/)                                                 |

### DL Data

新版範本提供四個可編輯的專題，共 45 份資料。一般升級會保留原有資料，不會自動匯入範例。每個專題的資料、檢視與翻譯都在 `src/settings/dl-data/` 下的同一份 JSON 檔案中。在 `src/settings/dl-data.ts` 匯入檔案，依 `topics` 陣列順序排列。缺少翻譯時顯示原文。

升級至支援 JSON 專題的版本後，可先預覽再選擇匯入。既有檔案會略過。完成後重新啟動開發伺服器。

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

<a id="upgrade"></a>

## 7. 升級已有部落格

先保存自己的改動，例如提交到 Git；停止開發服務和 preview，在原專案根目錄先檢查相容性，再執行升級：

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

0.47.0 升級工具支援獨立的 schema 1 專案，可使用 npm、pnpm、Yarn 1、Yarn 4（`node_modules`）或 Bun（`bun.lock`，以 Node.js 執行）。只保留對應的一個鎖定檔。`--check` 僅預檢。升級中斷後，請先儲存後續變更，預覽還原內容再確認。

`npx @anglefeint/astro-theme@latest upgrade --recover`

升級工具更新主題相依並執行 doctor，保留文章、個人設定、音樂、圖片和自訂頁面。它會將兩個相依檔案備份到 `.anglefeint/backups/`；這不是整站備份。安裝或檢查失敗時會還原相依檔案並嘗試重裝舊相依；失敗後不要部署遺留的 `dist/`。

0.27 之前的複製式舊範本需要另建 starter、保留舊專案並遷移個人內容與資源，不支援直接原地升級。不要複製舊標準路由或介接器實現。

[已有專案如何升級](https://demo.anglefeint.com/zh-hant/blog/starter-guide-1-configure-your-site/) · [升級指南](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [版本記錄](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. 檢查、預覽和第一次部署

`npm run doctor` 會檢查並建置網站，再用 preview 在本機預覽。啟用搜尋、ARD 或 WebMCP 後，請在建置完成的網站上驗證。

```bash
npm run doctor
npm run preview
```

首次部署到靜態託管平臺時：

1. 將 `site.url` 或 `PUBLIC_SITE_URL` 設定為正式地址，提交源內容、圖片原圖及生成檔案。
2. 託管平臺建置指令設定為 `npm run build`，發佈目錄設定為 `dist`；本機手動上傳時，上傳已成功建置的 **整個 dist 內容**。
3. 保留 `_astro/`、`_agents/`、`.well-known/`、`pagefind/`、`_social/`、公開文本等生成產物，不要只上傳 HTML。
4. 使用網域根部署，並支援目錄 index 路由；任意子路徑部署仍需額外調整，不能只設定 Astro base 就認為整站都已支援。
5. 按託管平臺完成網域和 HTTPS 綁定，再檢查首頁、文章、語言入口、圖片和搜尋。

[把部落格發佈到自己的網域](https://demo.anglefeint.com/zh-hant/blog/starter-guide-deployment/)

## 授權條款

本主題采用 [MIT License](LICENSE)。

## 主題風格

Anglefeint 是一個為個人部落格製作的 Astro 主題，每個頁面都有自己的風格：

| 頁面        | 風格               |
| ----------- | ------------------ |
| 首頁        | Matrix             |
| 部落格列表  | Cyberpunk          |
| 文章詳情    | AI                 |
| About       | Hacker             |
| Decoder Lab | Cypherpunk         |
| Fragments   | 星海爭霸：怒火燎原 |

如果你也喜歡這些風格，歡迎使用 Anglefeint 建立自己的部落格。 即使你還不熟悉這些氛圍，也歡迎來體驗，相信你會喜歡。

## 預覽

![Anglefeint — Four cinematic worlds](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Cyberpunk Cards and List](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Hacker About and Decoder Lab](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — AI reading and GEO](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### 分享預覽

![Anglefeint 預設分享圖片](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>頁面擷圖</summary>

| 首頁                                                           | 部落格列表                                                                |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog Cards preview](public/images/theme-previews/preview-blog-list.jpg) |

| Blog · 列表模式                                                            |
| -------------------------------------------------------------------------- |
| ![Blog List view](public/images/theme-previews/preview-blog-list-mode.jpg) |

| 文章頁                                                                   |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| 部落格分頁                                                                   | 文章相關推薦                                                                |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![部落格分頁](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![文章相關推薦](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · 密碼朋克資源                                                           |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · 星海爭霸：怒火燎原                                           |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
