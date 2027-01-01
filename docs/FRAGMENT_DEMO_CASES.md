# Fragment demo edge cases

下表列出英文 Demo 的 24 條邊界樣例。每條樣例使用固定的八位字母數字 ID，方便在分頁變化後定位。

Demo 的 8 種語言共有 352 條碎片。按默認每頁 20 條計算，英文有 205 條，分為 11 頁。其餘 7 種語言各有 21 條，各分為 2 頁。每種語言都包含 8 條 `demo-extra-*.md`，英文另有 160 條 `demo-pagination-*.md` 和下表的 24 條樣例。列表與首頁預覽按發佈時間排序，樣例所在頁碼會隨新內容變化。

圖片均來自本地：已有 Matrix 封面、已批准的像素人物，以及用於尺寸檢查的豎圖/橫圖 SVG。Markdown 本地資源和 public 圖片各有樣例。代碼中看似 script/HTML 的內容均在代碼塊中，作為文字展示；不添加實際執行腳本或故意失效的圖片地址。

| 編號 | 案例                     | English                             | 穩定 ID    | 英文源文件                                                                           |
| ---- | ------------------------ | ----------------------------------- | ---------- | ------------------------------------------------------------------------------------ |
| 01   | 無說明圖片               | Image only, no alt text             | `Wkig4mJ0` | [edge-01-image-only.md](../src/content/fragments/en/edge-01-image-only.md)           |
| 02   | 純代碼與縮進             | Code only, with indentation         | `xpZn3yIu` | [edge-02-code-only.md](../src/content/fragments/en/edge-02-code-only.md)             |
| 03   | 文字、圖片和代碼         | Text, image and code                | `pJ4FPf5l` | [edge-03-mixed.md](../src/content/fragments/en/edge-03-mixed.md)                     |
| 04   | 帶說明文字的圖片         | Image with descriptive alt text     | `hBB5WHXT` | [edge-04-image-alt.md](../src/content/fragments/en/edge-04-image-alt.md)             |
| 05   | 文章目錄外的本地圖片     | Local Markdown asset                | `2xotX9gB` | [edge-05-local-image.md](../src/content/fragments/en/edge-05-local-image.md)         |
| 06   | 引用式圖片               | Reference-style image               | `1mm1Y5Rd` | [edge-06-reference-image.md](../src/content/fragments/en/edge-06-reference-image.md) |
| 07   | HTML 圖片                | Raw HTML image                      | `YJes9cJp` | [edge-07-html-image.md](../src/content/fragments/en/edge-07-html-image.md)           |
| 08   | 很高的豎圖               | Very tall portrait image            | `MtwRQj7A` | [edge-08-portrait-image.md](../src/content/fragments/en/edge-08-portrait-image.md)   |
| 09   | 很寬的橫圖               | Very wide panorama                  | `rs2uYZYd` | [edge-09-panorama-image.md](../src/content/fragments/en/edge-09-panorama-image.md)   |
| 10   | 同一條裡的三張圖片       | Three images in one note            | `YOC2u7Pf` | [edge-10-multiple-images.md](../src/content/fragments/en/edge-10-multiple-images.md) |
| 11   | 行內代碼與普通文字       | Inline code and prose               | `SulBpH9Q` | [edge-11-inline-code.md](../src/content/fragments/en/edge-11-inline-code.md)         |
| 12   | HTML 代碼塊              | Raw HTML code block                 | `6PwXkBws` | [edge-12-html-code.md](../src/content/fragments/en/edge-12-html-code.md)             |
| 13   | Shell 與反斜槓           | Shell and backslashes               | `7o2DpV8P` | [edge-13-shell-code.md](../src/content/fragments/en/edge-13-shell-code.md)           |
| 14   | 沒有空格的一整行代碼     | One very long code line             | `4f1Ze0Bw` | [edge-14-long-code-line.md](../src/content/fragments/en/edge-14-long-code-line.md)   |
| 15   | 二十八行代碼             | Twenty-eight code lines             | `0jT4ww3w` | [edge-15-many-code-lines.md](../src/content/fragments/en/edge-15-many-code-lines.md) |
| 16   | 看起來像 HTML 的代碼文本 | HTML-looking code as text           | `DcEbdUAs` | [edge-16-escaped-code.md](../src/content/fragments/en/edge-16-escaped-code.md)       |
| 17   | 中英混排、表情和組合字符 | CJK, emoji and combining characters | `fUOtZMdb` | [edge-17-unicode.md](../src/content/fragments/en/edge-17-unicode.md)                 |
| 18   | 長鏈接與長標記           | Long URLs and unbroken tokens       | `AJw3KdLq` | [edge-18-long-url.md](../src/content/fragments/en/edge-18-long-url.md)               |
| 19   | 引用、強調和鏈接         | Quote, emphasis and links           | `h0nm1mFe` | [edge-19-quote-links.md](../src/content/fragments/en/edge-19-quote-links.md)         |
| 20   | 嵌套列表                 | Nested lists                        | `Y4bP1pA2` | [edge-20-nested-list.md](../src/content/fragments/en/edge-20-nested-list.md)         |
| 21   | 小表格                   | A small table                       | `fTcsGkig` | [edge-21-table.md](../src/content/fragments/en/edge-21-table.md)                     |
| 22   | 超長標題                 | Very long title                     | `5LgVi9W6` | [edge-22-long-title.md](../src/content/fragments/en/edge-22-long-title.md)           |
| 23   | 無標題，單個表情         | No title, one emoji                 | `B0qJrJgS` | [edge-23-minimal.md](../src/content/fragments/en/edge-23-minimal.md)                 |
| 24   | 同一時間的另一條記錄     | Another note at the same timestamp  | `raJ0dHdx` | [edge-24-same-time.md](../src/content/fragments/en/edge-24-same-time.md)             |

## 驗看重點

- 首頁窗口：每頁六條預覽，僅當前批次在內容區滾動，點擊進入原碎片；底部獨立固定顯示當前頁／總頁數、前後頁與輸入跳頁，只有一頁也顯示頁碼；圖片/代碼/混合案例按穩定 ID 單獨定位。
- 富內容案例：通過上表穩定 ID 定位引用式圖片、相對本地圖片、HTML 圖片、橫豎圖、多圖、HTML/圍欄代碼、長代碼、長鏈接、嵌套列表，不依賴固定頁碼。
- 邊界案例：按穩定 ID 定位表格、很長的標題、無標題短內容、相同時間但不同 ID 的記錄。
- 單條頁面：檢查英文樣例的日期、複製和分享鏈接是否指向 `/en/fragments/ID/`，以及舊鏈接 `/en/fragments/#ID` 能否定位到對應分頁。
- 小屏：長標題、長標記、代碼和大尺寸圖片不應把頁面或浮層撐寬。

瀏覽器、交互與視覺回歸由用戶執行；添加這些樣例不表示它們已通過瀏覽器驗收。按當前 validation policy，agent 只選擇相關的非瀏覽器技術檢查。

這些是 main demo 內容，不在 starter manifest 的分發白名單內，不自動複製到消費者項目。上表 24 條邊界樣例的機器可讀清單位於 [fragment-demo-cases.json](fragment-demo-cases.json)；後加的氛圍和長分頁演示不屬於該邊界案例清單。

首頁預覽實現、分發歸屬與測試路徑見 [架構映射](ARCHITECTURE.md#homepage-preview-ownership)，動效和裁切規則見 [視覺系統](VISUAL_SYSTEMS.md)。首頁新預覽對應 0.35.0；實際交付狀態見 [發佈記錄](releases/0.35.0.md)，這些樣例不是瀏覽器驗收憑證。
