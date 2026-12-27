[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/zh-hant/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — 一款輕量的 Astro 部落格主題，六種沉浸式風格。</strong></p>

<p align="center">Matrix 程式碼雨 · 賽博龐克 · 駭客終端機 · AI 介面 · 密碼龐克 · 星海爭霸</p>

<p align="center">原生支援 llms.txt、GEO、ARD 和 WebMCP，讓 AI 爬蟲更容易找到並擷取文章全文，讓 AI 搜尋更容易引用你的原文。</p>

<p align="center">
  <a href="https://demo.anglefeint.com/">線上展示</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">程式碼儲存庫</a>
</p>

<p align="center">
  <a href="#installation">安裝</a> · <a href="#ai-assistant">AI 助手</a> · <a href="#setup">網站設定</a> · <a href="#writing">寫文章</a> · <a href="#upgrade">升級</a> · <a href="#deployment">建置與部署</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[入門目錄](https://demo.anglefeint.com/zh-hant/blog/start-here/) · [設定參考](https://demo.anglefeint.com/zh-hant/blog/config-reference/)

<a id="installation"></a>

## 1. 安裝並啟動

需要 **Node.js 22.23.4+**。在存放部落格專案的目錄執行：

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

安裝精靈詢問是否安裝相依套件時選 **Yes**，啟動後開啟終端機顯示的網址。若略過安裝，請在啟動前執行 `npm install`。範本已內建 AI 指引，因此使用 `--no-ai` 略過通用指引。

<a id="ai-assistant"></a>
使用 AI 助手建立部落格時，請先讓它閱讀新專案中的 [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md)。

<a id="setup"></a>

## 2. 首次設定：換成自己的資訊

在 `src/settings/site.ts` 中修改現有的 `site` 物件。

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

### 修改首頁介紹

首頁標題下方的文字由各語言的 `site.hero` 控制，與網站描述 `site.description` 分開設定。在 `src/settings/locales/zh-hant.ts` 中，將下列 `site` 欄位加入現有的語言物件，並保留其他設定。

```ts
export const zhHant = {
  site: { hero: '這裡記錄我的專案、閱讀與生活。' },
} satisfies LocaleConfigInput;
```

### 切換預設語言

在 `src/settings/locales/index.ts` 的 `i18n` 物件中，將範例註解整行替換為下列設定，即可將繁體中文設為預設語言。

`defaultLocale: 'zh-hant',`

其他語言仍會啟用。若要停用英文，請在 `src/settings/locales/en.ts` 將 `en` 的空物件 `{}` 改為 `{ meta: { enabled: false } }`。其他不需要的語言也可以逐一停用。預設語言一律啟用。

### 清理範例文章

在 `src/content/blog/` 的各語言目錄中，將內附的 `starter-guide-*.md` 和 `config-*.md` 移到專案外。若只想保留歡迎文章，請留下 `welcome-to-anglefeint.md`。若想從空白部落格開始，也把它移走。請保留自己的文章。若保留歡迎文章，請將文中的本機教學連結改為[線上教學](https://demo.anglefeint.com/zh-hant/blog/start-here/)。

[安裝與首次設定](https://demo.anglefeint.com/zh-hant/blog/starter-guide-1-configure-your-site/) · [選擇語言和首頁地址](https://demo.anglefeint.com/zh-hant/blog/starter-guide-languages/) · [網站與公共介面](https://demo.anglefeint.com/zh-hant/blog/config-site-chrome/) · [首頁](https://demo.anglefeint.com/zh-hant/blog/config-home/)

<a id="writing"></a>

## 3. 寫第一篇文章

以下兩個指令擇一執行。第一個依啟用的語言建立檔案，初始設定會建立 9 份，只啟用繁體中文時則建立 1 份。第二個直接指定繁體中文。

```bash
npm run new-post -- my-first-post
```

**或只建立繁體中文版本**

```bash
npm run new-post -- my-first-post --locales zh-hant
```

編輯 `src/content/blog/zh-hant/my-first-post.md`，開啟 `/zh-hant/blog/my-first-post/` 查看文章。繁中與英文可用 `--locales zh-hant,en`。

文章和碎片都需要自行翻譯。如果設定了環境變數 `ANGLEFEINT_LOCALES`，兩個指令在省略 `--locales` 時都會使用該變數指定的語言。

`new-post` 會將 `pubDate` 設為執行指令時電腦的本機日期。保留這個日期，依下例修改 `title` 和 `description`，再於第二個 `---` 下方撰寫內文。

```yaml
title: '我的第一篇文章'
description: '記錄這次開始寫部落格的想法。'
```

**目前沒有草稿或未來日期自動隱藏功能。** 生成的各語言範本也會隨建置公開，發佈前應完成需要的內容，並將未準備公開的檔案移出內容集合。`draft: true` 和 `search: false` 都不能讓內容變成私密文章。

[寫第一篇文章](https://demo.anglefeint.com/zh-hant/blog/starter-guide-2-languages-and-routing/) · [添加圖片](https://demo.anglefeint.com/zh-hant/blog/starter-guide-images/) · [文章詳情與 frontmatter](https://demo.anglefeint.com/zh-hant/blog/config-article/)

## 4. 發佈一條碎片

碎片預設關閉。先在 `src/settings/theme.ts` 中將 `fragments.enabled` 設為 `true`，再建立一則碎片。

**所有已啟用的語言（預設建立 9 份檔案）**

```bash
npm run new-fragment
```

**或只建立繁體中文版本**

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

在 `src/settings/dl-data.ts` 中，從 `@anglefeint/astro-theme/data/*.json` 匯入的官方專題會隨佈景主題升級而更新。自訂專題放在 `src/settings/dl-data/`。選單順序由 `topics` 決定。

<a id="upgrade"></a>

## 7. 升級已有部落格

儲存變更並停止本機服務，先檢查相容性再升級。

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

請另行備份網站。`.anglefeint/backups/` 會備份相依檔案及待更新的預設封面原圖。升級會保留你修改過的圖片，也不會補回已刪除的圖片。升級中斷時，先預覽復原方案。

`npx @anglefeint/astro-theme@latest upgrade --recover`

[升級指南](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [版本記錄](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. 檢查、預覽和第一次部署

`npm run doctor` 會檢查並建置網站，再用 preview 在本機預覽。啟用搜尋、ARD 或 WebMCP 後，請在建置完成的網站上驗證。

```bash
npm run doctor
npm run preview
```

1. 將 `site.url` 或 `PUBLIC_SITE_URL` 設定為正式地址，提交源內容、圖片原圖及生成檔案。
2. 託管平臺建置指令設定為 `npm run build`，發佈目錄設定為 `dist`；本機手動上傳時，上傳已成功建置的 **整個 dist 內容**。

3. 使用網域根部署，並支援目錄 index 路由；任意子路徑部署仍需額外調整，不能只設定 Astro base 就認為整站都已支援。
4. 按託管平臺完成網域和 HTTPS 綁定，再檢查首頁、文章、語言入口、圖片和搜尋。

[把部落格發佈到自己的網域](https://demo.anglefeint.com/zh-hant/blog/starter-guide-deployment/)

## 授權條款

本主題采用 [MIT License](LICENSE)。

## 主題風格

| 頁面        | 風格               |
| ----------- | ------------------ |
| 首頁        | Matrix             |
| 部落格列表  | Cyberpunk          |
| 文章詳情    | AI                 |
| About       | Hacker             |
| Help        | Night Express      |
| Decoder Lab | Cypherpunk         |
| Fragments   | 星海爭霸：怒火燎原 |

## 預覽

**[部落格列表](https://demo.anglefeint.com/zh-hant/blog/) · [標籤目錄](https://demo.anglefeint.com/zh-hant/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### 分享預覽

![Anglefeint 預設分享圖片](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>頁面擷圖</summary>

| 首頁                                                           | 部落格列表                                                        |
| -------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![部落格列表](public/images/theme-previews/preview-blog-list.jpg) |

| 標籤目錄                                                   |
| ---------------------------------------------------------- |
| ![標籤目錄](public/images/theme-previews/preview-tags.jpg) |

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
