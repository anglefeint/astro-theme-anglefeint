# 文檔同步

[英文原文](../../docs/DOC_SYNC_WORKFLOW.md)

## 執行步驟

1. 查看變更，包括刪除和重命名前後的路徑。從[架構地圖](../../docs/ARCHITECTURE.md)找到入口，沿命令、配置或路由追到實際使用位置。
2. 運行 `npm run suggest:docs`，或複用同一批變更的發佈準備報告。可傳入路徑，或用 `npm run suggest:docs -- --term blogPageSize` 查找字段。改名時也查舊名。文字搜索無法判斷所有行為變化。
3. 在負責該設計的文檔裡更新說明，刪除失效步驟與示例。README 講入門，教程講操作，參考文檔講約束。易變的默認值指向實現。涉及用戶操作時核對已有譯文和 [Starter 來源](../../scripts/starter-manifest.mjs)。
4. 運行 `npm run check:docs` 檢查本地指南鏈接和 README 命令。按代碼核對示例，按[驗證策略](../../docs/VALIDATION_POLICY.md)選擇其他檢查。簡述改動和未驗證項。

## 輸入與歷史

默認使用工作區變更，包含未跟蹤路徑。已提交的工作可傳入審閱範圍內的路徑，或用 `--files-from <文件>` 讀取 JSON 字符串數組。空數組表示無變更。用 `--json` 獲取完整列表。工作區審閱也會提取配置變更行中的駝峰字段，按清單查找模板對應的分發路徑。終端合併顯示同名教程的譯文。搜索範圍包括現行指南和隨 Starter 分發的教程。對應譯文一起檢查。歷史留在 Git 和[版本記錄](../../docs/releases/README.md)，已完成的計劃和審計不再逐次更新。

## 升級提示

只有需要用戶執行、檢查或選擇時才寫入[升級提示](../../packages/theme/migrations.json)。包管理器操作寫在 `details`，區分預覽與需授權的修改。後續提示替代舊提示時，用 `until` 指定失效的首個版本。在[升級測試](../../tests/integration-upgrade.test.mjs)核對相鄰與跨版本升級。發佈證據和耗時見[交接流程](../../docs/RELEASE_TOOLS.md#source-handoff-and-announcement-execution)。
