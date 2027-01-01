# DL Data

入口為 `/<語言>/dldata/`，每份已註冊資料擁有 `/<語言>/dldata/AF-000001/` 地址。交互位置保存在哈希中，例如 `#directory`、`#files/cyberpunk?record=AF-000071`、`#atlas/cyberpunk?view=timeline`、`#terminal` 和 `#search?q=turing`。移動端切換面板可刷新、前進或後退，桌面端保留多欄。全局導航和 About 側欄都鏈接到當前語言的資料終端。`theme.dlData.enabled` 默認開啟，關閉後會隱藏兩個入口並停用資料路由。複用 BaseHead 及 About 使用的通用虛擬文件系統、會話、原生輸入／呈現和只讀閱讀器；DL Data 提供獨立文件條目與資料窗口適配器，不掛載 About 彈窗、窗口狀態、存儲偏好或背景。

## 獨立專題

專題和資料的譯文保存在同一個 JSON 文件裡。缺少翻譯的字段沿用原文。

在 `src/settings/dl-data/` 下新建 `research.json`，在 [src/settings/dl-data.ts](../../src/settings/dl-data.ts) 中導入並加入 `topics` 數組即可。最小示例如下。

```json
{
  "id": "research",
  "title": "Research",
  "translations": { "zh-hant": { "title": "研究" } },
  "records": [
    {
      "recordId": "AF-900001",
      "title": "A Cypherpunk’s Manifesto",
      "sourceUrl": "https://www.activism.net/cypherpunk/manifesto.html",
      "published": "1993",
      "translations": { "zh-hant": { "title": "密碼龐克宣言" } }
    }
  ]
}
```

數組順序決定左側菜單順序。未指定 `defaultTopic` 且 URL 沒有指定內容時，默認進入第一個非空專題。移除專題時同時刪除導入語句和數組項。用 `topics: []` 清空，用 `enabled: false` 隱藏入口並停止生成頁面。修改導入或專題數據後重啟開發服務。

資料和實體 ID 在各專題間必須唯一。系統從 `records` 和 `entities` 推導歸屬。引用保留在專題內。章節 `sections`、遞歸子目錄 `children`、關係 `relations`、視圖 `views` 均可寫在同一個 JSON 中。省略視圖時默認使用時間軸。演示站另有本地的生化危機專題。

移動端底欄用亮綠底標記當前視圖。目錄、文件、圖集和終端可以相互切換，右側的隨機發現是獨立操作。

### 導入與維護

[Starter](../../scripts/starter-templates/settings/dl-data.ts.template) 從主題包導入官方專題。本地專題由站點維護者管理。參見[混合導入示例](CONFIGURATION.zh-Hant.md#dl-data-導入)。

- 只有註冊到數組的文件才會顯示。移除專題後，對應資料頁面也會停止生成。翻譯、改名時保留原 ID。
- `records` 和 `entities` 決定歸屬與順序。`sourceUrl` 使用 HTTPS。JSON 也接受 `id`、`url`、數字 `year` 作為 `recordId`、`sourceUrl`、`published` 的簡寫。完整日期使用 `published`。
- 專題設有 `collection` 時，文件列表會在標題旁顯示可選的 `subtitle`。副標題過長會截斷，建議用簡短的關鍵詞。
- 專題的 `translations[locale]` 支持 `title`、`subtitle`、`viewTitles`、`stageTitles`、`sectionTitles`、`sectionDescriptions`。視圖和章節用 ID 作鍵，階段用原始標題作鍵。資料可翻譯 `title`、`summary`、`note`，實體可翻譯 `label`。需要原名加譯名時設 `titleDisplay` 為 `original-first`。全局語言列表決定生成哪些路由，主題提供操作界面譯文。
- 使用章節時，每份資料必須且只能歸入一章。填寫章節的 `period` 後，手機和桌面端的檔案目錄都會在章節標題下方顯示年代。省略 `children` 時自動按章節展開，沒有章節就直接列出資料。簡單專題無需實體或關係，默認時間軸不會推斷歷史影響。

## 專題目錄

`theme.dlData.topics` 是唯一註冊入口。省略或寫成 `[]` 時目錄為空。每個非空專題對應一個根目錄。專題內可選的 `children` 數組可以嵌套文件夾，以 `id` 標識節點，使用 `title` 和 `translations` 提供標題。用 `sectionId` 引用章節，用 `{ "id": "first", "recordId": "AF-000001" }` 引用資料。每份資料必須出現一次。未知引用、重複編號、空文件夾和超過 32 層的嵌套都會導致校驗失敗。

官方專題只在[主題包數據目錄](../../packages/theme/src/data/)維護。演示站和 Starter 分別通過相同的包導出按需選擇專題。

## 當前界面

從全局導航進入 DL Data。桌面端同時展示目錄、文件、知識圖集和終端。單擊文件夾圖標只展開或收起目錄。單擊專題名稱會切換文件列表和圖集，並清除章節篩選。單擊章節可篩選文件列表，再次單擊可取消篩選。選中資料後，文件列表和圖集同步更新。雙擊文件、按 Enter、點擊打開或輸入 `open AF-000005` 即可閱讀。首次進入和直接訪問資料鏈接時只選中內容。只能外部打開的資料會先請求確認。

外部網頁使用白色底板，透明頁面上的黑字也能看清。內置閱讀器保留深色背景。首個閱讀窗口居中，其餘窗口錯位展開，各自保留位置和標籤。全部關閉後重新居中。最大化會在可見屏幕內覆蓋全局頁頭和頁腳。展開的菜單使用不透明底色，防止終端文字透出。

寬度不超過 720px 時，直接打開不帶參數的 DL Data 首頁會先顯示檔案目錄，方便選擇專題。輕點專題或章節的任意位置即可展開或收起，仍停留在目錄。點擊底部「文件」查看當前專題或章節的資料，或直接點選具體資料進入文件列表。輕點文件行或文件列表內的搜索結果即可打開。重複提交同一搜索也會回到文件列表。資料、專題和搜索結果的直鏈仍默認顯示文件列表。觸控欄可切換目錄、文件、圖集和終端，並提供隨機發現。在終端使用搜索。退出搜索時優先恢復之前的選擇。桌面端 F2、F5 可切換文件和圖集的放大狀態。

## 資料文件

編號為 `AF-` 加六位數字，保持穩定；文件名不決定 URL。重複編號、失效關聯、自關聯會使路由生成失敗。分類為有實際內容的單層 slug。`previewUrl` 可選擇更適合閱讀的版本。舊作者、類型、發表／收錄日期、來源、摘要、手記、語言、翻譯、標籤和關聯字段仍作為可選數據接受，無需單獨顯示面板。類型默認 WEBSITE，作者／來源／摘要默認空，日期可省略。已有 demo 手記保留為數據，不作為文章顯示。

個人資料不進入 starter 託管清單，升級不得覆蓋。空集合顯示空界面。不鏡像外部文獻，不增加依賴、後端或賬戶。

## 命令與導航

`session.js` 將獨立鏈接文件交給 About 已有的 `createFilesystem`／`createTerminalSession`。路徑為 `/dldata/<分類>/AF-000001.url`，內容是真實的 InternetShortcut 鏈接描述，保存當前 HTTPS 地址，不獲取或偽造外部文檔全文。`ls [-l|-a|-la|-al] [path]`、`cd [path]`、`cd..`、`pwd`、`cat`、`vi`、`vim`、`view`、`help`、`clear` 使用現有解析器／會話，支持相對及絕對路徑、引號輸入、Tab 路徑補全和當前目錄提示符。讀取文件也接受裸 AF 編號。資料模型不再另寫一套 ls/cd。

`cat` 輸出鏈接文件，`vi`／`vim`／`view` 使用已有只讀文本閱讀器。閱讀時隱藏目錄並關閉資料窗口，`q`、`:q`、`:q!` 或 Esc 返回目錄與資料頁面；沿用 j/k、方向鍵、PageUp／PageDown、Home／End 的文檔導航。這是 About 的只讀閱讀器，不是完整 Vim，不提供外部全文獲取、編輯保存或寫入。

`window.js` 為資料區提供無參數 `open`、`close`、`minimize`、`maximize`、`restore`。close 關閉並釋放當前資料標籤，仍有資料時切換到另一項；minimize 僅隱藏目標窗口，保留其網頁及其他窗口。open／restore 恢復窗口與當前標籤。進入 vi 閱讀器時隱藏資料窗口，標籤繼續保留。在多窗口桌面中，maximize 僅擴大目標浮窗，restore 恢復該窗口的原位置。

### 全站搜索

`search start-here` 與頁頭、WebMCP 的 `search_site` 共用當前語言、來源和排序。Tab 可補全索引中的文件名。用 `vi start-here.md` 閱讀索引中的純文本，用 `open start-here.md` 訪問文章。碎片文件名為 `fragment-<id>.md`。這些臨時文件只在當前結果中可用，圖集只展示匹配的 DL Data 資料。個人文件不進入索引。

[全站搜索配置](CONFIGURATION.zh-Hant.md#全站搜索)對各入口統一生效。關閉後，F3、終端搜索命令和搜索補全一起停用，仍可瀏覽目錄、閱讀鏈接文件。`open <AF編號>`、`random`、`download` 和 `whoami` 由 DL Data 模型管理。`download` 輸出可用地址。命令不會調用操作系統 shell。

`controller.js` 從 URL 哈希恢復面板與選中項。例如刷新 `#search?q=start-here&record=start-here.md` 時會重新查詢並恢復選擇。退出搜索時通過瀏覽器歷史恢復之前的目錄。靜態資料頁保留 canonical、語言關聯和站點地圖入口。

## Iframe 生命週期與限制

初始 HTML 僅包含惰性的窗口模板，沒有活躍資料窗口或 iframe。用戶在界面或命令行明確打開資料之前，不請求外部來源；進入資料永久鏈接本身不創建窗口。iframe 有資料標題，不發送 referrer；sandbox 允許腳本、同源訪問、表單和彈窗，不開放頂層導航。只使用配置的 HTTPS 來源，不增加任意地址欄或代理。關閉資料標籤才卸載對應 iframe，切換標籤不會重新加載；頁面離開釋放全部來源並清空臨時標籤，不寫入存儲，也不在根入口自動恢復加載。部分來源禁止嵌入或需要 iframe 不支持的瀏覽器能力，原站新標籤頁箭頭始終可用，不用 load 事件偽稱渲染成功。焦點位於宿主頁面時，Esc 可以關閉窗口；跨域 iframe 內容上方始終保留關閉按鈕。

外部可用性和瀏覽器視覺驗收遵循[驗證策略](../../docs/VALIDATION_POLICY.md)，由用戶檢驗。

## 模塊邊界

- [專題展開](../../packages/theme/src/project/dl-topics.mjs)負責生成公開數據。個人筆記、關係和瀏覽器工作區由[個人資料模塊](../../packages/theme/src/scripts/data-terminal/personal/)管理。保留導入校驗、衝突保護和備份能力。個人內容不能進入靜態頁面或站內索引。
- [知識圖譜](../../packages/theme/src/scripts/data-terminal/atlas/)按專題聲明呈現時間線、關係或目錄。引用必須指向存在的資料。切換文件與圖譜視圖時保留選擇。
- [打開策略](../../packages/theme/src/scripts/data-terminal/opening.js)決定外部鏈接與嵌入方式。閱讀器只在明確打開後加載。關閉或切換來源時，舊請求不能更新新窗口。
- [終端視覺](../../docs/VISUAL_SYSTEMS.md#dl-data-bodydata-terminal-page)獨立於專題內容。不要按專題名稱或條目數決定界面結構。

## 共產主義間諜活動專題

開篇從 1789 年的革命運動講起，區分政治隸屬與具體情報任務。西班牙內戰一章將奧威爾的回憶錄與 1938 年 POUM 案判決書並列。最後兩章分別為全球化時期（1991—2017 年）和新冷戰時期（2018 年至今）。以 2018 年美國國防戰略轉向為界是本專題的編排選擇。

每份資料按主題歸入一章，跨年代的案件也只收錄一次。用 `related` 提供跨章節延伸閱讀。摘要應交代來源的證據性質，尤其要區分指控、法院認定、小說和聽證證詞。圖譜中的樹形連線表示編排歸屬，不證明合作或指揮關係。
