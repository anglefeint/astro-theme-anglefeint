# Anglefeint 架構地圖

[English](docs/ARCHITECTURE.md) · [配置指南](translations/docs/CONFIGURATION.zh-Hant.md) · [視覺設計](docs/VISUAL_SYSTEMS.md) · [發佈流程](docs/MAINTAINER_WORKFLOW.md)

## 從需求找到代碼

| 需求           | 入口                                                                             | 繼續追蹤                                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 站點配置       | [統一入口](src/site.config.ts)、[輸入類型](packages/theme/src/project/schema.ts) | [默認值與合併](packages/theme/src/project/defaults.ts) → [運行配置](packages/theme/src/project/config/)                                                                      |
| 路由與多語言   | [集成](packages/theme/src/integration.mjs)                                       | [語言運行時](packages/theme/src/project/i18n/runtime.ts)、[標準路由](packages/theme/src/routes/)、[頁面元信息](packages/theme/src/components/BaseHead.astro)                 |
| 寫作與發佈     | [內容集合](packages/theme/src/content-schema.ts)                                 | [文章路徑](packages/theme/src/utils/article-paths.ts)、[評論](packages/theme/src/utils/comments.ts)、[封面](docs/BLOG_COVER_ASSETS.md)、[分享圖](packages/theme/src/social/) |
| DL Data        | [專題展開](packages/theme/src/project/dl-topics.mjs)                             | [終端](packages/theme/src/scripts/data-terminal/)、[數據及閱讀器](translations/docs/DL_DATA.zh-Hant.md)                                                                      |
| 視覺和交互     | [佈局](packages/theme/src/layouts/)                                              | [組件](packages/theme/src/components/)、[特效](docs/REUSABLE_EFFECTS.md)、[頁面腳本](packages/theme/src/scripts/)                                                            |
| Starter 與升級 | [分發清單](scripts/starter-manifest.mjs)                                         | [項目命令](scripts/starter-package.mjs)、[腳手架](packages/theme/src/scaffold/)、[升級器](packages/theme/src/upgrade/)、[包管理器](packages/theme/src/package-manager/)      |

## 配置歸屬

演示站和個人博客共用 [Astro 集成](astro.config.mjs)和[內容註冊](src/content.config.ts)。演示站有自己的設置，Starter 按清單接收[獨立模板](scripts/starter-templates/settings/)和[組裝入口](scripts/starter-templates/site.config.ts.template)。

`src/site.config.ts` 彙總站點覆蓋項。每次調用 `defineThemeConfig` 都會複製包默認配置，再合併用戶設置。對象按字段合併，數組整體替換。域名異常時核對[環境變量](packages/theme/src/project/site-url.mjs)。

[Node 工具](packages/theme/src/scaffold/project-config.mjs)在模塊初始化時通過 `jiti.import()` 讀取一次 `defaults.ts`。每次讀取用戶配置都重新加載，確保命令行能看到最新修改。預渲染代碼直接使用已解析的字段，避免打包後仍按源碼相對路徑查找配置。

博客和標籤列表直接從[主題配置](packages/theme/src/project/config/theme.ts)讀取經過[校驗](packages/theme/src/utils/blog-pagination.ts)的 `THEME.blogPageSize`。演示站單獨設置每頁數量，Starter 沿用包默認值。首頁和碎片獨立控制。

## 路由與內容

主題包注入標準頁面並拒絕自定義路由衝突。默認語言的首頁前綴隻影響首頁。頁面、構建和命令行共用[語言與首頁規則](packages/theme/src/project/i18n/home.mjs)。默認語言始終啟用，缺少對應條目時自動補入。語言菜單可以回退，SEO 只聲明確實存在的譯文。

文章通過 slug 關聯譯文，碎片通過 ID 關聯譯文。同一語言內 ID 必須唯一。單條詳情地址不隨分頁變化。關閉搜索或設置未來日期都不能隱藏內容。

首頁碎片的[預覽提取](packages/theme/src/utils/fragment-preview.ts)和[分批規則](packages/theme/src/utils/fragment-preview-pagination.js)獨立於完整列表。[首批內容](packages/theme/src/components/FragmentSignal.astro)直接渲染，[後續翻頁](packages/theme/src/scripts/fragment-signal-pages.js)按需加載。關閉 JavaScript 仍應能進入完整列表。

## 構建與升級

- 文章和碎片將 `THEME.footer.showCredits` 傳給[分享圖文件名計算](packages/theme/src/social/model.mjs)和[渲染器](packages/theme/src/social/render.mjs)，確保署名變化時圖片地址同步更新。
- [搜索](packages/theme/src/search.mjs)按語言生成 Pagefind 索引，供頁頭、終端和 WebMCP 共用。使用公開的 `getFiles` 獲取內容，等待寫入完成再讀清單，避免舊交接方式造成文件缺失。
- [機器閱讀導出](packages/theme/src/machine/)獨立於搜索，清理時保留用戶文件。核對[診斷](packages/theme/src/diagnostics/ai/)、[響應頭](packages/theme/src/hosting/)和[站點地圖](packages/theme/src/sitemap.mjs)。訂閱、分享和規範地址使用同一站點來源。部署需包含隱藏目錄。
- 上游分發工作區可重建，個人站點由用戶維護。創建文件時避免覆蓋。[DL Data 官方專題](translations/docs/CONFIGURATION.zh-Hant.md#dl-data-導入)從主題包導入，個人專題保留在本地。升級保留文章、配置、頁面和資源。中斷恢復見[升級指南](UPGRADING.md)，發佈見[發佈工具](docs/RELEASE_TOOLS.md)。
