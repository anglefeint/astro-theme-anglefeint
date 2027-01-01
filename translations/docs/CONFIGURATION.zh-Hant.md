# 配置你的網站

在下表對應的文件中修改設置。省略的字段由 `defineThemeConfig` 統一應用[主題包默認值](../../packages/theme/src/project/defaults.ts)。例如，`theme.blogPageSize` 控制博客列表、標籤篩選結果和單個標籤歸檔每頁的文章數。標籤目錄展示全部標籤。刪除該字段後，站點會跟隨主題的默認值。演示站單獨設置了分頁數量。

| 文件                               | 修改內容                                         |
| ---------------------------------- | ------------------------------------------------ |
| `src/settings/site.ts`             | 網站名稱、作者、正式域名、介紹、分享圖和統計     |
| `src/settings/theme.ts`            | 功能開關、分頁、評論、首頁控制和公共 Footer      |
| `src/settings/social.ts`           | 公共 Header/Footer 的社交鏈接                    |
| `src/settings/music.ts`            | 音樂開關和播放列表                               |
| `src/settings/dl-data.ts`          | DL Data 開關、專題導入順序和初始專題             |
| `src/settings/dl-data/*.json`      | 可選的本地專題、資料、翻譯、圖譜和關係           |
| `src/settings/help.ts`             | Help 站名、功能順序、鏈接和圖標                  |
| `src/settings/locales/index.ts`    | 默認語言、路由及明確的語言導入                   |
| `src/settings/locales/<code>.json` | 對應語言的元數據、首頁、About 和可選界面文案覆蓋 |
| `src/site.config.ts`               | 組裝模塊，統一應用一次主題包默認值               |

在 `src/settings/site.ts` 的 `site` 對象裡取消以下字段的註釋並修改內容。保留其他設置和 `analytics` 導出。

```ts
title: '我的博客',
author: '你的名字',
url: 'https://your-domain.example',
description: '記錄項目、閱讀和生活。',
```

只寫要覆蓋的字段。對象按字段合併，數組整體替換，添加歌曲或社交鏈接時請保留原有條目。設置模塊可導入 TypeScript、JavaScript 或 JSON 文件。只在 `src/site.config.ts` 調用 `defineThemeConfig`，避免從設置模塊反向導入入口。

將 `defaultLocale` 設為已註冊的語言代碼。 `src/settings/locales/index.ts` 中的 `locales` 決定發佈哪些語言及菜單順序。移除某個鍵即可下線該語言，保留 JSON 和文章可隨時恢復。 添加法語時，把 en.json 複製為 fr.json，修改元數據並翻譯文案。導入 fr 並加入 `locales`。缺少的字段由主題或回退語言補齊。

Starter 默認導入四個[官方專題](#dl-data-導入)，隨主題包更新。依賴升級會保留站點配置、設置模塊和個人 JSON 文件。

## Night Express 夜行列車

關閉 About 不影響 Help。舊站點如曾自定義鍵盤統計，請將各語言的 `about.modals.help` 下的 `statsLabel`、`typedPrefix`、`typedSuffix` 移到 `about.modals.keyboard`，刪除舊彈窗標題和 `about.sidebar.help`。省略字段會繼承默認值，空字符串會留空。

懸停、點擊圖標或使用方向鍵切換說明。行駛途中列車繼續前進，停站時鼠標懸停在功能指南上或鍵盤焦點位於其中會暫停倒計時，離開後繼續剩餘時間。每站記住最後選中的功能，鼠標移開後仍保持高亮。沒有啟用任何功能的站點會自動隱藏。About 終端的 `help` 命令仍可查看終端命令。

點擊 **Frontier → 幫助**，列車會停在當前頁面對應的站點。博客列表與標籤頁共用 Blog 站，文章對應 Article 站，DL Data 記錄對應 DL Data 站（`#data`）。首頁和沒有對應站點的頁面從 Home 站出發。博客列表左側箭頭和駛過的列車指向 `/<locale>/help/#blog`，關於頁工具欄的幫助指向 `/<locale>/help/#about`。用 `messages.help.menu` 設置菜單名稱，用 `messages.help.board` 設置上車提示。主題默認提供 `/<locale>/help/`。在 `src/settings/theme.ts` 中將 `theme.enableHelpPage` 設為 `false` 即可關閉導覽和所有入口。列車跳過已關閉的功能，當前語言沒有文章時也跳過 Article。AI Reading 打開站點配置地址下對應語言的索引，該索引在構建時生成。

在 `src/settings/help.ts` 中按需修改導出的對象。舊項目可在 `src/site.config.ts` 導入該模塊，把 `help` 傳給 `defineThemeConfig`。`features` 覆蓋已有功能的 `title`、`description`、`href` 或 `icon`。`extra` 用新 ID 增加功能，鏈接可省略。`order` 指定排在前面的功能，其他功能保留原順序。已關閉的功能仍然隱藏。

`help.dwellSeconds` 設置默認停站秒數（默認 6 秒），單站可用 `help.stations.about.dwellSeconds` 等配置覆蓋，設為 0 即刻發車。進入導覽、選擇站點和停靠模式下到站都會開始倒計時。倍速隻影響行駛。[演示站配置](../../src/settings/help.ts) 為五個站點單獨設置了停站時間，新站點各站默認停留 6 秒。手動暫停或開啟減少動態效果時，需點擊播放。終點停車後可點擊重播。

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

在各語言的 `src/settings/locales/<code>.json` 裡，`messages.help.stations.about.name` 和 `messages.help.stations.about.features.photos.title` 等字段優先於共用配置。也可覆蓋 `description` 和 `href`。頁面標題、列車名、目的地、播放器和操作提示分別用 `messages.help` 下的 `pageTitle`、`brand`、`destination`、`player` 和對應操作字段（如 `full`）。

`controls` 支持內置圖標名或 SVG 路徑，默認座標系為 `0 0 24 24`。可用鍵為 `train`, `express`, `local`, `fullscreen`, `exit`, `external`, `cruise`, `speed`, `play`, `pause`, `replay`, `music`, `volume`, `muted`, `prev`, `next`, `queue`.

## 分享圖

長文和碎片詳情頁默認自動生成分享卡片。設置 `theme.footer.showCredits` 為 `false` 可同時隱藏頁腳和自動卡片上的主題署名。正文插圖不會設置 `ogImage`。需要自定義時，在文件頭寫 `ogImage: /images/share.jpg`（對應 `public/images/share.jpg`），也可以使用相對路徑 `./share.jpg` 或 HTTPS 直鏈。`site.ogImage` 僅作站點後備圖。帶錨點的列表鏈接使用列表分享圖。

本地自定義圖（含 `site.ogImage`）會在 `/_social/custom/` 下生成獨立的 1200×630 JPEG。即使關閉自動文字卡片，也會處理顯式指定的圖片。原圖保持不變，畫面完整居中，比例不匹配時以模糊背景填充。動圖只取第一幀。JPEG 質量從 85 開始，按需降低，目標不超過 500 KB。相同內容複用緩存。部署時請包含完整構建產物。外部 HTTPS 圖片保持直鏈，構建時不聯網下載。

## 全站搜索

要讓搜索只收錄文章，在 `src/settings/theme.ts` 的 `theme` 對象中添加或修改 `search`。

```ts
search: {
  sources: { fragments: false, dlData: false },
},
```

來源開關同時影響頁頭、DL Data 終端和 WebMCP。單篇文章設置 `search: false` 後仍會排除。碎片只收錄詳情頁，DL Data 只收錄公開在列的資料，瀏覽器中的私人資料不會進入索引。關閉收錄後，原有公開鏈接仍能訪問。

修改後運行 `npm run build`。開發服務讀取最近一次構建的索引。部署時請一起上傳同一版本的 HTML 和 `pagefind/`。

## 文本響應頭與 AI 可讀性診斷

以下可選字段放在已有的 `site` 對象中。示例為默認值。部署完整構建產物，包括 `dist/_headers`。若平臺統一管理編碼，可將 `hosting.utf8` 設為 false。終端 noindex 規則仍然生效。用戶自行設置或移除的 Content-Type 優先。

```ts
hosting: { utf8: true },
aiDiagnostics: { samplePerLocale: 1, timeoutMs: 10000 },
```

以下命令檢查本地構建產物。默認每種語言抽查一份文檔，使用 `--full` 檢查索引中的全部文檔。

```bash
npm run build
npx astro-theme doctor ai
npx astro-theme doctor ai --json
npx astro-theme doctor ai --full --json
```

僅在需要向已部署站點發送請求時運行以下命令。

```bash
npx astro-theme doctor ai --live
npx astro-theme doctor ai --live --full --json
```

本地診斷讀取 `dist/_headers`，無法確認託管平臺是否應用規則。只有 `--live` 才會訪問配置的生產站點，`PUBLIC_SITE_URL` 優先於 `site.url`。請求逐個執行，不發送 Cookie，不執行網頁腳本，拒絕重定向、跨站請求及超過 16 MiB 的資源。抽樣和全量模式默認最多讀取 150 和 3,000 個資源，可通過 `site.aiDiagnostics.maxRequests` 覆蓋。各項限制均使用正整數。

診斷覆蓋發現鏈接、robots 與 Sitemap、RSS、ARD 技能、WebMCP 靜態資源、語言和原文鏈接、Markdown 與全文一致性。無法據此確認瀏覽器工具實際運行情況或商業搜索平臺收錄狀態。錯誤返回退出碼 1，警告只寫入報告。線上請求可能出現在服務器日誌中。

**首頁診斷規則。** 當 `i18n.routing.defaultLocalePrefix` 為 `'never'` 時，默認語言首頁是 `/`，為 `'always'` 時是 `/<defaultLocale>/`。其他語言始終保留前綴。兩種模式下 RSS 都在 `/<locale>/rss.xml`。即使某種語言沒有導出文檔，也會檢查首頁和 RSS。關閉搜索時，僅有 About 的語言無需 WebMCP 目錄。若有公開文章或已啟用且有公開內容的碎片，仍需檢查目錄。自行維護 ARD 清單時請關閉內置 ARD。

## WebMCP 與智能體資源發現（ARD）

演示站和新 Starter 已在 `src/settings/site.ts` 的 `site` 對象中開啟這兩項。可分別改為 `false` 關閉。省略字段時，主題包默認關閉對應功能。

```ts
webMcp: { enabled: true },
ard: { enabled: true },
```

- **WebMCP** 僅在瀏覽器支持註冊工具時加載模塊。首次查詢內容時才請求當前語言的共享索引。根據已發佈的內容提供 `search_site`（與頁頭、終端共用 Pagefind 全文索引和排序）、`list_articles`、`get_article`（讀取 Markdown）和 `list_fragments`。
- **DL Data** 頁面另提供 `list_collections`、`get_record`、`get_relations` 和 `open_record`。最後一項會在當前標籤頁進入本站公開檔案。工具僅讀取頁面中的公開數據，不查詢瀏覽器中的個人資料庫。
- **ARD** 在 `.well-known/ard.json` 中分別列出 Blog、Fragments 和 DL Data。每項包含按語言排列的頁面鏈接（`metadata`）、示例問題、能力和獨立的 `_agents/<模塊>/SKILL.md` 指南。模塊名分別為 `blog`、`fragments`、`dldata`。關閉 WebMCP 時仍可通過鏈接訪問公開內容。啟用 WebMCP 後，清單和指南還會列出對應的工具名。

Blog 只列出有公開文章和文章列表頁的語言。Fragments 需要開啟 `theme.fragments.enabled` 且有公開碎片。DL Data 需要開啟 `theme.dlData.enabled` 且有公開頁面。關閉 `theme.search.enabled` 會移除 `search_site` 及相關說明。同一開關也會關閉終端搜索和搜索快捷鍵，仍可瀏覽目錄。

依次運行 `npm run build` 和 `npm run preview` 檢查生成的 HTML 和文件。開發模式不生成這些資源。部署時請保留站點基礎路徑下的 `.well-known` 和 `_agents`。已有自定義 ARD 清單的站點請關閉 ARD 開關。

## DL Data 導入

在 `src/settings/dl-data.ts` 中，官方專題從主題包導入，自建專題從本地文件導入。下例假設已創建 [research.json](DL_DATA.zh-Hant.md)。

```ts
import espionage from '@anglefeint/astro-theme/data/communist-espionage.json';
import research from './dl-data/research.json';

export const dlData = { topics: [espionage, research] };
```

已有站點只需把未修改的官方專題改為從包內導入。自行編輯過的專題保留本地導入，每個專題只註冊一次。重新構建後發佈更新。
