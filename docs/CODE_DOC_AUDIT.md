# 代碼與文檔核對記錄：2026-09-14

> Archived evidence. For current guidance see [the architecture map](ARCHITECTURE.md).

## 2026-12-16 Rendering test references

The December 7 entries describe the comparisons used at that time. Step 72 replaced the three historical implementations with [checks of current drawing commands](REUSABLE_EFFECTS.md) and independent behavior assertions. The timing observations below remain historical.

## 2026-12-13 DL Data topics and optional import

Reviewed DL Data across `2e1efa45..4102823b` (0.42.0 to 0.43.0) and the subsequent working tree. The initial combined path list contained 389 entries, including removed source paths and new CLI files. Unrelated untracked Fragment artwork was excluded. The helper selected 131 documents directly and no additional dependencies. This review covers the current DL Data changes, not a release or a re-audit of every historical feature.

| Implementation                                                                                                        | Documentation decision                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/settings/dl-data.ts`, topic JSON, `src/data/unlisted.json`, package loaders and localized route                  | Document 34 starter records, 62 active demo records and 51 retired addresses. Explain empty versus omitted topics, translation fallback and stable IDs in the English and Chinese configuration and DL Data guides.    |
| `scripts/starter-manifest.mjs`, `packages/theme/src/scaffold/data-init.mjs`, `config-transaction.mjs`                 | Separate starter seeding, upgrade, split and optional import. Document dry-run limits, backup, skipped files, disabled state and legacy safeguards. Update the package README, upgrade guide and unreleased changelog. |
| Shared header, About route, terminal controller and `site-chrome.css`                                                 | Correct the disabled About shortcut, actual navigation, touch controls and opaque mobile menu. Architecture maps the implementation and tests. Visual Systems keeps dated design history.                              |
| Nine root READMEs, nine localized configuration indexes and About guides, and corresponding starter article templates | Update both publication sources. The manifest uses root README text and template overrides for the articles. Existing consumer articles remain user-owned.                                                             |

Historical release records keep their original delivery claims. The release index, workflow rules, component reuse, unrelated content and deployment guides have no changed contract here. The repository maintains separate Chinese mirrors for Configuration and DL Data, with bilingual sections in Architecture and Visual Systems.

本次核對以本地代碼和模板清單為準，區分新建站點、舊站升級與主動導入。核對範圍包括九種語言的入口說明、配置索引和 About 教程，保留歷史發佈記錄。文檔檢查覆蓋元數據、示例解析、內部鏈接、模板來源與格式。前一輪的打包、構建和本地瀏覽器結果屬於實現驗證，本次沒有執行線上驗收。

## 2026-12-08 Documentation workflow: current uncommitted archive and preview changes

Scope baseline: `e452e29449713bbf549f36a0c628932055a28384` (HEAD), followed by the full current working tree, including untracked assets/modules and prior accepted edits. The initial helper input contained 108 paths/directory entries; metadata selected 92 direct and 33 propagated documents (125 unique). This is a documentation reconciliation, not a release or a new performance measurement.

| Implementation chain                                                                                            | Current documented behavior                                                                                                                                                                                                                                                                                                       | Responsible references / evidence                                                                                                              |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/site.config.ts` → package schema/default/config adapter → Blog/Tag routes → BlogCards / archive CSS        | Demo explicitly sets 12 entries; package default stays 10. Equal 2:1 frames use complete fill stretching, no featured first card. Cyan/yellow frame accents and bounded cyan reflections; rejected card ordinals/dividers remain removed. Native pagination uses one inset polygon frame.                                         | Architecture, Visual Systems, project map; previously completed isolated static-render check.                                                  |
| HomePage / preview JSON → shared `fragment-preview-pagination.js` → FragmentSignal / pager / CSS                | Six previews per page, at most three visible at once, internal current-batch scroll, independently fixed page/jump/archive footer; no infinite paging.                                                                                                                                                                            | Architecture, Visual Systems, Fragment demo cases, package README; nine-language Guide 3/Guide 5/config reference and their starter templates. |
| CyberShell → environment/rain; About route → SpotlightToggle → isolated About adapter → reusable CyberSpotlight | No beam on Blog/Tags. Searchlights default off; on-demand DOM, active-only visibility listener, cancellation/removal on close and navigation, bfcache returns off. Layer 5 sits between terminal 0 and content/sidebar; active text/icon yellow, no status checkbox. Image/gradient and asset-generation modules remain reusable. | Reusable Effects, Architecture, Visual Systems, project map; prior lifecycle unit/static-output checks.                                        |
| Default cover originals → persistent preparation → manifests / responsive card images                           | Six repaired default assets and package/project copies, original style and accepted revisions, bounded hover treatment; archived proposals are not current assets. Normal dev/build preparation remains distinct from explicit read-only checks.                                                                                  | Persistent content image assets, Visual Systems, existing dated asset provenance/audit; no regeneration this turn.                             |

Eight responsible maintained references were reviewed across this batch: Architecture, Visual Systems, Reusable Effects, Persistent content image assets, Fragment demo cases, project map, package README and this audit. Actual corrections in this documentation pass address stale three-entry preview descriptions, Blog-mounted lights / removed showSpotlight prop, old pink accents, and the project map's obsolete read-only-build claim. The nine-language Guide 3/Guide 5/config-fragments text and corresponding starter templates (54 content/template files) are synchronized; they are publication surfaces excluded from metadata discovery, not omitted from semantic review. Package defaults remain 10, so default-value examples need no 12-entry migration. User-owned consumer content is not touched.

The other 117 helper candidates require no update: 86 historical release records/index pages retain their dates and claims; 31 remaining documents cover unchanged setup/upgrade/release/validation/metadata procedures, root README translations, submission material, changelog or avatar design history. Root public README languages do not state the obsolete homepage batch size; package README does and is corrected. Existing inline English/Chinese technical references and the nine-language public tutorial structure are maintained; no parallel translations tree is introduced.

Validation this turn is documentation metadata, formatting, changed reference/source-path review, and localized publication/template consistency. Earlier unit/build/GPU evidence remains dated in its original audit; no browser, screenshots, Cloudflare/live demo checks, fresh runtime build or release is performed. The polygon-frame edit still awaits user visual confirmation; no pixel-perfect or GPU savings claim is added.

本次以 HEAD 後全部未提交改動為範圍，初始 108 個路徑／目錄輸入，命中 92 份直接與 33 份傳播文檔，共 125 份。核對八份負責參考，糾正首頁每頁三條、Blog 仍掛載光柱、舊 showSpotlight 屬性和總覽只讀構建等過時說明；同步九語言三份教程／配置參考及對應 starter 模板共 54 文件。其餘 117 份中，86 份歷史發佈／索引不改歷史，31 份安裝、升級、流程、根 README 翻譯、投稿、變更日誌和頭像素材說明不受影響。沿用內聯中英技術說明及現有九語言內容結構，不另建翻譯樹；不改包默認每頁 10，不改用戶個人內容。本輪僅文檔檢查，沿用並標註此前證據，無瀏覽器／構建／發佈，分頁視覺仍待用戶驗收。

## 2026-12-08 Searchlights moved to About; static rain-city archive

User requested removing Blog searchlights, preserving the effect as a default-off About sidebar action and iterating the archive atmosphere. CyberShell no longer imports/mounts beams (the temporary showSpotlight prop is removed); reusable geometry/PNG assets remain. About uses an inert image-mode template, a nine-locale toggle and a separate demand-only adapter. Close cancels animations, removes the root and active visibility listener; page disposal removes the click binding and bfcache remount resets off. Browser caches may retain downloaded assets, but no active beam DOM or scheduler remains. Cards gain static street-terminal panels, real ordinals and metadata dividers through one scoped stylesheet. Existing rain, List geometry, article styles and configurable 12-entry demo pagination stay intact.

Selected validation: demand/open/visibility/close/reopen/idempotent-dispose unit test and isolated Blog/Tags/article/About output build, including inert default markup and base-prefixed deployed PNG URLs. Both tests passed. No browser/visual/GPU or online inspection was run; user visual acceptance remains pending. No push or release.

用戶要求光柱移出 Blog，保留到 About 右側默認關閉的“城市探照燈”。獨立開關按需克隆模板，關閉取消動畫、移除節點與開啟期監聽，導航清理及緩存恢復關閉；不聲稱清空瀏覽器緩存。Blog Cards 僅新增獨立靜態城市終端樣式、真實編號與分隔線，保留雨、List、正文及每頁 12 條配置。針對性單元與靜態構建兩項通過，不執行瀏覽器／GPU／視覺驗收，不推送發佈。

## 2026-12-08 Default-cover source-strip repair

At the user’s request, Blog’s spotlight now uses procedurally generated transparent PNGs plus the unchanged CSS rotation. The maintenance generator reads the current CSS stops/palette, reuses beam-geometry.js and bakes the finite polygon into alpha. Two 2048/4096 long-axis densities are package-owned; image mode skips the additional runtime clip, while the reusable component’s default gradient mode retains palette customization. No browser image generation, Canvas loop or new observer is added. Selected geometry/texture and isolated archive build/export checks passed six tests; the build confirms all four asset URLs exist under a non-root base, tags retain no beam, and article images remain separate.

Authorized Firefox 161.0.1 comparison (1440×800, DPR2, 60Hz scheduling) retained 16 valid same-page ABBA samples with no page errors and unchanged source hashes. GPU ms/s gradient→image: Cards idle 71.25→66.39 (−6.8%); Cards scroll 77.85→74.78 (−4.0%, overlapping sample ranges, no stable reduction established); List idle 70.46→62.02 (−12.0%); List scroll 70.22→62.59 (−10.9%). These compare the full image path including baked clipping, not gradient cost alone. They are process GPU time, not device utilization/power, and must not be added to earlier-session savings. Evidence: /tmp/anglefeint-firefox-probe/beam-textures/{gpu,summary}.json. Offscreen Firefox CSS/foreignObject comparisons covered 24 viewport/DPR/phase cases including portrait, fractional DPR, 1080p high DPI and 4K; 23 have lit reference pixels and one phase is effectively outside the portrait view. Whole-frame p99 channel difference ≤2/255; lit-pixel p99 ≤12, maximum edge difference 118, and at most 0.0665% of frame pixels differ by >8. This is approximate rasterization, not presented-frame identity or user visual acceptance. PNG is retained: a trial lossless-WebP encode did not preserve decoded RGBA exactly.

用戶授權嘗試透明圖片光柱，現已在 Blog 接入程序生成的長條 PNG，保留原旋轉和生命週期；兩檔分辨率由 CSS image-set 選擇，裁剪烘焙進 alpha，通用組件仍默認支持原漸變。六項相關測試通過。Firefox 同頁往返顯示卡片靜止約降 7%，List 靜止／滾動約降 12%／11%；卡片滾動約低 4%但範圍重疊，不認定穩定改善。24 組離屏對照主體接近，但邊緣存在差異，不宣稱逐像素一致；頁面外觀仍由用戶驗收。保留無損 PNG，未採用解碼 RGBA 有差異的 WebP 試驗，未發佈。

Both Tags routes now pass the internal showSpotlight=false composition prop to CyberShell, omitting the two-light root entirely; Blog keeps the default light component. CyberAtmosphere no longer carries unused Tags beam palette/opacity/duration overrides. The selected archive-output build test confirms Blog has a spotlight root while the tag directory/results have none. No public configuration switch or rain/card behavior change was added.

User-authorized local Firefox 161.0.1 GPU checks used 1440×800, DPR2 and 60Hz scheduling, measuring owned Firefox process-tree AGX GPU time per wall second. Final evidence at /tmp/anglefeint-firefox-probe/tags-no-beams/{results,summary}.json contains 28 valid samples and no page errors. Same-page Tags ABBA means (with→without beams, GPU ms/s): cards idle 112.6→99.4 (−11.7%), scroll 133.3→112.8 (−15.4%); List idle 119.0→98.8 (−17.0%), scroll 126.6→101.8 (−19.6%). Directory idle 126.8→127.4 has overlapping ranges and no demonstrated reduction; it has no scrollable range at this viewport. Native Blog reference means are cards 131.2/142.9 and List 112.0/115.2 for idle/scroll. These are short matched-phase samples, not whole-device utilization, power or proof of cross-page causal differences. Different page content and session timing limit cross-page comparison. An initial Tags baseline restored the beam after main at equal stacking order and was excluded; corrected samples insert it before the original rain root. The valid native Blog card samples from the earlier Firefox session were retained, while corrected Tags and Blog List ran in the later session. Source fingerprints were unchanged during the corrected run.

標籤目錄與結果頁通過內部 showSpotlight=false 完全不掛載雙光柱，Blog 默認保留；清理標籤專用光柱覆蓋，雨滴和卡片交互不變。構建輸出測試確認路由差異。經用戶明確授權，本地 Firefox GPU 時間對照保留 28 個有效樣本：標籤卡片靜止／滾動約降 12%／15%，標籤 List 約降 17%／20%；目錄頁範圍重疊，沒有證實收益，該視口沒有可滾動範圍。初次標籤基線的層疊順序不準，已排除並校正重測；原樣 Blog 卡片有效參考數據保留於前一個 Firefox 會話。跨頁內容及採樣會話不同，只作參考，不能解釋為整機 GPU 佔用或功耗下降。

The user requested restoring the compact Cyberpunk-inspired List after noticing increased spacing. Git tracing identified `b393d8a` (2026-12-07): minimum row height changed 64→100px, vertical padding 0.6→1.05rem, row gap 0→0.65rem, and the continuous archive became independent cut-corner rows. The local restoration reuses the historical continuous panel/separators and compact rhythm inside the current `blog-list-rows.css` module. Current touch/focus highlighting, tag-link hit areas, hidden ordinal policy, responsive dates and Cards/List storage remain intact; this is not a wholesale checkout of old runtime code. Card design research remains a proposal, with no additional card redesign in this step.

用戶要求找回緊湊的賽博風格 List。歷史追溯確認 b393d8a 在 2026-12-07 將行高下限 64 改為 100px、上下內邊距 0.6 改為 1.05rem、行間距 0 改為 0.65rem，並改成獨立切角行。此次在現有獨立樣式模塊恢復連續底板、細分隔與緊湊節奏，保留後續觸摸／焦點高亮、標籤鏈接、隱藏序號、移動日期與視圖記憶；不整份回退舊運行代碼。卡片進一步重設計僅作研究建議，本步驟不實施。

A subsequent review of all sixteen default covers identified original right-edge discontinuities in cyber-01 and matrix-03. The user authorized repair using the same deterministic approach accepted for ai-01: retain the left 1830×1000 pixels and stretch horizontally to the original 2000×1000 canvas. Both project and packaged defaults are synchronized; ten responsive variants were regenerated through the existing cover pipeline. Untouched backups, transform parameters and SHA256 records are retained in `design/covers/cyber-matrix-strip-repair-v1/`. No scene generation, runtime or layout change was added. These two defaults currently have no article references but remain starter-distributed assets.

逐張檢查十六張默認封面後，確認 cyber-01 與 matrix-03 原圖也有右側畫面斷層。經用戶授權，沿用 ai-01 已認可的確定性修復：保留左側 1830×1000 有效區域，橫向拉伸回原始 2000×1000 畫布。同步項目與主題包默認素材，通過既有流水線重新生成十張響應式派生；原圖備份、參數與 SHA256 保存在 design/covers/cyber-matrix-strip-repair-v1/。不生成新場景，不修改運行邏輯或佈局。這兩張目前沒有文章引用，但仍屬於 starter 分發素材。

The next user review accepted the regenerated green workstation but preferred the original blue interface mood. ai-01 therefore returns to its original artwork: remove the foreign right strip at x=1830, then horizontally stretch the valid 1830×1000 scene to 2000×1000 with Sharp. This deterministic asset-only operation retains the original panel artwork, soft light and texture instead of generating a new interpretation. Parameters, hash and previous asset are retained in `design/covers/interface-original-restoration-v1/`. The accepted green workstation and city cover remain unchanged.

用戶隨後認可綠色工作室，但更喜歡最初藍色界面的氛圍。因此 ai-01 回到原始畫面，僅從 x=1830 去掉右側混入的窄條，將有效的 1830×1000 區域用 Sharp 橫向拉伸為 2000×1000；保留原有窗口、柔光與紋理，不再生成新解釋。參數、哈希與上一版保存在 design/covers/interface-original-restoration-v1/，不改已認可的綠色圖、城市圖或佈局。

The user rejected the repaired green workstation and blue interface artwork. Both were subsequently regenerated as complete compositions using the original images as mood references, rather than patching the edge: a tactile green-lit workspace and layered cyan glass interfaces. Selected 1774×887 masters, previous versions, prompts and hashes are retained in `design/covers/workstation-interface-regeneration-v1/`; project/package inputs and responsive derivatives are synchronized. The city artwork and all CSS/layout/runtime logic remain unchanged in this iteration.

用戶不認可修補後的綠色終端與藍色界面圖，因此以原圖氛圍為參考重新生成完整構圖，分別採用綠色燈光工作室與分層青藍玻璃界面。1774×887 母版、上一版、提示詞和哈希保存在 design/covers/workstation-interface-regeneration-v1/，同步項目／包內輸入及響應式派生；本輪不改城市圖、CSS、佈局或運行邏輯。

Additional source inspection identified right-edge scene discontinuities in hacker-01 and cyber-03. At the user's request, separate built-in image_gen edits reconstructed coherent workstation and waterfront scenery, retaining their green terminal / blue-purple neon atmospheres rather than padding with color. Both 1774×887 masters are encoded as WebP and replace project/package defaults; the existing cover pipeline refreshes responsive outputs. Original backups, masters, exact prompts and hashes are in `design/covers/workstation-city-repair-v1/`. This follow-up changes no CSS, layout or runtime logic and does not claim pixel-identical preservation. Local cover preparation validation passed; no browser acceptance or publication was performed.

繼續檢查發現 hacker-01 與 cyber-03 原圖右側也有場景銜接問題。經用戶授權，分別用內置 image_gen 重建連貫的終端機房與濱水城市，保留綠色終端／藍紫霓虹氛圍，不用純色補齊。1774×887 母版編碼為 WebP，同步替換項目與包內默認素材，由既有流水線更新響應式派生。原圖、母版、完整提示詞與哈希保存在 design/covers/workstation-city-repair-v1/；不修改 CSS、佈局或運行邏輯，不宣稱逐像素保留。素材準備校驗通過，未執行瀏覽器驗收或發佈。

User feedback on the first generated interface repair identified a density discontinuity: the right side lacked the windows covering the rest. A second built-in edit populated that region with layered holographic panels, followed by a material/depth refinement to avoid an overly crisp diagram-like extension. Only ai-01 project/package inputs and their ordinary derived files changed; ai-03 retains its previous repaired SHA256. Versioned prior image, intermediate/final PNGs, prompts and hashes are kept under `design/covers/right-edge-repair-v2/`. No CSS, renderer or layout change accompanies this follow-up.

用戶指出第一張修復圖右側窗口密度斷層，隨後補充同風格的分層全息窗口，並進一步統一透視、柔焦與透明材質。只更新 ai-01 項目／包素材及其派生，ai-03 修復版哈希不變；上一版、PNG 中間稿／母版及提示詞留存在 right-edge-repair-v2，不改 CSS、渲染或佈局。

Inspection of the actual `ai-01.webp` and `ai-03.webp` source files, then their prepared card images, confirmed the visible right-side foreign artwork strips were already encoded in the originals. Git blobs matched 0.41.0; their only original import was `627ac5b77915a1dc72cfa296e7389a901f3cf77e` on 2026-02-24. That commit records no generation prompt/contact-sheet splitting process, so a bad montage crop is a hypothesis, not an established cause. The earlier CSS diagnosis did not explain these strips.

The user subsequently authorized regenerating both images while retaining their visual style. Built-in image_gen edited them separately with their originals as references: navy/cyan holographic panels for ai-01 and a teal point-and-line wave for ai-03. The selected repairs are 1774×887 (2:1), not pixel-identical restorations. WebP encoding at quality 90/effort 6 replaces the project and packaged default inputs under their existing names; it adds no display-time image processing. Both raw PNG repair masters, untouched old WebPs, exact prompts and hash/provenance metadata are retained in `design/covers/right-edge-repair-v1/`. Existing article references intentionally show the corrected artwork too; no article layout or renderer change is made.

The running dev integration regenerated only the two affected persistent source records and their responsive variants through its ordinary hash invalidation path. Read-only `prepare-covers --check` passed (0 generated / 92 reused), project/package originals match and only the expected two manifest source records differ. Browser screenshots/GPU measurements and publication were not run for this asset repair. Current frame/stretch and reflection work remains a separate uncommitted change.

直接檢查原圖與派生圖，確認右側拼接帶已存在於最初素材中；與 0.41.0 的文件相同，最早導入提交未記錄生成或分割過程，拼圖裁切失誤只能推測。此前 CSS 排查方向錯誤。用戶隨後授權保留風格重新生成兩圖，分別使用原圖進行內置 image_gen 修復，保留青藍界面／點線波浪的風格與構圖，並以 WebP 替換項目和包內同名默認素材；既有文章也顯示修復後的素材，但不修改文章佈局。修復為生成式結果，不是逐像素恢復，尺寸 1774×887、比例 2:1。舊圖備份、PNG 母版、完整提示詞和哈希記錄保留在 design/covers/right-edge-repair-v1/；現有開發集成刷新兩個素材的清單與響應式派生，校驗通過，未發佈或運行瀏覽器驗收。

## 2026-12-08 Uniform archive covers and bounded reflection

Final clarification: the user also requests complete stretching for the leading card. The shared archive-cover image rule now includes it, applying fill to both normal/hover layers while leaving the leading frame at 4:1 desktop / 2.4:1 mobile and ordinary frames at 2:1. Article styles remain unchanged; the earlier leading-image fitting exception below is superseded.

最終補充：用戶明確首圖也允許失真，現由同一封面圖片規則完整拉伸常態／懸停兩層；首圖框仍保持桌面 4:1／移動端 2.4:1，普通框仍為 2:1，文章樣式不變。下方此前首圖填充方式不變的約束已被此決定替代。

Follow-up: the user explicitly permits distortion and requests complete source visibility. Historical 0.41.0/0.41.1 ordinary covers used width 100% / height auto without an explicit object-fit; the recent fixed-frame change introduced cover cropping. The final candidate uses `object-fit: fill` for both ordinary-card image layers, intentionally stretching the whole image into 2:1. Leading-card and article rules stay unchanged. The initial cropping experiment below is superseded, not shipped.

用戶隨後明確允許失真並要求參考舊實現；歷史普通圖沒有顯式 object-fit，最近固定框才引入 cover 裁剪。最終候選改用 fill，將常態／懸停整圖完整拉伸到 2:1，不裁切，首張大圖及文章規則不變。下方初始裁剪實驗已被此決定替代。

After 0.41.5 delivery, user reported unequal ordinary cover heights and an intrusive pink lower-right tint. `styles/blog-cover.css`, already imported by BlogCover, now owns the ordinary (non-leading) archive cover's 2:1 frame. Normal and hover images are absolutely fitted with centred `object-fit: cover`, avoiding intrinsic image ratios changing row heights and keeping no-JavaScript images in the same frame. Different source proportions intentionally crop at the edges. Leading cover ratios remain 4:1 desktop / 2.4:1 mobile in unchanged archive composition CSS. The reflection pseudo-element moved from generic card styling to scoped archive-cover styling, reduced to a 12px bottom strip with restrained blue/pink stops, the retained lower border and a small local inset highlight. Full-image tinted inset shadows are removed; hover/focus opacity and reduced-motion behavior remain. No JS, image-generation, article-hero, Fragments or asset-loading change is included.

The existing Blog/Tag/article static-output test passed on a fresh isolated build. Remaining checks for this edit are formatting, documentation metadata and diff hygiene; no browser/visual/GPU test or publication is performed. Current visual/reuse references retain English and inline Chinese counterparts. This is an uncommitted follow-up, not a claim that npm 0.41.5 already contains it.

用戶確認統一普通卡片封面並收斂粉色反光。普通圖在獨立封面樣式中採用 2:1 框，常態／懸停及無腳本圖片共用居中裁剪；原圖比例不同時會裁掉邊緣，首張大圖桌面 4:1／移動端 2.4:1 保持。反光從通用卡片樣式移入封面組件樣式，僅佔底部 12px，刪除整圖染色內陰影，保留底邊和懸停／聚焦提亮。未改 JS、文章頭圖、圖片生成或加載；已有 Blog／標籤／文章靜態構建用例通過，不執行瀏覽器／視覺／GPU 測量，未提交或發佈。

## 2026-12-08 Cyber documentation workflow closeout

Scope: all nineteen current working-tree paths after `e91aa386fdb05f1f2e4f3c322cf42627b97fc462`: ten runtime files, four tests and five responsible documents, including untracked spotlight geometry/CSS/test files. The metadata helper selected 31 direct and 93 propagated documents (124 unique). Five responsible references/audit files were maintained: Architecture, Visual Systems, Reusable Effects, this audit and `anglefeint.md`. The other 119 candidates retain their responsibilities: 85 release records/index entries remain historical; the remaining 34 concern unchanged agent/release/metadata/upgrade/packaging procedures, cover generation, avatar sources, Fragments inventory, submission material, changelog and package/public README surfaces. Consumer setup, configuration, routes, SEO, dependencies and starter ownership are unchanged, so no translation/tutorial migration instructions or release/version claims are added. Existing inline English/Chinese technical counterparts and the Chinese project map are retained instead of introducing a second translation tree.

| Implemented boundary reviewed                                                                                                                                         | Responsible documentation and evidence                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `CyberShell.astro` → `CyberEnvironment.astro` / `environment.js` → shared `layers.js` and `environment.css`: two static owned layers; former fog tint painted in base | Architecture, Visual Systems and Reusable Effects; isolated SSR/build-output evidence and maintained standalone browser expectations |
| `CyberSpotlight.astro` → build-owned `beam-geometry.js` + `spotlight.css`; palette/timing remain in `CyberAtmosphere.astro`                                           | Architecture and Reusable Effects; geometry unit evidence; rejected extra crop remains historical below                              |
| BlogCards → BlogCover / CyberCardGlow / CyberCoverScan; stationary selected glow, retained 2px/0.65s scan, clipped image-shadow removal                               | Visual Systems, Architecture and Reusable Effects; card feedback unit and isolated build evidence                                    |
| TagLinks → `tag-shortcut.js`: one accent per mount, no cycling timer/observer; cached state and authored-state restoration preserved                                  | Visual Systems and project map; shared-effects unit evidence                                                                         |
| Blog/Tags adapters mount rain only; standalone dust remains available; lifecycle and reduced-motion boundaries unchanged                                              | Reusable Effects, Visual Systems and project map; atmosphere lifecycle unit evidence                                                 |

Corrected contradictory early visual-reference text that still described three environment layers, 20s fog drift, a 10px/1.2s scan, old card/shadow clocks and 3s shortcut color cycling. Corrected the reusable-effect inventory and optional-dust stream wording, removed stale project-map claims that Blog/Tags mount dust or retain glitch/flicker, and removed an obsolete pending-release label from current cover behavior. Earlier experiments and release records remain explicitly historical. The latest 20-sample Firefox comparison is evidence reused from the preceding authorized task, not rerun by this documentation workflow; its hardware/time metric, combined-change attribution, weak Tags-index result and Tags-result drift remain stated. Documentation checks for this closeout are metadata, formatting and affected source/link consistency only; no runtime/browser/build or release task is added.

本輪輸入為當前 19 個工作區文件，含未跟蹤光柱模塊／測試；建議器命中 31 份直接、93 份傳播文檔。維護五份負責文檔，其餘 119 份保留原職責，其中 85 份發佈記錄／索引不改歷史。修正前後章節衝突的三層環境、動態霧、舊掃線尺寸／週期、卡片閃爍和入口輪換描述，糾正塵埃未掛載及已刪除閃光的項目總覽說明，保持代碼→模塊→測試→文檔的對應關係。英文參考同步內聯中文，沿用現有文檔結構；配置、路由、升級、starter 和用戶操作未變，無需改九語言 README 或新增遷移教程。複用上一輪已獲授權的 20 次 Firefox 結果並保留限制，本次只做文檔檢查，不重新跑瀏覽器／構建，也不推送或發佈。

## 2026-12-08 Four-change Firefox GPU follow-up

After separate user approval, tested the four-change candidate in local Firefox 161.0.1 on M4 at 1440×800, DPR 2 and 60Hz scheduling. The interrupted first attempt produced no valid samples and is excluded. The restarted run completed twenty valid, same-page ABBA samples (two before/two after for each condition), using approximately 18-second windows with matched starting CSS phases. Old fog/card-glow/shortcut/image-shadow behavior was restored only in the test page; the retained centre-aligned lights, prepared palette, rain and content remained fixed. Runtime source hashes were unchanged, no page errors occurred, and no screenshot, visual measurement or production operation was performed.

| Condition            | Before GPU ms/s | After GPU ms/s |         Observed reduction |
| -------------------- | --------------: | -------------: | -------------------------: |
| Blog cards idle      |          142.74 |         131.98 |                      7.53% |
| Blog cards hovered   |          191.18 |         132.89 |                     30.49% |
| Blog cards scrolling |          157.80 |         146.90 |                      6.90% |
| Tags index idle      |          152.72 |         150.64 | 1.36%, overlapping samples |
| Tag results idle     |          143.93 |         129.43 |       10.07%, larger drift |

Metric: owned Firefox process-tree AGX accumulated GPU execution time per wall second, not whole-device utilization, power or input latency. Four changes were compared together; their individual contributions cannot be added or inferred from this run. New/old sample ranges separated except Tags index; tag-results baseline drifted from 150.60 to 137.26ms/s, so its magnitude is less certain. RAF P95 remained at most 17.04ms; one old Tags-index sample had a 42.16ms interval, which does not establish a repeatable latency benefit. Blog old-mode shortcut changed color seven times per window including warmup, versus zero in the new mode. Hover assertions confirmed the old glow clock and the new static state. Numerical evidence and scripts are under `/tmp/anglefeint-firefox-probe/four-cyber/`. Candidate runtime remains unchanged and unreleased.

用戶另行授權後的本地 Firefox 往返對照完成 20 個有效樣本；首次被中斷的運行無有效採樣，不計入。四項一起比較，Blog 靜止／懸停／滾動 GPU 工作時間約降 7.5%／30.5%／6.9%；標籤目錄約 1.4% 且範圍重疊，無明確收益；標籤結果約 10.1%，但基線漂移較大，幅度仍有不確定性。該指標不是整機佔用率，也不能拆算各項獨立貢獻或推斷輸入延遲。確認新版入口零輪換、選中光暈靜態、源文件未變，無頁面錯誤、截圖、視覺測量或線上操作；保留四項修改，不新增運行時改動或發佈。

## 2026-12-08 Cyber low-value motion simplified

User authorized four targeted changes after the prior audit. Main fog gradients are merged into the existing base at neutral translation and midpoint group opacity 0.85, baked into the three non-overlapping tint stop alphas (0.119/0.051/0.051). The fog node, 20s drift and obsolete scene/reduced-motion selectors are removed; environment SSR and DOM now own only two static layers, with the public controller methods and owned-node cleanup retained. Card hover/focus keeps peak glow without the 0.45s opacity clock. Tags shortcut chooses its initial accent once per mount, retaining idempotence, cached-page state and teardown restoration while removing interval/observer/motion/hover clock machinery and the 1.5s color transition. Image-level hover outer shadows clipped by the wrapper are removed; wrapper tint/inset light, prepared cover crossfade, one-shot scan, cut corners, rain and sweeping lights remain. Existing effect modules own these changes; no new config, dependency, route coupling or runtime loop is introduced.

Selected validation covers shortcut restoration/cache lifetime, card feedback and atmosphere lifetime units, isolated Blog/Tags/container build/output, changed JS lint, documentation and formatting. Standalone browser expectations were updated to two static layers; no new browser/GPU/pixel test was run for this task. Earlier fog-hidden measurements are diagnostic and do not quantify this merged-static implementation's GPU benefit. No push or release is included.

用戶批准精簡四處低價值效果：主要霧光固定在中間透明度 0.85、位移歸零，三團不重疊漸變以預乘透明度直接繪入底色，刪除獨立節點及 20 秒時鐘，環境變為底色／暗角兩層；控制器及節點清理接口不變。卡片懸停／聚焦改為峰值常亮；標籤入口只在掛載時選色，刪除循環及其觀察／監聽，保留緩存恢復、冪等和清理還原；刪除被圖片容器裁切的外陰影。雨、光柱、封面變色和一次掃線、切角及容器內發光保留。實現仍由現有獨立模塊負責，不新增配置、依賴或循環。同步針對性測試和文檔；本輪不新增瀏覽器／GPU／像素測量，舊隱藏霧層數據不能作為本次合併後的收益，未推送或發佈。

## 2026-12-08 Additional beam crop rejected; main fog diagnostic

With explicit local Firefox GPU/offscreen-pixel consent, compared the existing centre-aligned beam crop with a further edge-aligned crop (about 6% smaller backing rectangles). Same-page ABBA measurements used Firefox 161.0.1 on the local M4, 1440×800, DPR 2 and 60Hz scheduling. Twenty-eight valid samples covered Blog cards idle/scroll and both tag routes idle, followed by separate fog on/off diagnostics. Owned Firefox process-tree AGX accumulated GPU time per wall second was the metric, not whole-device utilization, power, displayed FPS or input latency. Giscus was blocked; no screenshots, production mutations or deployment checks were performed.

The extra beam crop changed mean GPU time by −0.23% on Blog idle, +0.15% on Blog scroll, −2.49% on Tags index and −2.48% on tag results. Blog ranges overlap; the tag samples suggest only modest local savings. Thirty-two offscreen raster comparisons used SVG foreignObject containing Firefox-resolved CSS at four animation times, desktop DPR 1/1.5/2 and portrait DPR 2. Full-frame max-channel P99 differences reached 3/255 on desktop and 10/255 on portrait; sparse pixels reached 193/255 overall, and the worst portrait frame had 1.28% of pixels differing by more than 8/255. This method is not actual screen-compositor pixel identity. Given limited benefit and local raster differences, the additional edge-aligned crop and its gradient-angle compensation were reverted. The earlier centre-aligned crop, prepared Tags palette and deleted weak layers remain.

Temporarily hiding the retained main fog with the edge-aligned beams fixed reduced idle GPU time by 7.66% on Blog cards, 3.69% on Tags index and 7.68% on tag results; on/off sample ranges separated. These numbers isolate the visible fog's cost in those short windows, not a preserving-visuals optimization, not a static-fog comparison, and not the final centre-aligned candidate's exact marginal cost. Main fog remains unchanged. Recorded RAF P95 was at most 16.82ms with no intervals over 25ms; this does not establish presented-frame or scrolling-latency performance. Local numeric evidence: `/tmp/anglefeint-firefox-probe/edge-fog/` (`results.json`, `summary.json`, `pixels.json`); scratch artifacts are not shipped. No new runtime/configuration survives this experiment.

經用戶明確許可完成本地 Firefox GPU／離屏像素對照，共 28 個有效樣本；採用同頁 ABBA、1440×800、DPR 2、60Hz，統計 Firefox 自身進程樹的 GPU 累計工作時間，不是整機佔用率。進一步沿邊裁剪雖再縮小約 6% 的承載矩形，Blog 靜止／滾動基本無收益，兩個標籤頁僅約 2.5%。32 組離屏對照在手機比例視口出現更大的局部像素差異；方法為 Firefox 解析樣式後的 SVG foreignObject 離屏柵格化，不等於屏幕合成器逐像素驗收。綜合收益與風險，撤回本次追加裁剪及漸變角補償，保留此前中心對齊的裁剪、預調色和已刪除的弱效果。

單獨臨時隱藏主霧層，三個頁面靜止 GPU 時間約下降 3.7%–7.7%；這是關閉視覺效果的診斷，並非保持效果的優化，也沒有測試靜態霧層。該實驗固定的是追加裁剪光柱，不能把百分比直接當成最終保留版本的精確邊際成本。正式主霧層未修改；無截圖、線上操作或發佈。未新增最終運行時／配置；證據僅保存於本地臨時目錄。

## 2026-12-08 Final haze/flicker removal decision

Following the earlier light/overlay experiments below, the user explicitly requested complete removal of `cyber-haze` and `cyber-flicker`. The final working-tree candidate removes both entries from the shared environment list, their gradients/keyframes, Tags palette overrides, mobile timing and reduced-motion selectors. Environment SSR/DOM output is now only base, fog and vignette. Existing standalone browser-test expectations were updated to three layers, retaining fog pause/resume and ownership cleanup checks; the browser suite was not run for this deletion. Main fog, 48-drop rain, two lights and card-local hover/cover feedback remain independent. Historical measurements below precede these final removals; they are not evidence of the new GPU reduction. Current architecture/visual/reuse references describe the three-layer implementation. No configuration, dependency or release change accompanies this edit.

用戶在此前實驗之後明確要求完整刪除淡薄霧和背景閃動光暈，最終清理兩層節點聲明、漸變／關鍵幀、標籤配色、移動週期和減少動畫規則。環境 SSR／DOM 僅輸出底色、主要霧光和暗角三層；現有瀏覽器用例同步預期並用保留的霧光驗證暫停／恢復與清理，本次不運行瀏覽器套件。雨、雙光柱及卡片自身交互效果獨立保留。以下歷史數據均早於最終刪除，不代表刪除後的 GPU 收益；現行參考已同步為三層，不新增配置、依賴或發佈操作。

## 2026-12-08 Cyber light bounds and weak-overlay audit

Baseline: `e91aa386fdb05f1f2e4f3c322cf42627b97fc462` (0.41.4 source), compared with this uncommitted candidate. User authorized local Firefox GPU/pixel comparisons and overlay peak on/off screenshots. No production mutation, release or deployment inspection was performed.

`effects/cyber-spotlight/beam-geometry.js` owns build-time finite-sector geometry, `spotlight.css` owns generic paint/motion and `CyberSpotlight.astro` composes them. Reoriented beam rectangles retain roughly 52% of the original square area, preserving original pivots, finite far edges, outer clipping surface and sweep timing. This is geometry, not measured GPU allocation. `CyberAtmosphere.astro` retains route palette/timing/group-opacity ownership and supplies prepared RGB stops instead of Tags' whole-root hue/saturation filter. The initial quiet-overlay experiment was superseded by the user-requested full removal: the overlay layer, stylesheet/import, keyframes and Tags/reduced-motion overrides are deleted; shared environment/lifecycle orchestration remains independent. No configuration, dependency, runtime scheduler or starter-managed implementation is added. Current contracts are recorded in [reusable effects](REUSABLE_EFFECTS.md#cyber-spotlight), [visual behavior](VISUAL_SYSTEMS.md#cyber-light-bounds-and-removed-overlay) and [architecture](ARCHITECTURE.md).

The local Firefox 161.0.1/M4 check used 1440×800, DPR 2 and 60Hz scheduling. Same-page old CSS/markup restoration versus the actual candidate used before/after/after/before samples, resetting selected animation clocks to matching phases. Idle GPU ms/s averaged Blog 191.6→188.1 (about 2%, within variability), Tags directory 188.8→163.9 (about 13%) and Tag results 201.6→177.3 (about 12%). With prepared palette fixed, a separate geometry comparison averaged 170.4→164.7 (about 3%). Single-mode probes do not establish additive per-effect savings. These are short local idle windows, not complete long-period sweeps, scrolling/production gains, hardware utilization or presented FPS.

Thirty-two fixed-time actual CSS-compositor comparisons covered desktop DPR 1/1.5/2 and portrait DPR 2. Touched-pixel P99 max-channel differences were at most 7/255 for Blog and 3/255 for Tags; sparse high-contrast clipping/antialiasing edges reached 155/255 and 65/255 respectively. Appearance is close, not pixel-identical. Twenty overlay phase samples across Blog/Tags durations retained original opacity/transform; zero-alpha phases were hidden and nonzero phases visible. Peak on/off captures show a subtle purple/blue color lift rather than displaced page content. The visibility gate has no demonstrated isolated GPU gain.

After reviewing the peak screenshots, the user found the tint unnecessary and explicitly requested deletion. The final candidate contains no glitch runtime code or layer; environment DOM/SSR output is five layers, and the existing browser test expectations were updated from six to five without running a browser suite for this removal. All GPU/pixel/phase observations above precede deletion and do not quantify its isolated benefit. Current references supersede the earlier quiet-phase treatment.

A browser-only prototype bounded the three local flicker glows while retaining group alpha/timing; averaged changes were only 0.3% Blog/0.5% Tags. It was discarded. Fog, haze, flicker and rain implementation remain unchanged; they were not replaced by a static image or new canvas. Nine focused geometry/lifecycle/card/chrome tests passed; type diagnostics reported no errors or warnings. Additional validation is limited to isolated static build/output, selected lint, docs, formatting and source/link review. Candidate docs preserve inline English/Chinese counterparts; user setup, README translations, upgrade/tutorial surfaces and historical release entries do not need changes for this delta.

本輪以 0.41.4 源提交後的工作區差異為範圍，經用戶明確許可才運行本地 Firefox 性能、像素和閃光開關截圖。獨立構建幾何保留有限扇形、轉軸與時序，緊湊矩形約為舊面積的 52%，不等於 GPU 內存按此下降；通用光柱不引入路由，標籤適配器仍負責預調色、組透明度與週期。故障靜默階段實驗隨後被用戶完整刪除覆蓋層的決定取代；最終移除節點、文件／導入、關鍵幀和標籤／減少動畫覆蓋，環境輸出五層，原生命週期不變，不增加配置、依賴或時鐘。

同頁匹配起始相位的本地往返對照觀察到：標籤目錄／結果頁約下降 13%／12%，Blog 約 2% 屬波動範圍；固定配色的幾何單項約 3%。數據不是完整長週期、滾動、線上佔用率或幀率。32 幀 CSS 合成像素對照整體接近但邊緣不一致，不宣稱逐像素相同；20 個閃光階段保留原透明度和位移，峰值表現為淡紫藍提亮，靜默門控沒有測得獨立收益。局部光暈原型不足 1% 的變化不值得新增圖元，未合入，霧／薄霧／光暈和雨保持原實現。九項定向測試、類型檢查通過；同步負責文檔及內聯中文，安裝／配置／升級約定未變，不改 README 翻譯、教程和歷史發佈記錄。用戶審閱截圖後認為此偏色無保留必要，已完整刪除，相關瀏覽器測試預期同步為五層但本次未執行瀏覽器套件；上述性能及階段檢查均發生於刪除前，不能用於宣稱刪除後的 GPU 收益。正式發佈仍是獨立工作流。

## 2026-12-08 Unreleased static accents and network palette audit

Scope: the working-tree delta after `408f805d3295639b11168519b913985ad8ca90f3` (0.41.3 source preparation). This does not assert npm publication, starter delivery or demo deployment. Code, callers and focused tests were reviewed before reconciling documentation; the documentation helper reported no metadata errors.

| Source and observed boundary                                                                                                                                                                                                                             | Current reference                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `effects/ai-background/ai-network-palette.js` computes four fixed sRGB tones once; `ai-network.js` uses them without changing graph geometry, alpha, signals, timing or lifecycle. `ai-background.css` removes only the Canvas color filter.             | [Reusable AI background](REUSABLE_EFFECTS.md#article-ai-background), [architecture](ARCHITECTURE.md)                                              |
| `styles/about/{panel,palette}.css` paints the existing 3px divider statically; `scripts/about/decorations.js` observes only the directory. Removed title pseudo-element/keyframes require no replacement animation manager.                              | [About decoration ownership](VISUAL_SYSTEMS.md#about-decorative-paint-and-pause-ownership)                                                        |
| `components/decoder/DecoderReadings.astro` keeps static corner glow and hover/focus emphasis; `scripts/decoder/page.js` no longer mounts the deleted pulse-only readings adapter. Decoder control, history and independent SVG network remain unchanged. | [Decoder resources](VISUAL_SYSTEMS.md#decoder-reading-resources), [shared Decoder boundary](ARCHITECTURE.md#shared-decoder-optimization-boundary) |

Runtime paths above are relative to `packages/theme/src`. English and inline Chinese current references were synchronized in ARCHITECTURE, VISUAL_SYSTEMS and REUSABLE_EFFECTS. This repository's established inline bilingual structure is retained. Setup, configuration, commands, routing, i18n, SEO and consumer upgrade contracts did not change; README translations, tutorial/template surfaces and workflow guides need no edits for this delta. Broad helper propagation is not evidence that those contracts changed. Historical release/design entries below remain historical.

此前源碼準備之後的三組工作區修改尚未在本記錄中宣稱發佈：文章網絡用一次性配色替代整畫布濾鏡，About 標題線改為靜態，Decoder 閱讀卡片邊角保留靜態亮光及懸停／聚焦反饋並刪除僅服務脈動的觀察器。上表對應源碼、調用邊界和現行文檔；技術參考沿用內聯中英雙語。安裝、配置、命令、路由、多語言、SEO 與升級約定未變，不修改 README 翻譯、教程／模板及工作流規則；依賴傳播命中不等於這些事實發生變化，舊記錄仍作為歷史保留。

Reused implementation evidence (not rerun by this docs-only pass): 11 focused tests in `ai-network-resize.unit.test.mjs` and `animation-visibility.unit.test.mjs`, selected lint and one isolated build passed. The separately authorized local Firefox 161.0.1 / Apple M4 comparison used 1440×800 CSS pixels, DPR 2, a 60Hz scheduling setting and before/after/after/before first-screen idle samples. Article GPU execution time averaged 302.5→238.5 ms/s (about 21% lower); About averaged 117.5→46.0 ms/s (about 61% lower). These process-tree GPU-time observations are not hardware utilization, scrolling results, real high-refresh-device acceptance or universal gains. The About change intentionally removes motion while retaining a bright divider.

The authorized offscreen color check used DPR 1/1.5/2 and seven times (21 frames), comparing the new palette with the old renderer through a same-parameter Canvas2D filter surrogate. It did not capture the CSS compositor's output or screenshots. Across touched-pixel observations, 99% had at most 1/255 visible channel difference; alpha matched, but localized overlap differences reached 20/255. This supports a close approximation, not pixel identity. Exact final CSS composition, other devices and the reporting user's Firefox scrolling remain unverified.

複用此前已完成的 11 項定向測試、lint、隔離構建及獲准的本地 Firefox 對照，本次文檔輪不重跑。上述 GPU 數據為首屏靜置下的進程樹執行時間，不是硬件佔用率、滾動測試或普適收益；About 靜態分隔線確實取消了移動。離屏顏色對照以同參數 Canvas2D 濾鏡作為參考，未捕獲 CSS 合成器輸出，也未截圖；21 幀有效圖形像素中 99% 色差不超過 1/255，透明度一致，少量交叉處最大差異 20/255，不能宣稱逐像素相同。其他設備及反饋者的實際滾動體驗仍待驗證。本輪只選文檔元數據、格式、鏈接和差異檢查，不運行瀏覽器、構建或發佈流程。

## 2026-12-07 Unreleased rain, preview and terminal refinement audit

Baseline: published 0.41.1, source `fe687cd38e70917937771d3f003855e2b583b693`, compared with the current working tree, including untracked phase-planning and renderer-test files. These refinements remain unreleased; the historical 0.41.1 records below do not describe their delivery. The documentation helper initially selected 16 changed inputs, 31 direct candidates and 90 propagated candidates, with no metadata errors. Candidate selection is broad; source/callers/tests determine which descriptions change.

| Observed implementation and checks                                                                                                                                                                                                                                           | Responsible current documentation                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `effects/matrix-rain/{glyph-phases,head-glyph-atlas,head-glyph-cache,matrix-rain}.js`: exact quarter-step phases, bounded demand batches, native fallback and independent lifetime; `tests/matrix-rain-head-cache.test.mjs`, `tests/matrix-rain-render-equivalence.test.mjs` | [Reusable cache contract](REUSABLE_EFFECTS.md#matrix-rain), [architecture](ARCHITECTURE.md), [visual decision history](VISUAL_SYSTEMS.md#fractional-dpr-head-cache-2026-12-07) |
| `styles/fragment-signal.css`, shared initial/paged preview markup: fixed entry/window heights, bounded intact thumbnail frame, whole-record green emphasis and one-shot CSS signals; existing fragment preview/page tests                                                    | [Homepage preview behavior](VISUAL_SYSTEMS.md)                                                                                                                                 |
| `scripts/blogpost/hero-intro.js`: current reduced sample only, invalidated by real base preparation; final composition and timing unchanged; `tests/hero-image.unit.test.mjs`                                                                                                | [Cover assets](BLOG_COVER_ASSETS.md#article-edge-derivatives), [architecture](ARCHITECTURE.md)                                                                                 |
| `scripts/terminal/{controller,renderer}.js`: focused/scrollable/visible transcript wheel interception; unchanged DOM writes skipped, one measurement reused within normal transcript draws; `tests/terminal.test.mjs`, `tests/terminal-renderer.unit.test.mjs`               | [Terminal lifecycle](VISUAL_SYSTEMS.md#reusable-terminal-and-about-lifecycle)                                                                                                  |

Runtime paths in this table are relative to `packages/theme/src/`; test paths are repository-relative. Corrected two stale current-reference claims that the About terminal still used Canvas and the project overview’s natural-size hero description. Technical references retain inline Chinese counterparts. Reader footer measurements remain live and can add reads; there is no cross-frame layout cache or incremental history rewrite. The hero still draws at its existing scheduling rate. Blur, mirror, article/Decoder networks, particle counts, audio transport, routes, SEO, configuration and public interfaces are unchanged.

核對範圍為已發佈 0.41.1 之後的工作區差異，不把尚未發佈的優化寫成已交付。源碼／調用者／測試對應上表四組：精確相位的分批列頭緩存、固定高度的首頁碎片預覽、僅當前檔位的封面縮圖複用、按需滾輪監聽及 DOM 重複寫入／同次測量複用。修正兩處仍稱 About 終端為 Canvas 的現行說明，以及項目總覽仍稱頭圖按自然尺寸繪製的描述，並保持技術參考的內聯中文同步。閱讀模式頁腳仍實時測量，不增加跨幀佈局緩存、歷史增量算法或封面幀率上限；不改模糊、鏡面、網絡背景、音頻、路由、SEO 或公開配置。

Earlier implementation validation is reused as evidence, not rerun or expanded by this documentation task: 25 focused rain tests, 24 hero/terminal tests, selected lint and a successful 1089-page build. Authorized local Firefox rain comparisons found reduced callback cost at fractional DPR; 33 glyph/phase groups differed by at most 5/255 per channel, with an oversized layer intentionally using native drawing. These are local observations, not pixel identity, presented-FPS measurements or a universal speedup. The final three hero/terminal changes have operation-count/unit coverage, without a new browser regression; current preview styling was iterated through user feedback, without an agent screenshot check. This documentation pass selects metadata, formatting, local-link and diff checks only.

複用此前已完成的定向測試、lint、構建與獲准的代碼雨 Firefox 證據，不冒充本輪重跑。代碼雨像素對照最大通道差 5/255，非逐像素相同；幀回調數據不代表完成顯示的幀率或所有設備收益。最後三項封面／終端優化僅有工作量及單元驗證，未追加瀏覽器回歸；預覽樣式由用戶反饋迭代，未自行截圖。本文檔輪只選元數據、格式、本地鏈接及差異檢查。

Candidate dispositions: update architecture, reusable-effects, visual-system, cover-asset and project-overview references plus this dated audit. Leave agent/workflow/schema/release-tool guides unchanged because permissions, commands and process are unchanged. Leave README translations, upgrade/setup/config guides and tutorial/template surfaces unchanged because no user action, label, install or configuration contract changes; no demo traversal or tutorial-wide comparison was performed. Preserve historical release/design ledgers and unrelated feature references; a propagated dependency alone does not change their claims. No version bump, changelog release entry, publish or push belongs to this pass.

候選處理：更新上述負責文檔及本核對記錄；流程／代理／元數據規則無變化，不重寫；安裝、升級、配置、標籤及用戶操作無變化，不改 README 翻譯和教程／模板，也未遍歷 demo 或全面教程比對。歷史發佈／設計記錄及無關特效文檔保持原樣；依賴傳播命中不等於事實變化。本輪不升版本、不追加發布條目、不發佈或 push。

## 2026-12-07 0.41.1 cover, media, Decoder and menu reconciliation

Review the uncommitted delta after 0.41.0 against current source/callers/tests. The shipped candidate uses nonuniform complete cover fill, no backdrop derivative, optional-edge pixel reveal, pause-excluded intro time, one directly joined 4.2s Red Queen film without boot warmup/window-load dependency, per-play shared Decoder glyph caching, lazy history, card visibility binding and a Fragments-only static material skin. Reconcile English/Chinese current references and upgrade guidance; preserve historical release ledgers, setup READMEs and nine-language tutorial/template copies because no configuration/label/command contract changes. Package file ownership includes the added runtime modules/assets, so no new copied starter implementation path is added. The final MP4 receives offline timestamp/decode/faststart verification; release results and exact identities remain local evidence/GitHub Release, not fresh browser or demo claims.

核對 0.41.0 後未提交差異，以源碼／調用者／測試為準：頭圖整圖非等比例拉伸且沒有雙層派生背景；邊緣缺失仍重組、暫停不計時；紅皇后單條 4.2 秒直接銜接，無橢圓預熱及整頁加載依賴；Decoder 共享圖集、按需歷史及卡片可見性管理；Fragments 專屬靜態材質菜單。同步現行中英文參考和升級說明，保留歷史賬本及無配置／標籤／命令變化的 README、九語教程和模板。新增運行文件由包現有文件範圍交付，不復制到 starter；媒體進行離線逐幀／時間戳／faststart 檢查，不擴展為瀏覽器或 demo 驗收結論。

## 2026-12-07 Authorized local Firefox native-media/text comparison

User explicitly requested local Firefox before/after performance, visual and interaction checks. Firefox 161.0.1 ran headed at 1440×1000 against the task-start snapshot and current source, in ABBA order, with two samples per version. Across 120 input events per version, synchronous terminal input work averaged 4.09ms → 0.34ms; input-to-next-rAF averaged 5.19ms → 3.59ms. Whole-page mean frame intervals were 3.94ms → 3.68ms for About and 3.82ms → 3.67ms during Red Queen replay. These are local development observations with instrumented APIs and coarse timers, not production CPU/decoder measurements, paint-completion latency, statistical significance or 100× claims. Red Queen Canvas calls during each nine-second replay window fell from 2197–2213 to zero; native media decoding remains browser work. First-sequence source bodies were 2278495 → 935038 bytes; dev-server replay re-requested MP4s, so those bytes must not be described as a measured repeat-play cache saving.

用戶明確授權本地 Firefox 前後性能、視覺及交互檢查，以任務開始快照和當前代碼做 ABBA 兩輪。每版 120 次輸入的同步處理均值為 4.09→0.34ms，輸入到下一次 rAF 為 5.19→3.59ms；About 整頁平均幀間隔 3.94→3.68ms，紅皇后重播期間 3.82→3.67ms。數據來自帶 API 採樣、計時精度有限的開發環境，不是生產 CPU／解碼耗時、完成繪製延遲、統計顯著性或百倍結論。紅皇后每次九秒窗口的 Canvas 調用從 2197–2213 次變為零，但原生解碼仍有開銷；開發服務器重播會重新請求 MP4，不宣稱重播緩存收益。

Real background clicks and keyboard input verified command/reader activation, PageDown at 390×600, :q/Enter and Escape. Red Queen played both 2.1s clips, collapsed/replayed, paused with stable currentTime while its actual tab was hidden, resumed on return, removed media at 390px and re-mounted on desktop. Scoped screenshots were inspected for both versions. No page errors were observed in the ABBA samples. This is desktop Firefox narrow-viewport coverage, not an iOS/touch-device or public-demo acceptance.

Browser checks found a native-reader footer defect: viewport whitespace inflated short-document row totals, and resizing did not refresh the footer until scrolling. The renderer now measures a bounded reader-content child, updates/clamps footer state on resize, and clears that text on exit/disposal. A focused regression test covers content totals, resize and scroll clamping; Firefox recheck confirmed 1–15/15 on desktop and immediate 1–18/28 on narrow layout. Evidence and diagnostic scripts remain ignored under `acceptance-results/native-refactor/`; the user's current local server stays running on port 4321.

真實鼠標與鍵盤驗證進入閱讀、窄屏翻頁及兩種退出方式；紅皇后兩段播放、收起重播、真實標籤隱藏暫停／恢復、窄屏釋放媒體及桌面重新掛載均通過。檢查發現閱讀器短文行數包含空白、縮放後提示延遲更新，已在呈現模塊修復並增加回歸測試，退出／銷燬清空文本；Firefox 複測桌面 1–15/15、窄屏即時 1–18/28。證據保留在忽略目錄，本地 4321 服務繼續運行。這不替代 iOS 真機觸控和線上驗收。

## 2026-12-07 Native media/text refactor

User authorized implementing native Red Queen video, native DOM terminal presentation, cover edge preprocessing, CSS ownership cleanup, bundled music delivery, resource-scope consolidation and asset compression. Before edits, a task-start snapshot was stored at `/tmp/anglefeint-before-native-refactor.tgz`; it includes earlier uncommitted work, so Git reset is not an appropriate rollback for this task. No publication/push or browser acceptance was requested.

用戶授權執行原生視頻、DOM 終端、構建邊緣圖、CSS 歸屬清理、音樂打包、資源工具收斂與素材壓縮。改動前保存本輪快照，回退必須保留前面未提交的優化，不能用 Git reset 覆蓋整個工作區。本輪未授權發佈／push 或瀏覽器驗收。

Red Queen removes its manual ImageDecoder pool, Canvas frame loop and hidden polling. Core plus pool shrinks from 758 to 181 physical JS lines. Original sources remain available, while default MP4 delivery is 935038 bytes versus 2278495 bytes for the original pair (about 59% less). Offline decode verifies 30/42 frames and 2.10s each. The native image fallback preserves source-string compatibility but only offers the existing 1400ms fallback window, not exact timing for arbitrary GIFs. Native codecs and CSS overlays are not pixel-identical claims.

紅皇后刪除手寫解幀池、逐幀 Canvas 和隱藏輪詢，核心連同池從 758 行變為 181 行；頁面默認素材從 2278495 字節減為 935038 字節，約減 59%，離線解碼核對 30／42 幀與各 2.10 秒。原素材保留，圖片回退不承諾任意 GIF 的精確時序；原生編碼和 CSS 疊層不宣稱像素完全一致。

Terminal controller/view/cursor code shrinks from 620 to 490 JS lines. Command parsing, filesystem, session, bounded document loading, history/completion and host window commands remain separate; browser layout/scrolling and a CSS cursor replace custom wrapping/backing/patch work. Older canvas mounting hosts receive an adjacent DOM surface without context acquisition. Native layout does not itself prove faster frames or identical wrapping. Music source modules remain separate but Vite now owns delivery; the optional Matrix visual remains lazy. About lifetime delegates resource cleanup only, not route/window state. Cyber shell loses card ownership; base card rules move into the list stylesheet, removing overridden glow/glitch definitions rather than deleting the current shared feedback effect.

終端控制／呈現／光標代碼從 620 行變為 490 行，命令、文件系統、會話、文檔上限、歷史補全與窗口命令不合並；排版、滾動和光標由 DOM／CSS 承擔。舊 Canvas 宿主以同級 DOM 適配，不創建上下文，不承諾排版像素一致或實測更快。音樂源碼仍獨立，構建器負責交付，Matrix 特效仍延遲加載；lifetime 只複用資源清理，不集中頁面狀態。Cyber 外殼移除卡片歸屬，刪除被現有反饋覆蓋的陰影／故障定義，保留當前發光層。

Cover edges reuse the existing responsive variants, static namespace and export checks; a disposable cache stores per-variant Sobel output. Client preparation now has no pixel readback and only three backing buffers. Exactly one matching edge is requested lazily/at low priority; this adds a request and does not guarantee lower total load time. No generated edge cache or original image bytes need changing in consumer source. Idle avatar WebP uses lossless encoding and retains 65 frames/8660ms at 764690 versus 886544 bytes. An unreferenced left-facing prototype was kept outside the runtime package. FFmpeg is a temporary maintainer tool; consumer builds acquire no dependency. Original assets retained for compatibility mean npm archive size is not claimed to shrink with page payload.

邊緣圖複用原封面派生和靜態導出，客戶端無像素回讀、只剩三張 Canvas；按當前源低優先級請求一張邊緣圖，增加請求、不承諾總加載時間降低。無需修改用戶原圖或提交邊緣緩存。待機 WebP 保留 65 幀／8660ms，從 886544 減至 764690 字節；未引用左向樣稿不進入包。FFmpeg 僅是臨時維護工具，不進普通構建依賴；包內保留原素材，因此頁面體積節省不等於 npm 包縮小。

Focused tests cover native playback/error/visibility/teardown, terminal commands and safe reader DOM, legacy mounting, cover cache integrity/path boundaries, responsive image framing, Blob audio/session behavior and About/shared lifecycle. Existing browser terminal coverage was adapted but not executed. Native media and DOM appearance/performance require user-owned local/demo acceptance; no 100× or measured FPS gain is asserted. The source-tree comparison excludes AppleDouble archive metadata, tests, documentation and binary assets.

定向檢查覆蓋播放／錯誤／隱藏／銷燬、命令和安全文本、舊宿主、封面緩存及路徑邊界、響應式構圖、Blob 音頻會話和 About 生命週期；已有瀏覽器用例已適配但未執行。原生視頻與 DOM 的觀感及性能仍需用戶本地／demo 驗收，不宣稱百倍或實測幀率；源碼行數比較排除歸檔元數據、測試、文檔和二進制素材。

## 2026-12-07 About Contact command and decorative paint

User approved replacing the two crossing Contact lines with the terminal-command proposal and optimizing CRT/title/directory work, preserving other effects and excluding Decoder network changes. Contact is now a small standalone presentation component with the unchanged localized native anchor, decorative aria-hidden prompt/brackets and shared BlinkCursor; no text noise or connection-state claim is added. About's decoration adapter observes stable containers, not the orbiting runner, and does not duplicate the shared cursor binding. CRT fixed-alpha/opacity and title-beam transform mappings retain original numerical endpoints, periods and easing.

用戶明確批准替換 Contact 兩條穿字線並優化 CRT、標題掃光和目錄裝飾，要求保留其他效果且排除 Decoder 網絡。獨立呈現組件保留本地化原生鏈接，提示符／括號／複用光標對輔助技術隱藏，不增加文字亂碼或連接狀態暗示。About 適配器觀察固定容器，不追蹤移動光點，也不重複綁定共享光標。CRT 的固定色透明度及標題平移保留原數值端點、週期和緩動。

Selected non-browser checks cover stable-target visibility/pause/disposal, sampled alpha equivalence, sweep positions over multiple widths and existing About startup/shared lifecycle behavior. Built HTML is inspected for native links, localized accessible labels and decorative aria-hidden semantics. Browser visual acceptance and actual speedup remain unmeasured; no screenshot or browser regression is run by default.

所選非瀏覽器檢查覆蓋穩定目標可見性／暫停／銷燬、透明度採樣等價、多寬度掃光位置及原 About 啟動／共享生命週期；構建 HTML 核對原生鏈接、本地化可訪問名稱和裝飾隱藏語義。未默認運行瀏覽器或截圖，視覺驗收及真實提速沒有實測。

## 2026-12-07 Shared clocks and resize ownership

User authorized the remaining reviewed candidates and the two boundary cleanups, preserving visuals and excluding Decoder network rendering. Terminal queued size notifications now share one frame; unchanged values retain resources, and changed padding invalidates only the cursor capture/layout as needed without reallocating its buffer. The explicit resize path remains synchronous. Home is the sole document/media lifecycle owner for the border; local visibility observes intersections only. ThemeFrame selects shared decorative cursors and music LEDs without importing audio. Tag links own disposable controllers; chrome measurement is source/target driven and restores prior inline properties. No new effect clock, user configuration, external dependency or Decoder network modification is introduced.

用戶授權剩餘候選項及兩個邊界整理，要求保留視覺並排除 Decoder 網絡。終端尺寸通知按幀合併，不變時保留資源，僅必要時失效局部緩存，不重複分配光標緩衝，顯式尺寸更新仍同步。首頁獨佔邊框頁面／媒體生命週期，本地模塊僅觀察交集；ThemeFrame 選擇共享光標和音樂指示燈，不導入音頻；標籤鏈接獨立擁有可銷燬控制器，導航測量按傳入源／目標執行並還原樣式。不增加效果時鐘、用戶配置、外部依賴，也不修改 Decoder 網絡。

Non-browser focused coverage includes unchanged sizing, padding/DPR changes, burst coalescing, queued-work cancellation, original CSS restoration, per-link timer deduplication/teardown, shared decorative freeze/resume, and zero duplicate border document subscriptions. Article composition coverage was updated for the independently mounted decorations and verifies motion changes do not remount them. This is technical lifecycle/command evidence, not visual acceptance or measured FPS gains.

非瀏覽器定向檢查覆蓋相同尺寸、內邊距／DPR 改變、通知合併、待執行任務取消、原 CSS 還原、單鏈接定時器與清理、共享裝飾凍結／恢復、邊框無重複頁面訂閱；文章組合測試補入獨立裝飾掛載，驗證動畫偏好變化不重掛裝飾。以上是生命週期與命令層證據，不等同視覺驗收或幀率實測。

## 2026-12-07 Remaining local-effect work

User authorized the remaining small-effect optimizations except Decoder network changes. Terminal cursor work uses a tiny DPR-aligned pixel patch rather than another full-terminal surface; numeric reveal hoists constant drawing state without a glyph atlas. Local CSS visibility ownership serves article decorations and Home border pause/resume. The border's active conic painting is retained: a diagonal-sized rotating texture could trade painting for substantially more surface memory, so this change does not claim an active-scan speedup. Progress-modal delay is retained while collapsed/hidden and released on teardown. Existing close/switch cleanup was already present; it was not a previously unbounded closed-modal loop.

用戶授權處理剩餘小特效，排除 Decoder 網絡。終端使用 DPR 對齊的小塊像素緩存，不引入整屏緩衝；數字解碼只整理固定狀態，不增加字形圖集。獨立可見性模塊管理文章裝飾及首頁邊框暫停。邊框可見時仍按原錐形漸變繪製，避免旋轉大紋理增加資源佔用，因此不宣稱可見掃光提速。進度彈窗補充摺疊／隱藏暫停並保留剩餘等待，原有關閉／切換清理本已存在，不把它描述為關閉後無限運行的舊缺陷。

Focused tests compare seeded numeric paint commands against a frozen pre-change fixture, test cursor restoration on a small software surface and through the controller, and cover visibility, BFCache-style freeze/resume, reduced motion, modal completion and stale callbacks. These are non-browser technical checks; they do not establish real font pixel equivalence or a measured frame-rate gain. Browser/visual acceptance remains user-owned under the validation policy.

定向測試對比固定隨機種子的數字繪製命令，使用小型軟件表面及控制器測試光標恢復，並覆蓋可見性、頁面凍結／恢復、減少動畫、彈窗完成及過期回調。這些非瀏覽器檢查不等於真實字體像素對比或幀率實測，視覺驗收仍按驗證策略由用戶負責。

## 2026-12-07 White rabbit demand initialization and replay reuse

User asked to prioritize unused first entry, ordinary page repaint, replay without refresh and bounded retained resources, aiming for a 100× improvement without changing the effect. WhiteRabbit now starts with a zero-sized Canvas and creates its context only on an eligible trigger; JS imports, event binding and SVG remain eager as before. Inactive mount/resume/pause/reset does no Canvas acquisition, path sampling, geometry read or animation scheduling. This removes unused native Canvas preparation, not JavaScript loading.

用戶明確關注首次進入但未展示、頁面重繪、同頁重複使用與緩存，目標為百倍優化。白兔 Canvas 初始 backing 為零，只在有效觸發時創建上下文；腳本、事件綁定和 SVG 仍按原流程加載。未激活的掛載／恢復／暫停／reset 不創建上下文、不採樣、不讀尺寸、不排幀，消除的是無用 Canvas 準備，不是 JS 下載。

`effects/white-rabbit/rabbit-silhouette.js` owns native SVG-space sampling, with one save/identity-transform/restore scope and the unchanged 56-point grid. The controller retains only current-path normalized points/particle objects, updates original random values and scales positions at every trigger, and rewrites backing dimensions only when changed. Path changes replace that one shape; CSS size/DPR changes reuse it. Completion/leave/pause clears dirty pixels once and returns to SVG; ordinary repaint does not rerun preparation. Dispose releases backing/context/particles/listeners/frames; stale callbacks remain inert. There is no global/historical bitmap cache, extra frame loop or new site configuration.

獨立採樣模塊只處理 SVG 空間的原 56 點網格。控制器按需保留當前 path 的歸一化點／粒子對象，每次觸發按原順序刷新隨機值並按尺寸縮放；尺寸不變不重設 backing。path 變更替換當前數據，CSS 尺寸與 DPR 變化無需重採樣。完成、離開與暫停只清一次髒像素並返回 SVG，普通重繪不重播；退出釋放 backing、上下文引用、粒子、監聽和幀。沒有歷史／全局圖片緩存、新循環或配置。

Four original modes, 1s duration, 30fps throttle, DPR cap, trajectories, glyph/color/glow and responsive placement remain. Reusing sine results and moving fixed font/alignment/shadow-color setup out of the draw loop preserves effective paint commands. Valid markup returns a controller before checking Canvas support; missing 2D on first use leaves SVG and avoids repeated acquisition, instead of returning undefined eagerly. The declaration and reference document this lazy fallback contract. The homepage adapter still owns grouped pause/resume and one resize listener; rain, mirror and avatar effects are unchanged.

四種模式、1 秒時長、30fps 節流、DPR 上限、軌跡、文字／顏色／發光及響應式位置保持。複用正弦計算、將固定畫筆狀態移到準備階段後，有效繪製指令不變。合法結構先返回控制器，首次使用缺少 2D 時保留 SVG 並避免重複請求上下文，不再在掛載時提前返回 undefined；類型註釋及參考文檔已說明這一按需後備契約。首頁適配器仍統一管理暫停／恢復與單一 resize 監聽，代碼雨、鏡面及頭像特效不變。

`tests/white-rabbit.unit.test.mjs` compares seeded paints against the frozen previous implementation through four modes, replay, resize/DPR and path changes. It covers idle nine-rabbit mounts, 100 replays, keyboard/pointer/touch, reduced motion, hidden/zero-sized hosts, unavailable Canvas, pause and final disposal, late callbacks and sampler restoration. The 100-replay case reduces hit tests from 5,600 to 56 and backing writes from 200 to 2, preserving random calls; this is a 100× reduction in those repeated operations, not a whole-effect timing claim.

針對性測試對照凍結原實現，覆蓋四種模式、重複觸發、resize／DPR、path 變化，以及九個未用實例、100 次重播、鍵盤／指針／觸摸、減少動態、隱藏／零尺寸、上下文不可用、暫停／退出、遲到回調與採樣狀態恢復。100 次重播命中檢測從 5,600 次降到 56 次，backing 寫入從 200 次降到 2 次，隨機調用不變。這是兩項重複操作的百倍減少，不是整個特效或首頁百倍提速。

User explicitly approved local Firefox checks without screenshots. Firefox 161.0.1 headless, viewport 1440×815/DPR 1, ran ABBA on the same complete Home through a local proxy. Each mode ran a real one-second animation and then a 500-trigger preparation batch. White-rabbit startup context requests were 9 before vs 0 after, with nominal initial backing dimensions 405,000 vs 0 pixels; these are dimensions, not measured resident memory. Across both samples per variant, 4,000 repeated preparations took 144ms before vs 38ms after (about 3.79× for that batch). After four rabbits were used, unused canvases retained zero dimensions and only those four had contexts. First-trigger and per-frame measurements were near the browser's 1ms timer granularity, so no reliable speedup is claimed for either; all four modes produced animation samples and no page errors. No screenshot, pixel-equality or whole-page-FPS claim is added.

此次 Firefox 檢查有用戶單獨明確確認，不截圖。使用 Firefox 161.0.1 無頭模式、1440×815／DPR 1，通過本地代理按 ABBA 順序訪問同一完整首頁。每種模式先運行真實一秒動畫，再做 500 次觸發準備批次。首次進入白兔上下文請求從 9 降至 0，初始名義 backing 尺寸從 405,000 像素降至 0，並非進程常駐內存測量。兩次樣本合計 4,000 次重複準備從 144ms 降至 38ms，批次約快 3.79 倍；僅實際用過的四隻創建上下文，其餘 backing 仍為零。首次觸發與逐幀計時接近 1ms 時鐘粒度，不據此聲稱提速倍數；四種模式均有動畫樣本且無頁面錯誤，不添加截圖、像素一致或整頁幀率結論。

Raw observations and the isolated runner are kept locally under ignored `acceptance-results/rabbit-performance/2026-12-07-firefox.json` and `firefox-abba.mjs`. A preliminary native-focus probe had no animation callbacks and is not used for animation conclusions; final measurements used the component's pointer event entry and explicit equivalent reveal opacity. The existing dev server was retained; only the benchmark browser/proxy were closed. ARCHITECTURE, REUSABLE_EFFECTS, VISUAL_SYSTEMS and Unreleased changelog describe current behavior; user setup, starter manifest and historical release records require no change. Source/type/doc/static-output checks are separate from npm/starter publication.

原始數據及獨立運行器保存在忽略的 acceptance-results/rabbit-performance。本次初步原生焦點探針沒有動畫回調，未用於動畫結論；最終通過組件指針事件入口並顯式施加等效展示透明度取樣。保留原開發服務，僅關閉測試瀏覽器與代理。責任文檔及 Unreleased changelog 已同步；用戶安裝、starter 清單及歷史發佈記錄無相關修改，源碼／類型／文檔／靜態產物檢查不代表 npm／starter 已發佈。

## 2026-12-07 Matrix rain offscreen work and Firefox comparison

User requested a 100× rain-performance improvement while the existing visible-effect contract remains in force. Source baseline is `f6a2f56`. A per-column tail-strip experiment was implemented and tested, then discarded: its local Firefox ABBA paint mean fell from 5.117ms to 4.506ms (11.95%), but added 162 canvases / 1,356,481 backing pixels and one 79ms steady-sample callback. This did not justify the added raster cache and lifecycle complexity. It is not the shipped/current implementation.

用戶提出百倍優化目標；先前密度、速度、發光及鏡面約束繼續保留。基準源碼為 f6a2f56。曾實現整列尾跡緩存並做對照，但平均繪製僅改善約 12%，增加 162 張畫布及 1,356,481 像素 backing，穩定採樣還出現一次 79ms 回調；收益不足以保留額外緩存和生命週期複雜度，已撤回實現與對應測試，不作為當前能力。

The retained change is the independent `effects/matrix-rain/glyph-bounds.js` metric helper and its renderer adapter. It measures every character once per font epoch, preserves ink/glow at edges and skips only fully offscreen paint calls. Column simulation, random ordering, visible glyph styles, head-atlas behavior, FPS configuration and mirror code/subscriptions are retained. Missing/unready font metrics use the existing native path. No new image buffer, feature switch or starter-managed implementation is added.

最終保留的是獨立字符範圍模塊與代碼雨適配：按字體失效週期複用度量，保留邊緣墨跡／發光，只跳過完全不可見的繪製。運動、隨機順序、可見字符樣式、列頭圖集、FPS 配置及鏡面代碼／訂閱均保留；字體未就緒或度量不支持時回退原路徑。不新增圖片緩存、配置開關或 starter 受管運行時文件。

The user explicitly approved a local Firefox timing/frame-interval comparison without screenshots. Installed Firefox 161.0.1 ran headlessly with a fresh temporary profile and a local proxy over the existing dev server. Both variants used the full same Home page, a seeded rain RNG and unchanged mirror source. ABBA order used 6 seconds of warmup and 10 seconds of sampling per run, at actual viewport 1440×815 / DPR 1. Instrumentation measures synchronous rain paint work before shared subscribers; it does not wait for GPU completion. Weighted mean paint time was 5.435ms before and 4.876ms after (10.28% lower, about 1.11× throughput for that callback). Mean painted-frame interval was 25.349ms vs 25.062ms, essentially unchanged; active offscreen buffer count/backing pixels stayed at 4 / 2,038,800. These results do not demonstrate 100× acceleration, broad FPS gains or mobile behavior. The existing user dev server was retained; only the benchmark's own browser/proxy were closed.

此次瀏覽器檢查有用戶明確確認，使用已安裝 Firefox 161.0.1、獨立臨時配置和本地代理，不截圖、不改原鏡面。實際視口 1440×815／DPR 1，按 ABBA 順序每輪預熱 6 秒、採樣 10 秒；固定代碼雨隨機種子，保留完整首頁。同步繪製回調均值從 5.435ms 降至 4.876ms，減少約 10.28%，並非百倍；採樣不等待 GPU 完成，不能作為總 GPU 開銷結論。幀間隔約 25.349ms／25.062ms，基本不變；活動離屏畫布數及像素量保持 4 張／2,038,800，不推斷移動端收益。保留用戶已有開發服務，只關閉本次獨立瀏覽器與代理。

Local raw observations and the isolated runner are retained under ignored `acceptance-results/rain-performance/2026-12-07-{offscreen,tail-strips}.json` and `firefox-abba.mjs`. They are local evidence, not a release gate or publication record. Targeted metric/renderer/head-cache tests cover geometry, visible ordering, random state, resize and lifecycle; ARCHITECTURE, REUSABLE_EFFECTS, VISUAL_SYSTEMS and Unreleased changelog describe only the retained change. Consumer setup and configuration are unchanged; npm/starter and visual screenshot acceptance are not implied.

原始數據與獨立運行器保存在忽略的 acceptance-results/rain-performance 中，作為本地證據而非發佈憑證。度量／繪製／列頭針對性測試覆蓋範圍、可見順序、隨機狀態、resize 及生命週期；責任文檔只描述最終保留方案。用戶安裝與配置無變更，不聲稱 npm／starter 發佈或截圖視覺驗收。

## 2026-12-06 Page performance, mobile reading and cover sampling documentation

Reviewed source range: `fd40097..f6a2f56` (the three source commits after 0.40.0). The explicit committed file list, rather than the clean worktree, was supplied to `suggest:docs`. Broad metadata matches include historical releases and maintenance guides; they are review candidates, not instructions to rewrite every document. No propagated-only documents were reported. This audit changes documentation only and does not claim npm/starter publication, browser acceptance or a measured performance gain.

核對範圍為 0.40.0 之後三次源碼提交 `fd40097..f6a2f56`，以顯式提交差異調用建議器，不因工作區乾淨而遺漏已提交變更。按配置／路由、視圖／樣式、腳本／資源及測試入口逐項核對，廣域命中的歷史發佈及維護文檔只按職責審閱，不批量重寫；建議器未報告僅傳播命中的文檔。本輪只修改文檔，不改變運行時，不聲稱 npm／starter 交付、瀏覽器驗收或實測性能提升。

| Area / 範圍                                                          | Code and documentation disposition / 代碼與文檔處置                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home performance and retired navigation passage / 首頁性能及移除轉場 | Existing ARCHITECTURE, VISUAL_SYSTEMS, REUSABLE_EFFECTS and Unreleased upgrade notes retain rain atlas ownership, resize reuse, mirror shared frames, pointer-wake removal, avatar eligibility and direct navigation. The removed enableHomePassage field is absent from current public references/templates; Home previews and About Oracle retain their separate interaction-loaded player. 已有說明保留上述邊界，不將移除首頁跳轉轉場誤寫為刪除全部播放器。                                                                                                                                 |
| Blog/Tag presentation and loading / 列表、標籤與封面加載             | Correct ARCHITECTURE's stale claim that BlogCards was unchanged: it now supplies one shared highlight surface. Preserve the documented shared List rows and tag-only page chrome. Update all nine config-blog-list articles and matching templates: saved List leaves templates inactive; Cards activates covers and retains loaded images. 修正共用組件與實際加載方式，保留已有視圖存儲及無 JavaScript 後備說明。                                                                                                                                                                             |
| Independent Fragments / 獨立片段場景                                 | StarCraftShell, its scene styles and pagination remain independent of Cyber effects; neutral pagination model/jump behavior is shared. Correct nine config-fragments articles/templates: only window/jump settings apply, style.* does not; feed dates/copy/share use detail URLs while old hash lookup remains supported; homepage preview uses three-entry pages with a separate archive link. Correct the outdated Chinese stable-link description in ARCHITECTURE. 保留 ID、討論及舊哈希兼容，不再將八個賽博分頁字段統稱為片段有效配置；修正仍把首頁分頁器寫成已顯示條數歸檔鏈接的舊說明。 |
| Mobile article reading / 手機文章閱讀                                | Existing article-tables helper/CSS and header-height observer explain static table wrappers, column widths and header-relative toast placement. Extend UPGRADING with these compatible changes and custom-CSS considerations. No scroll-chunk loading or background-blur change is claimed. 文章正文仍完整輸出，不把表格修復等同於已確認解決手機空白。                                                                                                                                                                                                                                         |
| Cover intro / 封面入場                                               | Trace responsive candidates through BlogPost, hero-canvas and hero-intro. Correct BLOG_COVER_ASSETS to describe whole-image five-argument destination scaling, density-safe aspect ratio use and intro-only refresh; remove obsolete natural-pixel cropping wording. Existing hero tests check geometry/lifecycle through mocked calls, not real-device pixels. 保留 1.8 秒掃描／2.5 秒顯現、緩存釋放及圖片請求邊界。                                                                                                                                                                          |
| Controls and reusable network / 控件與網絡模塊                       | VISUAL_SYSTEMS records bundled All posts artwork and Fragment body-only button styling; correct its nine/eleven-palette inconsistency. REUSABLE_EFFECTS describes cached untransformed canvas client sizing instead of the stale viewport-only description. 圖標不讀取 Contact 配置，正文按鈕樣式不覆蓋共用操作按鈕。                                                                                                                                                                                                                                                                          |

Responsible references updated: [Architecture](ARCHITECTURE.md), [Visual systems](VISUAL_SYSTEMS.md), [Image assets](BLOG_COVER_ASSETS.md), [Reusable effects](REUSABLE_EFFECTS.md), and [Upgrading](../UPGRADING.md). CHANGELOG already records the three source changes and stays Unreleased. Root/package READMEs need no setup change; existing user configuration, manifest ownership and dependency/public API contracts are unchanged. Historical release ledgers remain historical. Existing tutorial templates are already manifest-owned, so no manifest extension is needed; generated starter delivery remains pending.

責任文檔按上表更新；CHANGELOG 已覆蓋三次源碼改動且仍為 Unreleased。README／主題包說明無新增安裝步驟，不塞入 Canvas 取樣實現細節；維護流程、配置 schema、依賴接口及歷史版本不受本輪文檔修正影響。九語 demo 字典與 starter 源模板同步，不寫入已發佈 starter 分支，也不覆蓋個人教程。倉庫沒有獨立的 translations/ARCHITECTURE、VISUAL_SYSTEMS 等中文鏡像；本輪延續已有文內中英並列說明及九語用戶文檔，未聲稱存在完整獨立中文鏡像。

Validation for this documentation-only audit is limited to metadata, changed-document formatting, demo/template equality and changed local source/document references. Runtime test/build results belong to the earlier source changes; browser, visual, Cloudflare and full-suite checks are not run as part of this audit.

本輪僅選擇文檔元數據、改動文檔格式、demo／模板一致性及相關本地路徑核對；不因文檔修改重複執行構建、運行時測試或瀏覽器檢查。校驗通過不等於代碼／文檔語義自動一致，以上處置來自實現核對。

## 2026-11-14 Default installation, automatic build images and localized examples

按用戶確認修正三類契約。九語 README 與安裝教程恢復創建嚮導默認安裝，只在讀者主動跳過時補裝；不改變默認語言、CLI 參數語義或預覽圖。圖片 integration 的 dev/build 與 CLI doctor（含 CI）共用既有準備器，複用有效資源、補齊缺失/過期/損壞的衍生文件；顯式 prepare-covers --check 和配置同步保留只讀校驗。原圖丟失/非法、路徑越界、清單非法和輸出衝突仍阻斷，不引入新配置或平臺緩存依賴。

八篇教程與十四篇字典按語言逐篇修正通用配置、frontmatter、正文、註釋、alt 和表格示例。明確演示 locales.zh、中文語言切換和中英真實默認值的內容保留，並用對應語言解釋；配置路徑、命令、URL、顯式錨點和默認流程保持原語義。九語模板與 demo 源文同步，README 鏈接對應語言。PACKAGING_WORKFLOW 增加此翻譯邊界，防止把代碼塊整體排除在翻譯審查之外。

責任說明同步 BLOG_COVER_ASSETS、ARCHITECTURE、TEMPLATE_ACCEPTANCE、MAINTAINER_WORKFLOW、主題包 README、UPGRADING 與 Unreleased changelog。自動 build/CI 補圖明確標為尚未發佈，不回寫 0.36.1 或歷史發佈事實。選擇圖片準備/CLI、示例語法和安裝流程、starter 一致性與靜態分發檢查，另做類型檢查和一次主工程構建。沒有瀏覽器/截圖、全量套件或線上驗收，不提交、推送、改版本或發佈。

最終 19 項選定測試通過，文案收尾後重新驗證其中 6 項教程/starter 測試。九語 198 篇教程/字典與模板一致，576 個 TypeScript 示例可解析，207 份文檔中的 6,126 個本地文章鏈接（含錨點）有效，九份 README 預覽圖數量不變。starter 靜態檢查覆蓋 273 個分發文件；111 份維護文檔元數據、定點 ESLint、全倉格式與 diff 空白檢查通過。類型檢查 0 errors/0 warnings、2 條既有 hints；一次主工程構建生成 471 頁。文檔建議器 metadata errors 0，廣域命中按上述職責處理，不改寫無關視覺系統或歷史記錄。

## 2026-11-14 Release preparation, early static checks and isolated starter worktrees

按 0.36.1 階段日誌定位瓶頸後，僅調整維護工具。`release:flow prepare` 集中檢查本地版本/lock/changelog/版本說明、收集含重命名的 NUL 分隔改動範圍、運行虛擬 starter 靜態檢查和文檔建議，並輸出忽略目錄中的 scope/message/結構化計劃；不改版本、暫存、聯網發佈或授予批准。source 在耗時檢查前再次執行新鮮的靜態分發檢查，同一調用顯式選擇該項不會重複執行。

`scripts/git-snapshot.mjs` 固定提交後批量讀取 tree/blob，二進制與空文件保持原樣，缺文件和 Git/解碼錯誤分開。starter 靜態視圖以清單覆蓋和保留的目標樹為準，扣除廢棄路徑及不分發的舊文章，再複用 README 鏈接、消費者指引和元數據檢查；主倉庫存在但 starter 缺失的鏈接不再漏過。

starter 生成/安裝/審計/doctor/build/正常提交/可選推送移到系統臨時目錄中的獨立 worktree，main 分支、依賴、開發服務與構建目錄不切換或恢復。成功只移除本倉庫註冊且路徑受限的乾淨工作樹；失敗保留現場，不 force 清理。源引用漂移、鉤子改變已測內容或非受管暫存內容阻斷提交/推送；失敗後的分支佔用與人工檢查/清理方式同步到維護指南。

責任文檔：RELEASE_TOOLS、AI_WORKFLOW、MAINTAINER_WORKFLOW、VALIDATION_POLICY、PACKAGE_RELEASE、DOC_SYNC_WORKFLOW、AGENTS 與本記錄。消費者 README、九語教程/字典、視覺系統、運行時代碼及歷史發佈證據不受本次維護契約影響，不額外改寫；維護腳本不加入 starter 清單。選擇批量讀取、靜態失效鏈接、準備範圍、隔離目錄、失敗阻斷和真實 Git 鉤子的針對性測試，以及 lint、文檔元數據和臨時夾具清理後的格式檢查。不執行真實發布、瀏覽器或部署檢查；不升級 npm 版本。

## 2026-11-14 Publishing guides, design articles and 0.36.1 preparation

以 main `91877fe` 之後的當前工作區為核對範圍。運行時七項修復沿配置入口、圖片集成/CLI、文章路徑/分享圖和效果生命週期追蹤，責任說明落在 ARCHITECTURE、BLOG_COVER_ASSETS、REUSABLE_EFFECTS、VISUAL_SYSTEMS。九語 README 保留首次安裝、默認 CLI、寫作、部署、升級和預覽圖；八篇教程與十四篇配置字典說明實際代碼，不要求讀者回 README 查細節，分發模板按 manifest 保持一致。

舊文章每語言保留十篇，各自保持職責和 slug；歡迎文章改為八篇教程與字典入口，保留獨立架構/路由/五篇頁面工具設計短文。刪除三篇重複或過時文章：升級模型、Hello World、社區長歡迎詞；不清理素材，不改變個人博客文章。舊文手填的 wordCount/tokenCount 和已不展示的 latency/confidence 示例值移除，恢復自動統計。歡迎文章是 starter 的直接源，不新增重複模板；其他設計文章不進入 starter。

本次準備 0.36.1：將相關字典/圖片教程的未發佈提示收斂到明確的 0.36.1 與 0.36.0 邊界，更新 CHANGELOG、UPGRADING 和版本索引。默認流程、公開配置字段與消費者文件所有權不變。維護/發佈政策、agent 入口和歷史發佈記錄無需重寫；歷史審計中的舊命令只作為當時記錄保留，不是當前操作入口。

選定檢查與交付範圍見 [0.36.1 源碼記錄](releases/0.36.1.md)。本節記錄文檔處置，不預先聲稱技術檢查或發佈成功；新執行結果、源碼/npm/starter/公告身份及階段計時保存在會話證據與最終 GitHub Release。demo 驗收仍由用戶負責。

## 2026-11-14 Article motion preferences and build-scoped content index

繼續修復已核實的第六、七項。文章腳本將複製、章節鏈接、圖片預覽、閱讀進度保留在頁面作用域；獨立 motion 模塊監聽系統偏好，只銷毀並重建封面、網絡、Red Queen 和依賴偏好的交互組。舊 idle/load/timer 工作取消，pageshow 複核緩存頁面期間可能錯過的設置變化；最終退出移除監聽。Red Queen 的減弱動畫隱藏狀態在銷燬時恢復，保證恢復正常偏好後能重新顯示。沒有改素材、CSS、正常啟動延遲或公開配置。

標準文章路由通過純函數 article-paths 在一次數據準備中建立語言分組、ID 集合和 slug 譯文映射；每組只排序一次，用最新四篇候選排除自身後保留原有三篇推薦。菜單缺譯文仍回目標語言列表，SEO 只列實際存在的已啟用譯文。兩個鏈接策略分別保留；路由直接給 BlogPost 傳入現有 menu/SEO 屬性，避免渲染階段再掃描集合。獨立/自定義 BlogPost 的自動發現及顯式空映射規則不變。沒有全局內容緩存，後續調用隨內容或語言變化重新建立數據。

文檔定點更新 ARCHITECTURE、REUSABLE_EFFECTS、VISUAL_SYSTEMS 與 Unreleased changelog；九語文章字典說明實時偏好行為，並逐字同步 starter 模板。總入口、其他字典、CLI/README、維護流程和歷史發佈記錄無相關契約變化，不作重複改寫。運行時新模塊隨主題包目錄分發，不復制到個人 starter；包文件檢查補齊必需路徑。

28 項選定測試通過，覆蓋偏好雙向切換、遲到回調取消、idle/load 兩種啟動方式、緩存恢復、失敗隔離、Red Queen 可見性恢復、推薦順序/同日穩定排序、嵌套 Unicode slug、缺失譯文、菜單與 SEO 差異、內容更新及 starter 一致性。3,000 篇模擬集合只遍歷輸入一次，slug 與譯文路徑計算次數隨輸入/唯一 slug 線性增長；這不是實際構建耗時基準。類型檢查 0 errors/0 warnings、2 條既有 hints；定點 ESLint 和包文件檢查通過。一次主工程構建成功生成 498 頁。未運行瀏覽器/截圖、全量套件或線上驗收，未改版本、提交、推送或發佈。

## 2026-11-14 Reliability fixes: metadata, optional images and media teardown

按用戶確認，僅修復五項已核實問題：文章頁與分享圖端點共用作者歸一化；關閉 Fragments 後圖片掃描、dev 更新、build 校驗和 CLI 準備遵守同一開關；Red Queen 獨立管理解碼器與遲到幀並限制失敗重試；博客每頁數量在配置入口與運行時適配器驗證為正的安全整數；首頁走廊預覽清除失敗模塊緩存並忽略過期激活的失敗。沒有更換素材、CSS 或正常播放參數，也沒有新增配置字段、改變默認語言/CLI 用法。動態減弱動畫監聽和文章構建遍歷優化不在本輪範圍。

模塊邊界落在 utils/article-author、utils/blog-pagination、covers/project 和 effects/red-queen/decoder-pool。圖片 collector 不自行加載項目配置；根 integration 只傳已有開關，不接管圖片狀態。正常分享圖、默認分頁 10、原圖/舊派生文件保留和成功模塊複用均保留。Red Queen 的資源釋放斷言來自模擬解碼器測試，不冒充瀏覽器內存測量或視覺驗收。

文檔同步 ARCHITECTURE、BLOG_COVER_ASSETS、REUSABLE_EFFECTS、VISUAL_SYSTEMS 和 Unreleased changelog；九語 config-blog-list、config-fragments 與圖片教程共 27 篇定點更新，並逐字同步 starter 模板。README 的命令、首次流程與預覽圖保持原樣；歷史發佈記錄、維護政策和素材歸檔不回寫。新增模塊由包目錄自動分發，打包檢查補充其必需路徑，不復制到個人項目。

33 項選定測試通過，涵蓋實際分享圖端點、非法分頁、關閉/重開 Fragments、真實 CLI 的只讀圖片檢查、解碼失敗/超時/遲到幀、預覽失敗重試、已有配置及 starter 模板一致性。類型檢查 0 errors/0 warnings、2 條既有 hints；定點 ESLint、包文件檢查和文檔元數據檢查通過。僅運行一次主工程構建，498 頁成功。未運行全量單元套件、瀏覽器/截圖、線上服務或部署檢查；沒有版本升級、提交、推送或發佈。

## 2026-11-13 Release handoff, announcement orchestration and timing

以已發佈 0.36.0 的 main `903f2a2182adc3586d20e35376e5e050e857c4c0` 為基線，僅調整維護工具和流程。新增 release:flow 的 source/announce 兩個默認計劃入口：source 在共享 session/lock 內執行選定檢查和既有 npm 前置機制，接正常提交鉤子、提交樹核對、結構化 starter 預檢、推送核對及單次上傳/下載驗證；announce 從已審閱的 notes/receipt 重新核對身份後接精確源 tag、Release 和原完整回讀。沒有嵌套調用持鎖 CLI，沒有緩存歷史通過結果；上傳已接受後仍只讀恢復，不能重跑 source 上傳。原 prepare/verify 保持只讀，starter 的安裝審計/doctor/build 未削減。

maintainer-timing 以時間區間並集統計階段覆蓋，區分 session wall、operation、session.run 子命令、實際 verifier 退避等待、evidence、階段間及鎖等待。命令/等待是 operation 子集，不重複相加；子進程網絡耗時不冒充 CPU 或 npm 傳播。進程之外的 agent/tool 往返需單列，舊 summary 缺字段展示 not recorded。保留原重試次數、間隔、請求超時與錯誤分類。

文檔按職責同步 RELEASE_TOOLS、AI_WORKFLOW、MAINTAINER_WORKFLOW、VALIDATION_POLICY、PACKAGE_RELEASE、DOC_SYNC_WORKFLOW、CHANGELOG 與本記錄。README、消費者教程、架構/視覺/圖片規範和薄 agent 入口無交付契約變化，不復制維護命令；starter manifest/模板和包版本保持不變。針對性單元覆蓋順序、檢查/鉤子/源漂移/推送失敗阻斷、公告部分恢復、舊/新計時及共享鎖；隔離 Git 用真實提交鉤子，npm 上傳與遠程推送均為替身。未執行真實發布入口、提交/推送、tag/Release、瀏覽器或部署檢查，不發佈新的 npm 版本。

本輪 62 項針對性測試通過；Windows 沙箱首次阻止 junction 與 Git 鉤子 shell，隨後在沙箱外對同一組隔離臨時測試重跑通過，未跳過相關用例。lint、110 份文檔元數據、全倉格式與 diff 空白檢查通過。文檔建議器核對 24 條路徑，direct-hit 103、propagated 2、metadata errors 0；按上列職責處置，未將廣域命中等同於全部改寫。未運行全量測試、主工程構建或 demo 回歸。

## 2026-11-13 Retrospective documentation workflow and engineering notes

審閱邊界：基線 `3d88682f2da8d4a6a5468867288bc77940f18a7c` 與其後的當前工作區，覆蓋持久圖片、About 首屏/工具加載、文章封面/數學樣式、Fragments 圖片/分頁及模塊拆分。沒有把已提交的維護髮布優化重複當成待發布主題功能。`suggest:docs -- --json` 初次輸入 81 條變更路徑，文檔補齊後為 101 條；direct-hit 109、額外 propagated 0、metadata errors 0。廣域 scope 已命中全部候選，不能據此要求重寫每份文檔；按職責作以下處置。

| 文檔職責/發佈面                                                         | 本輪處置                                                                                                                                                         |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BLOG_COVER_ASSETS                                                       | 沉澱持久化/哈希/候選尺寸/DOM Canvas 複用/穩定標記等選擇理由與限制；增加排錯表及 Fragment/Home 源碼—測試映射；更正 custom srcDir/publicDir/base 與標準 CLI 的邊界 |
| VISUAL_SYSTEMS                                                          | 增加報告解讀與證據邊界、About 啟動/樣式/字體/取消激活機制及源碼職責；修正 About 配置來源指向包內適配器，而非根診斷 fixture                                       |
| anglefeint 中文總覽                                                     | 補當前未發佈改動的中文技術導覽與規範文檔鏈接；糾正 0.27.0 仍未發佈及默認遠程模板驗收的過時當前態描述，不據此聲稱新的 registry/部署結果                           |
| CHANGELOG                                                               | 將未發佈主題條目移到頂部，和倉庫中已可用但不需 npm 的維護工具分開；刪除錯指 0.34.0 的待發布說明；既有版本發佈事實不改寫                                          |
| 九語 Guide 5 demo/template                                              | 定點補本地/public/相對圖片、原圖保留、準備命令、派生文件提交、部署只讀校驗和格式/懶加載邊界，並標註未包含於 0.35.0                                               |
| 九語 Guide 2 demo/template                                              | 補文章詳情及 Fragments 共用同一圖片流程，並鏈接當前語言 Guide 5；不新增第二套操作或配置                                                                          |
| ARCHITECTURE / UPGRADING / MAINTAINER_WORKFLOW / 九語 README/npm README | 複核本工作區已有的所有權、升級準備、打包及用戶步驟描述；當前輪次以規範細節/教程補齊為主，不重複拷貝機制正文                                                      |
| REUSABLE_EFFECTS、配置/策略/薄 agent 入口與其他教程                     | 現有視覺 API、配置字段、驗證授權與發佈原則沒有新增變動；scripts/effects 的樣式 loader 是運行時輔助，不誤列為新的視覺組件                                         |
| 歷史 releases、素材歸檔與營銷說明                                       | 保留各自歷史/產品職責；不以新的本地實現回寫舊發佈記錄，不把技術整理宣傳成已上線性能成績                                                                          |

實現對照沿原始輸入/配置 → 準備與集成 → 頁面/腳本/樣式 → 既有測試契約核對。優先複用既有規範文檔，未新建平行的性能實現手冊。About 明確說明 `?url`/樣式就緒、字體柵格化順序、成功樣式複用與失敗重試，且銷燬守衛取消的是激活結果，不承諾已取消網絡請求。圖片文檔明確質量 80 為有損目標、1200px 上限/DPR 取捨、遠程/矢量/動畫/自定義佈局回退，以及舊 dev 進程與新清單競爭的排錯方式。

本輪新執行：49 項新增本地鏈接/錨點、源碼元數據依賴及定點教程目的地檢查通過；包 CLI 的 `prepare-covers --help` 用法與示例一致；元數據/格式及 diff 空白檢查作為文檔收尾。上述最近技術輪次的測試、類型與構建證據保留在各節，不冒充本輪重新執行。未跑全量教程正文比對、demo 遍歷、瀏覽器/截圖、真實評論或線上/部署/registry 檢查；沒有改運行時代碼、升版本、提交、推送或發佈。

## 2026-11-13 Module-boundary review of pending performance changes

按用戶要求檢查這幾輪未提交改動，確認兩處跨層耦合及一處重複規則：原 fragment-images 同時承擔源掃描/路徑、Satteri 編譯和最終 HTML；總 integration 用 onUpdate/可變變量轉接圖片模塊內部狀態；封面和碎片分別拼裝 fallback/srcset。將其拆成 fragment-sources、fragment-markdown、fragment-render 三個職責模塊，頁面只引用 renderer；公共 responsive.mjs 和 types.d.ts 定義圖片選擇規則/清單形狀；blog-cover 保留集合 filePath 適配。刪除未發佈的舊混合模塊，不保留無調用的轉發殼。

圖片 integration 內部管理準備狀態、緩存清單快照、虛擬模塊與 Markdown 配置，根 integration 只傳現有數學開關。快照僅在準備/更新後重算，不對每份 Markdown 重建整個清單，也不增加全局狀態或第二套編碼器。編碼、文件名、派生圖片、公開命令/配置與頁面視覺行為不變。依賴閉包檢查確認 fragment-render 僅引入 responsive 與 node-html-parser，不含文件系統、Markdown 源解析或 Satteri；fragment-sources 不含編譯器/頁面渲染依賴；根入口無圖片狀態中轉。

同時複核 About：窗口控制、正文交互、工具控制器、按需樣式 loader 已各有明確生命週期；DecoderForm 為共享表單，DecoderWorkbench 為獨立頁樣式/背景包裝，未將不相同的 Oracle/decoder 狀態機強行合併。延遲初始化的關閉/切換/銷燬守衛保留，7 項既有 About 啟動單元回歸通過。圖片相關 9 項單元與兩項真實靜態構建通過，覆蓋 dev 更新、持久數據、Blog/詳情、Fragments/Home、base 和 Markdown/MDX/數學樣式。主工程 291 頁構建通過（26.96s），隨後快照緩存調整由同一組圖片單元/兩項隔離構建再驗證；Astro 455 文件零錯誤/警告、1 個既有 e2e 類型提示。打包文件清單與 lint 通過，文檔/格式按本輪收尾。

更新 ARCHITECTURE、BLOG_COVER_ASSETS 的模塊圖譜與本記錄；源碼文件重命名同步調用方、單元導入及打包斷言。README/教程/配置/升級/發佈政策和視覺說明不受此結構重構影響，不追加用戶步驟。此前工作完整保留；沒有瀏覽器、截圖、線上/部署檢查、提交、推送或發佈。

## 2026-11-13 Fragment responsive images and per-page math (local preparation)

按用戶確認將本地碎片圖片納入原持久派生鏈：prepare-covers 收集 Markdown 圖片、引用式圖片和 HTML img，解析 public 根路徑/相對路徑，忽略 frontmatter/代碼/遠程及 data URL；源文件與原鏈接保留，動畫/SVG 不轉成靜態圖。複用現有質量/寬度規則、哈希校驗、原子寫入、路徑/鏈接邊界、dev/local doctor 準備與 build/config sync/CI doctor 只讀驗證。引用僅來自碎片的派生文件也納入靜態複製與 starter 清單枚舉，不增加複製式消費者實現或站點配置項。存儲目錄沿用 src/assets/blog/covers，不新建第二套圖片緩存。

通過公開 Satteri MDAST 插件 API 將支持的碎片圖片編譯為穩定源標記；Feed/Home 從當前虛擬清單解析最終 URL 並移除標記，避免只改圖不改 Markdown 時沿用編譯緩存中的舊哈希 URL。輸出 srcset/sizes、async 解碼與缺失寬高；已有尺寸保留，單邊尺寸按源比例補另一邊。每頁首圖 eager/high，其他圖及首頁縮略圖 lazy，首頁只傳遞受限的同源派生候選。相對 SVG/動畫仍交給原 Astro 路徑處理。Feed 以容器一次渲染每張卡片並複用 HTML，僅噹噹前頁有實際公式且數學開關啟用才引入 math.css；評論、分頁、錨點與正文代碼保留。

本地準備從原 16 源/80 派生擴展到 20 源/87 派生，新增 7 個文件，原圖未修改。首次主構建發現舊 dev 進程將清單覆蓋回舊庫存，停止該進程並重新準備/只讀校驗後通過；沒有繞過構建校驗或更改部署行為。22 項相關單元測試、3 項隔離靜態構建測試通過，覆蓋原封面複用/修復/邊界、碎片 Markdown/HTML/引用、動畫/SVG、尺寸、源變更但不重新編譯、帶 base 的分頁及首頁共享、數學按頁加載、既有九語分頁/開關/評論標記。主工程 291 頁構建通過（32.37s）；Astro 451 文件零錯誤/警告、1 個既有 e2e 類型提示；打包 CLI、相關 lint 通過。沒有瀏覽器/截圖/視覺測量、真實評論、線上 PageSpeed 或 Cloudflare/demo 檢查，不宣稱具體 LCP/CLS/分數改善。

按源碼職責同步 BLOG_COVER_ASSETS、ARCHITECTURE、VISUAL_SYSTEMS、UPGRADING、CHANGELOG、九語 README/npm README 與打包必需文件斷言。教程中的發佈/準備操作和配置結構未變，歷史記錄、發佈工作流與薄 agent 入口不變；上輪 Blog/About 工作完整保留。文檔元數據與全倉格式按本輪收尾，沒有提交、推送或發佈。

## 2026-11-13 Article responsive cover and conditional mathematics (local preparation)

按用戶確認優化可控資源，沿用現有持久封面清單/寬度配方，不更改原圖或部署流程。文章路由將公開 post.filePath 交給 BlogPost，主封面使用原生 srcset/sizes、原尺寸佔位和 eager/high 優先級；自定義調用缺 filePath 仍回退原 URL。hero Canvas 等待/複用該 DOM 圖片，以 naturalWidth/naturalHeight 保持源圖裁剪，覆蓋已緩存、後續加載和響應式候選切換；刪除獨立 new Image 原圖路徑。掃描/像素化/背景與光帶保留，正文圖片和相關推薦維持原處理。

BlogPost 通過公開 Astro.slots.render 一次渲染正文，複用 HTML，構建時用現有 node-html-parser 識別實際 anglefeint-math/katex 元素，數學開關開啟且有公式才輸出 math.css。不從 Markdown 的美元符號猜測，不引入客戶端發現/加載層；Fragments 全局開關控制樣式的既有規則不變。無配置項、依賴、圖片配方或生成資產變化。紅皇后和第三方統計本輪不變，不將晚啟動請求鏈解釋為正文阻塞。

技術證據：14 項相關單元測試通過，包含圖片緩存/加載/切換/銷燬與自然尺寸、數學/MDX/註釋/代碼/價格檢測及持久封面生命週期；一次隔離 Astro 靜態構建通過，在帶 base 的 Blog/Tag 與詳情頁核對持久 srcset、eager/high、無獨立 Canvas 源、普通/公式/MDX/no-cover 正文及數學 CSS 條件，原封面文件逐字節複製且清單未被構建修改。主工程一次構建 291 頁（28.23s），Astro 447 文件零錯誤/警告、1 個既有 e2e 類型提示。相關 lint、文檔元數據和全倉格式按本輪檢查收尾；沒有瀏覽器、截圖/視覺測量或線上 PageSpeed 複測，不宣稱具體分數/CLS/SI 改善。

同步 ARCHITECTURE、VISUAL_SYSTEMS、BLOG_COVER_ASSETS、CHANGELOG、九語 README 和 npm README 的當前未發佈範圍。Guide 2 的原圖路徑、準備/提交/部署操作未變，其他教程、配置/升級/發佈政策、agent 入口及歷史證據不變；上輪封面及 About 改動完整保留。沒有提交、推送或發佈。

## 2026-11-13 About immediate reading and tool loading (local preparation)

按用戶確認刪除 About 正文段落/引用/manifest 的 opacity/translate 入場與對應 observer；窗口欄 SSR 即佔位，按鈕綁定後啟用、銷燬時禁用，不再切換整條欄的 hidden。分節標題保留完整的流內文本佔位和可訪問文本，僅在 aria-hidden 絕對定位層打字，完成/銷燬恢復全文，減少長標題換行導致的佈局變化。終端背景、光帶和已有工具視覺保留。

Oracle → 動態 oracle-player → 按需 passage/font CSS → 字體就緒 → 播放；pointer/focus 可預熱，未交互不啟動請求。About 彈窗 → 動態 decoder-tool → 樣式就緒 → 共享 DecoderForm/控制器，關閉/切換/銷燬用 revision 守衛阻止過期啟動，錯誤顯示現有本地化提示、重開可重試。獨立 DecoderWorkbench 作為帶樣式/背景的薄包裝保留。首次構建發現 Astro 會將普通動態模塊 CSS 提前加入頁頭，後改為公開 `?url` 資源和小型共享 stylesheet 加載器，並重建核對；沒有改上游源碼。樣式成功後保留複用、失敗移除鏈接並允許重試。

本地證據：24 項相關 About 啟動/競態/樣式加載與現有解碼單元測試通過；最終構建 291 頁（27.28s）。直接讀取九語靜態 About 產物，確認窗口欄無 hidden、按鈕初始 disabled、無正文 reveal 規則，Oracle/解碼器核心 CSS 不在初始 stylesheet 鏈接中、字體資源路徑有效，獨立 Decoder 初始樣式保留；About-runtime 配置校驗九頁通過。新工具依賴為動態導入，獨立 decoder clock 產物僅 244 字節；共享光標等基礎 CSS 仍可由初始公共 chunk 引入，不宣稱全部工具相關樣式都已後移。代碼/文檔格式、lint、類型和元數據結果隨本輪檢查記錄，不將靜態產物檢查視作視覺/CLS 實測。

同步 ARCHITECTURE、VISUAL_SYSTEMS 和 CHANGELOG 的未發佈行為說明。複核 REUSABLE_EFFECTS：新增 loader 是 scripts/effects 下的運行時輔助，不是 packages/theme/src/effects 下新增視覺 API，原視覺 API/適配器契約未變，無需新增視覺條目。README/教程/配置/升級/發佈政策及歷史記錄不受本輪 About 行為影響，不額外改寫；保留上輪尚未提交的封面工作。沒有瀏覽器、截圖/視覺測量、Cloudflare/demo/Giscus 或新 PageSpeed 檢查，沒有提交、推送或發佈。

## 2026-11-13 Persistent Blog List covers (local preparation)

以 `3d88682f2da8d4a6a5468867288bc77940f18a7c` 為基線，按用戶確認執行獨立於部署緩存的封面派生方案。`covers/prepare.mjs` 掃描現有默認封面池、新 originals 池與文章 heroImage 本地引用，原路徑/原圖不變，原比例 WebP 80 派生寬度及源/規則/輸出哈希保存在項目 `src/assets/blog/covers/`。當前 16 張封面生成 80 份持久文件；重複準備 0 編碼、80 複用，壞/缺單份僅補該份。SVG/多幀保留原始格式，EXIF 自動轉正，小源不放大。原型錯誤來自 Windows 短路徑別名與測試直接打開圖片留下的原生文件句柄，已規範路徑、用內存讀取測試圖片並重跑通過；沒有修改上游實現。

鏈路：package CLI/dev/local doctor 準備 → manifest 與生成文件提交 → build/config sync/CI doctor 只讀核驗 → Vite 私有虛擬清單以公開 content filePath 關聯文章 → BlogCards 原生 img/srcset → build 原字節複製至 `_blog-covers`。不通過 Astro Image 二次轉換，不需部署緩存/圖片服務器，不改詳情頁圖片、頭像 GIF 或視覺樣式。前兩個實際封面 eager/high、其他 lazy/auto，List 隱藏模式可能仍下載這兩個候選的原生行為已說明，不以新客戶端發現層掩蓋該取捨。

包文件列表增加 src/covers，原 starter 十一個腳本和依賴更新器不變；local doctor 在原檢查前準備，CI doctor 只驗，兼容本地舊版本 upgrade 後調用新 doctor。starter manifest 管理空 originals 佔位，並通過 starterCoverFiles 顯式列出自己 doctor 生成的清單/文件進行暫存；不復制 demo 清單或覆蓋消費者原圖。獨立安裝工具先準備後執行默認構建，包內 CLI 清單加入新運行時文件。

文檔職責同步：新增 BLOG_COVER_ASSETS 源碼/生命週期/測試映射，更新架構、視覺、維護、升級、CHANGELOG、九語 README/npm README 和九對 Guide 2 demo/template，均說明未包含在已發佈的 0.35.0。工作流/驗證/元數據/薄 agent 入口、其他教程和歷史發佈記錄沒有執行政策或消費者說明變動，保持不變。建議工具按新增運行時/CLI/manifest 和文檔輸入路由核對；初次新文檔 scope 使用不支持的 assets 值，已修正為 visual-system，元數據檢查通過。沒有升版本、提交、推送或發佈，也沒有瀏覽器、截圖/視覺測量、線上 Pagespeed/demo/Giscus/Cloudflare 檢查。

本地證據：29 項相關單元/CLI/doctor/starter 回歸及 1 項真實隔離靜態構建通過；後者無預存 Astro 緩存，驗證帶 base 的 Blog/Tag 原生 srcset、兩張 eager/high、其餘 lazy，以及部署文件與持久源逐字節一致。主工程一次構建 291 頁（28.81s），導出 162 文章/165 碎片/9 About；Astro 440 文件零錯誤/警告、1 個既有 e2e 類型提示。獨立打包安裝/審計/CLI/默認構建通過，審計零已知漏洞。九對 Guide 2 正文與本地文檔引用通過。改動文件 lint、109 文檔元數據及全倉格式檢查通過。現有主工程產物另核對 10 張列表封面、2 張 eager，以及 50 份實際被文章引用的派生文件逐字節複製；全部 80 份本地池派生文件只讀檢查有效，沒有要求未引用的池圖片也部署。不以這些結果宣稱 PageSpeed 分數或人工視覺驗收。

## 2026-11-13 Batched release administration (maintainer-only)

基線 `37d81f30a096c5dd91b33521b8e847ad4ed21fa1`。按用戶要求，減少零散身份查詢、臨時公告腳本和重複收尾提交，保留必要技術檢查與提交鉤子。新增根維護腳本 `scripts/release-closeout.mjs`、npm `release:closeout` 和工具目錄入口：prepare 批量讀取當前 Git/npm/starter 身份並生成忽略目錄中的公告/觀察憑證；verify 重新讀取身份並核對遠程源碼標籤、已公開穩定 Release 及完整公告正文。只讀查詢可並行，CLI 複用現有維護鎖；它不上傳/安裝/提交/推送/創建標籤或 Release，不運行測試/構建/瀏覽器，也不下載 npm 包來重複既有下載核驗。既有發佈、恢復、starter doctor/審計和 pre-commit 保持原實現。

鏈路映射：`package.json`/`release-tool-plan.mjs` 獨立能力 → `release-closeout.mjs` 參數與身份斷言 → `maintainer-session.mjs` 原鎖/階段記錄 → 版本正文/顯式指定 summary → 忽略目錄的新 notes/receipt → GitHub Release 只讀讀回。`tests/release-closeout-tool.unit.test.mjs` 覆蓋參數、正文鏈接、成功往返、髒/未推送工作區、源碼/標籤/鎖/registry 漂移、草稿/錯誤正文、路徑越界及公告被改寫；原發布規劃測試補工具目錄和保留鉤子斷言。憑證只表示觀察到的身份，不能作為技術檢查通過緩存；歷史會話中的失敗仍保留，不復制原始日誌/環境/命令參數到公開公告。

同步 RELEASE_TOOLS、PACKAGE_RELEASE、MAINTAINER_WORKFLOW、AI_WORKFLOW、VALIDATION_POLICY、DOC_SYNC_WORKFLOW、CHANGELOG 與本記錄：發佈前準備 changes/兼容/檢查計劃，動態 refs/耗時集中進入公告與本地憑證；只有實質糾正或明確維護的賬本事實需要一批收尾文檔提交，僅受管輸入改變才重新同步 starter。不自動降低安裝/構建等級，也不取消 hook 的重複檢查。

建議工具已按新腳本/目錄/npm 命令及責任文檔路由核對。AGENTS/CLAUDE/Cursor 入口已有指向現行工具/流程的委派，無需複製新命令細節；架構/視覺、九語 README、npm README、demo/starter 教程、用戶配置與歷史版本記錄沒有消費者行為變化，保持不變。元數據協議未改變。沒有包內運行時、依賴、starter manifest/腳本改動，不升版本、不發佈 npm，也不因這項維護改動同步 starter。

本地驗證通過：31 項新舊針對性測試，包含真實臨時目錄/junction 防越界與本地 CLI 子進程；改動腳本/測試 lint、108 文檔元數據、全倉格式、八份責任文檔的本地鏈接、CLI 幫助及 diff 空白檢查。只讀查詢已發佈 0.35.0 的官方 npm 完整元數據，確認新適配器使用的 latest/source/integrity 字段結構，未安裝或修改發佈。成功收尾與失敗場景通過注入的 Git/npm/GitHub 響應核對，未對現有 GitHub Release 重寫/重新公告，未運行真實新版本發佈來測量省時。未提交/推送，原有 hook 與發佈/恢復/同步實現保持未修改。

## 2026-11-13 0.35.0 authorized delivery

用戶在上述文檔核對完成後，授權必要技術檢查併發布 npm/starter。源碼 `3a63a6c588d2e335f57fc23ada927d4668ab0d12` 完成 32 項針對性測試、workspace、類型、lint、291 頁構建與元數據/格式/局部靜態輸出核對；獨立打包安裝/審計/CLI/默認構建通過。npm 0.35.0 僅上傳一次，初次及兩次只讀核驗因 registry `TAG_PENDING` 超時，第三次只讀恢復匹配 latest、源碼、SHA1 與下載完整性。隨後交付 starter `b93d5b6e53084f8ea774141b73abb520ea4d7dd2`，依賴範圍/鎖分別為 `^0.35.0`/`0.35.0`，安裝審計、doctor/build、推送與 main 環境恢復通過；三處阻斷審計均零已知漏洞。沒有瀏覽器、線上 demo/Cloudflare/Giscus 或完整矩陣驗收。實際 refs、耗時與公告入口集中在 [0.35.0 發佈賬本](releases/0.35.0.md)，本次只補維護記錄，不再次發佈 npm 或同步未改變的 starter 受管內容。

## 2026-11-13 Homepage Fragments, avatar archives and article presentation (local)

### Review boundary and routing

按用戶要求完整執行文檔工作流。源碼基線為 `b6c303a`，審查 `b6c303a..81c3764` 四次素材歸檔提交，以及本次工作區全部已跟蹤和未跟蹤改動。初始輸入共 224 個路徑，不以最後一個提交或空暫存區代替完整範圍。未把忽略的生成草稿和驗收日誌當作維護文檔。

`suggest:docs` 首次經 npm 傳入全部路徑觸發 Windows 命令行長度限制，未成功完成。隨後每批 35 個路徑直接調用同一個 `scripts/suggest-doc-updates.mjs`，七批全部成功；JSON 結果合併後直接候選 107 份，傳播後沒有額外的獨有候選，元數據錯誤為零。寬泛 package/visual/docs 域命中了歷史發佈記錄，不代表這些記錄應重寫。初始輸入、各批輸出及候選合併結果保存在忽略的 `acceptance-results/doc-sync-1113-*`；它們是本地過程證據，不是發佈憑證。

### Code-first findings and document dispositions

| 核對鏈路                                                                                 | 當前代碼事實                                                                                                                                  | 文檔處理                                                                                                                       |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Article schema → metrics → article route → BlogPost → prose CSS                          | 字數/tokens 獨立覆蓋；舊閱讀時長/latency/confidence 字段仍接受，標準頁面不顯示；正文、標題和麵板不再透明度入場或呼吸縮放                      | 同步九語 README、npm README、九語 Guide 2 demo/template；架構說明兼容邊界，視覺說明背景網絡/標題光帶仍保留                     |
| fragments switch → locale sort → latest three → Astro render/container → preview utility | 沿用既有開關；關閉或當前語言為空時無入口；構建時只渲染三條；提取文本/首張有效圖片/首個代碼塊，保留代碼縮進並限長                              | 補九語 README 與九語 Guide 5 demo/template 的未發佈說明；架構增加源碼/測試映射；完整 feed 與首頁裁切明確區分                   |
| FragmentSignal → disclosure/controller → CSS                                             | 原生 details/summary；展開層自然覆蓋入口；無頂部標題/描述/假信號條/每卡箭頭；數量和歸檔箭頭共用單個鏈接；關閉、焦點、頭部邊界與播放器狀態獨立 | 更新視覺事實和架構職責，記錄等高預覽、整卡反饋、對角 L 邊框及關閉按鈕位置；未給截圖外觀作驗收結論                              |
| Avatar assets → eager decode → reversible Web Animation → cleanup                        | 默認原朝向 GIF；預加載 PNG strip，正向停在眼笑，退出從當前幀倒放，再恢復敲鍵盤；快速重入續播；減少動效使用靜態圖                              | 修正 hover 歸檔 README 中“每次從頭播放、離開直接恢復”的過時描述；原圖、鏡像、正反 GIF 與幀完整保留；分清歸檔導出和運行時 strip |
| Package files/exports → starter manifest → guide overrides                               | 新運行時組件/腳本/樣式/素材落在現有包文件模式內；Guide 2/5 已受 manifest 管理；素材源歸檔和新 demo 碎片不進入消費者 starter                   | 不擴展 manifest、不復制包實現；UPGRADING 和架構寫明無配置/內容遷移、個人教程不被升級覆蓋                                       |
| Demo content → manifest → localized feed                                                 | 中英各新增 24 條，分別共 37 條，默認 20+17 分頁；其他語言未新增；本地圖像與代碼等邊界樣例                                                     | 維護 FRAGMENT_DEMO_CASES 清單/JSON，明確是人工驗看素材，不是已完成瀏覽器驗收                                                   |
| Full feed route CSS / home list selector scope                                           | 相鄰 feed 卡間隔為 1.3rem；完整正文自然高度；首頁終端列表箭頭只作用於 main，不再洩漏到音樂目錄                                                | VISUAL_SYSTEMS 同步局部佈局事實，無新增播放器邏輯或配置                                                                        |

同步 CHANGELOG 的 Unreleased 與 UPGRADING 的 Pending，明確本輪運行時尚未包含在已發佈的 0.34.0 中；四次素材提交不等同於 npm 發佈或 starter 交付。本次文檔工作不升版本、不提交、不推送、不發佈，也不改變運行時代碼來遷就說明。

其餘候選按職責核對後保持不變：

- `AGENTS.md`、`CLAUDE.md`、`.cursor/rules/00-repo.mdc`、AI/文檔/元數據/驗證工作流及 CONTRIBUTING：執行規則、命令與同意邊界沒有變化。
- BRANCH_POLICY、MAINTAINER_WORKFLOW、PACKAGE_RELEASE、PACKAGING_WORKFLOW、RELEASE_TOOLS、TEMPLATE_ACCEPTANCE：分支、打包、升級保護和發佈工具協議沒有變化；本輪不是交付，不能補造發佈結果。
- REUSABLE_EFFECTS：沒有新增 `effects/*` API 或遷移原有視覺實現；新獨立組件仍屬 package components/scripts。
- `anglefeint.md`、ASTRO_THEME_LISTING、THEME_SUBMISSION_CHECKLIST：現有產品定位、投稿和配置說明未與本輪代碼衝突，無需重複新組件細節。
- `docs/releases/**`：保持各版本的實際歷史事實及索引，未發佈改動只記入 Unreleased/Pending。
- 另外三份頭像歸檔 README：素材用途、方向、導出與分發歸屬仍準確，僅 hover 原歸檔的現行播放說明需要糾正。其他用戶教程/翻譯沒有配置、命令或路由變化，不做全文 demo 遍歷；本次僅同步受影響的 Guide 2/5 源文件與分發來源。

### Validation boundary

本輪只執行文檔元數據、格式、受影響的本地鏈接及 Guide 2/5 來源對應檢查。此前功能迭代運行過的針對性單元/靜態渲染、Astro 診斷和項目構建保留為此前證據，不冒充本輪重新執行。文檔修正不需要再次構建。瀏覽器、截圖/視覺測量、線上 demo/Giscus/Cloudflare、全量單元和安裝矩陣均未運行；視覺回歸仍由用戶負責。

最終檢查通過：`check:docs` 掃描 107 份維護文檔；全倉 `format:check` 通過（首次發現兩份新增表格格式問題，修正後完整重跑通過）；20 份受影響非內容文檔的本地引用有效；Guide 2/5 共 18 組 demo/template 正文一致，45 個本地引用可由源碼或既有 dist 解析，未請求遠程地址。八個代表性運行時文件均命中現有 package files 模式，18 個教程的 manifest 來源映射有效，新 demo/歸檔排除邊界不變。最終再次運行建議工具仍為 107 個直接候選、零額外傳播和零元數據錯誤，`git diff --check` 通過。上述檢查證明文檔結構和已核對內容一致，不代表視覺或在線服務驗收。

## 2026-11-12 Public About/Fragments machine-readable coverage (local)

Code-first chain: explicit About/feed markers → machine/content.mjs adapters → existing machine/generate.mjs owner manifest/index/bundle/discovery pipeline. Public feed pages merge by localized feed root and stable ID; no detail routes or comment identity changes. About reads public DOM plus only the reachable AI popup from its existing runtime JSON; terminal entries, tool/configuration panels and comments never enter output. Website/article JSON-LD receives configured language; About emits AboutPage. No new client loop, CSS, UI dependency, server or configuration is added.

Documentation synchronization covers nine READMEs, npm README and nine demo/starter pairs each of Guides 1/3/5, plus architecture, visual boundary, upgrade preparation and changelog. Existing manifest owns those tutorial paths; package-owned runtime stays in the package. Workflow/agent/metadata/hosting guides and historical release ledgers remain unchanged because their contracts are not altered. The initial iteration intentionally made no version bump, commit or publication. The subsequently authorized release is tracked in [0.34.0](releases/0.34.0.md). Timing starts at 2026-11-12T10:06:04.864Z and is recorded in ignored acceptance-results/ai-content-start.json.

Local validation: 14 focused unit cases plus one real nine-language paginated/About static-render case passed. Astro diagnostics reported zero errors/warnings and one existing hint; lint, metadata (101 documents), global formatting and changed-document links passed. All 27 demo/starter tutorial body pairs match; 63 tutorial route links resolve in built output. The general filesystem-only README checker initially treated a tutorial's valid /de/blog/... route as a repository file; verification was corrected to resolve tutorial routes against dist without changing content or implementation. The final project build passed in 31.50s and exported 162 articles, 117 Fragments and 9 About pages across nine languages; export generation reported 1570ms. The isolated real-template build passed in 30.06s. No browser/Cloudflare/live-demo, independent installation or release was performed. Outputs and timing evidence remain local and ignored.

## 2026-11-12 Registry verification diagnostics (maintainer-only)

Code chain: npm-release-tools.mjs captures the publishing HEAD and preserves structured child errors; verify-published-package.mjs is shared by normal delivery and verify-release.mjs recovery. Both validate tag/exact metadata/downloaded hashes; normal delivery checks gitHead, recovery checks supplied recorded expectations without guessing from current HEAD. Named transient errors retry, permanent/identity/unknown errors stop immediately, and every failure reports stage/code/bounded redacted reason/action. Twelve attempts, ten-second sleeps and fifteen-second fetch timeout remain unchanged; no install or repeated publication is added.

Documentation ownership review updates PACKAGE_RELEASE, RELEASE_TOOLS, MAINTAINER_WORKFLOW, CHANGELOG and this audit. AI/validation/doc workflows and agent entries already delegate the details to these sources and need no duplicated rules. Nine-language README, npm README, demo/starter tutorials, architecture/visual contracts, upgrade guide and starter manifest are unchanged because no consumer behavior/configuration/managed file changed. Historical version notes retain their actual facts. This is repository maintenance: commit/push after focused technical validation; no empty npm release or starter rebuild is needed. Focused tests cover transient recovery, fail-fast identities/auth/malformed/unknown errors, stage/reason redaction, unchanged retry bounds and normal/recovery adapters; actual command results are retained under ignored acceptance-results.

Validation passed: 24 focused cases, lint, 101-document metadata, global formatting and changed-document local links. A live read-only verification of published 0.33.2 matched the recorded source/SHA1 and downloaded integrity. A deliberate wrong-source read-only run exited 1 on its first metadata check without downloading, sleeping or publishing; its summary persisted attempt=1, code=IDENTITY_MISMATCH, action=stop and reason=Published source mismatch. This expected negative case is not counted as a successful verification. No package version bump, installation/build, browser, Cloudflare or demo acceptance was performed for this maintenance.

## 2026-11-12 Shared back-to-top and 0.33.2 preparation

Articles and Fragments now compose one BackToTop component/controller/stylesheet. Article reading progress stays separate; feed placement, localized labels, reduced motion and hidden keyboard state are covered by focused units and static rendering. Synchronize nine-language README, npm README and nine demo/starter Guide 5 pairs, plus architecture, visual and upgrade/release references. IDs, JSON sharing indexes, comments, configuration and starter ownership remain unchanged. The pending maintainer-tool changes below ship together; actual source/npm/starter identities and timings belong in the [0.33.2 delivery record](releases/0.33.2.md) and linked GitHub Release.

## 2026-11-12 Agent-selected technical validation (initial local preparation)

按本輪用戶授權，移除 .husky/pre-push 與其全量檢查腳本；提交時的暫存 lint/格式和文檔元數據檢查保留。維護工具將文檔、lint、格式、類型、指定單元文件、workspace／字體／集成／scaffold／包內 CLI、構建和現有 About 輸出斷言分開，agent 按實際改動選擇，不再由 npm-delivery 隱式調用全量 check 或 14 項矩陣。發佈機械步驟保留版本／審計／打包／身份／一次上傳與下載核驗；所有顯式選擇的檢查先於上傳執行，避免參數順序造成先上傳後測試。安裝工具提供無構建、一次默認構建、完整矩陣三檔，同一計劃拒絕重複選擇。

新增 VALIDATION_POLICY.md，並同步中立入口、AI／維護／npm／工具／貢獻／打包／分支／文檔工作流及可選驗收說明。默認不執行瀏覽器（含局部）、截圖／測量、Cloudflare 賬號與部署輪詢、demo 全文／教程比對或真實 Giscus 驗收；用戶負責 demo 回歸。agent 若建議例外，必須先解釋操作、原因、範圍和預計耗時，等待明確確認。全量技術組合與矩陣也需確認；--confirmed 僅記錄已獲得的授權，不能自行授權。混有瀏覽器的遠程模板及升級腳本已標明需要確認，包完成狀態不依賴 demo 狀態。舊發佈賬本保留歷史事實，不再作為現行執行門禁。

本次只改維護工具／文檔，不更改包運行時、消費者 doctor／upgrade、starter 受管文件或託管配置，不引入歷史結果緩存。23 項相關工具、恢復、消費者 doctor 和 starter 同步測試，以及 lint、元數據檢查已通過；新增獨立安裝加一次默認配置構建實際通過（97.93 秒、零漏洞），日誌在忽略的 acceptance-results/agent-validation-installed-smoke.log。沒有運行瀏覽器、Cloudflare／demo 驗收或完整矩陣；沒有提交、推送或發佈。

## 2026-11-12 Direct Fragment anchors and release tools (package/starter delivered)

按用戶本輪授權，先整理發佈工具與工作流的職責邊界，並用短鏈接改動進行真實交付。Fragment 卡片原生 ID、日期鏈接、複製／手動回退和跨頁定位統一為 `#ID`；版本化 JSON 和 `fragment/ID` 評論身份保持不變，不引入舊前綴別名。同步九語 README、npm README、九語 demo／starter Guide 1 和 Guide 5、架構與升級指引；歷史發佈賬本保留原事實。

維護工具拆分為能力目錄、依賴規劃器和實際 npm operations；原 release:npm 為兼容入口，新 release:tools 支持 list／plan／run。工作流只描述選用能力、必需門禁、交付依賴和完成憑證；同次計劃去重，不讀歷史指紋跳檢。維護腳本不進入 npm 包或 starter，消費者十一腳本覆蓋／推送鉤子／各環境審計及矩陣均保留。元數據與相關文檔經 suggest:docs 路由核對；實際發佈與驗收結果統一在 [0.33.1 賬本](releases/0.33.1.md) 補錄，準備狀態不視為已交付。

正式運行已完成一次 npm 0.33.1 上傳、源碼／SHA1／完整性下載恢復核驗與 starter 48d50d3 同步／推送；184 項完整主工程測試、238 項瀏覽器回歸、14 組獨立安裝構建、三處零漏洞審計和 npm 57／pnpm 55／真實 0.33.0→0.33.1 升級 57 項遠程驗收通過，各運行十一公開腳本，升級保護 152 個個人文件。首次推送的 Windows 臨時緩存 EPERM 與 registry 默認等待超時均保留原始失敗記錄，分別以相同源碼完整重跑和只讀核驗恢復，未繞過門禁、修改依賴或重複上傳。同次計劃的 source-check／installed-check 各執行一次，跨入口完整檢查和消費者命令重疊仍保留，不把工具化宣稱為已實現歷史結果複用。最終文檔推送後的公告／線上證據記錄在 GitHub Release 與忽略的最終憑證，避免為記錄自身部署再觸發一次部署。

## 2026-11-12 0.33.0 默認分享圖與短 ID（正式交付）

以 4a0b9f03820b4964ebf5a67146f643c5e42b347b 為基線，按用戶授權接入批准的 OG 圖並執行測試／文檔／安全發佈。代碼鏈為 site.ogImage 類型／默認值 → BaseHead → 既有 social resolve／publicDir handoff → OG／Twitter／JSON-LD；保留文章指定／生成／hero 優先級。包內新 JPG 與 CLI helper 通過現有 files/exports 交付，不新增 starter 受管實現。Nano ID 5 只在 CLI 生成 8 位字母數字 ID，js-yaml 讀取各語言現存 frontmatter，查重重試；按隨後用戶要求僅接受 8 位字母數字 ID，不保留長 ID 兼容；引號保護純數字 ID。demo 的 13 組碎片／九語言共 117 條全部重置為共享的短 ID，保留正文、時間和示例覆蓋；舊鏈接／評論不橋接，不操作用戶個人博客。

按 suggest:docs 職責同步九語 README、九對 demo／starter Guide 1 與 Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、UPGRADING、CHANGELOG 與發佈索引／0.33.0 賬本。AGENTS、維護流程與元數據規範沒有規則變化，歷史發佈事實不改寫。新增參數不是新的獨立圖片服務；文章 OG 優先級、基路徑／本地缺失文件失敗與碎片評論複用沿用既有邊界。實際門禁和 registry／starter／線上 refs 統一在 0.33.0 賬本隨執行補錄，不提前聲稱已發佈。

本輪正式執行已完成 npm 0.33.0 的一次上傳與只讀 registry 恢復核驗、starter 70a5ef7 的同步／推送、178 項單元／集成測試、238 項完整瀏覽器回歸、14 組獨立安裝構建和零漏洞審計，以及 npm 57／pnpm 55／真實 0.32.0→0.33.0 升級 57 項遠程驗收（各 11 個腳本，真實升級保護 152 個個人文件）。線上九語 162 篇文章／18 個列表頁、117 條新 ID 碎片、OG 圖原始字節及 Guide 1／5 的正文與代碼全部匹配 main，真實 Giscus 跨條目複用且未提交評論。默認自動等待 121.8 秒後的原始失敗、只讀恢復、各 refs／摘要與 Cloudflare 後臺權限限制保存在 [0.33.0 賬本](releases/0.33.0.md)，不把失敗改寫為通過。

發現可選配置示例被 Prettier 當作 TS 標籤語句補分號後，修正了 46 份文檔為完整對象調用，並實際解析驗證；修正源 8792ec6 已在 starter／在線教程交付。不可變的 npm 0.33.0 README 保留原片段，按文檔策略不因文案單獨再次發佈；發佈說明提供正確示例，後續實際版本帶入 npm README 修正。沒有改動已發佈運行時代碼或移動 npm 源碼標籤。收尾只更新維護賬本／升級指引，不改變 starter 受管內容；標籤與公告按既有流程完成，最後再次核對構建／線上／遠程 refs。

## 2026-11-12 Maintenance delivery (no npm release)

用戶授權將此前本地維護流程與 LF 清理改動正式提交併同步 starter，取代此前不提交／發佈的限制。完整核對 39 個工作區文件：包外維護工具／測試／文檔／換行配置，以及 16 個純格式文件（其中 14 個在 npm 包內）。根據 MAINTAINER_WORKFLOW 的行為判定門禁，運行時、導出、依賴、schema 和包內 CLI 行為均未改變；不升版本、不執行 npm publish，npm 保持 0.32.0，已有 npm tarball 保持原字節。此次包內源碼格式會隨未來實際版本發佈交付，不聲稱 npm 已含本次整理。

本次不引入消費者受管文件、不要求現有用戶遷移，因此不製造空 npm 版本或 starter 升級公告。九語 README／demo／starter 教程沒有行為變化，沿用此前逐項核對結論；此次僅將維護交付說明和狀態補入 CHANGELOG／本記錄。遠程 main／starter 在操作前分別與本地 `75c4879998c652e4c50c0f3b7ebc7abadc703ff5`／`1ecfcd51cde5ec25721cdc5d0b96b180973c674e` 一致。按正式入口提交、預檢、推送 main、同步／審計／驗證 starter，再核對遠程模板和線上完整文章庫；實際 refs、檢查結果與託管訪問限制在完成後補錄，準備記錄不作為已交付憑證。既有門禁和測試覆蓋不變，不復用歷史通過結果來跳過檢查。

源碼已提交併推送為 `310ee325936137c48475289e62b62b8dfb46ee3f`，提交／推送鉤子未繞過，完整檢查 176 項測試、289 頁構建、九語 About 斷言通過，main 依賴審計為零漏洞。starter 預檢無受管內容漂移；仍按用戶授權運行正式 `release:starter`，完成安裝、阻斷審計、一次 doctor/check（18.22 秒，內含 11.05 秒的 118 頁構建和九語 About 斷言），沒有緊鄰的第二次 build。全部索引／環境／產物記錄僅觀察，不用作跳過門禁的憑證。

starter 的實際新提交為 `2f7e16a8db698a46b1589c6390818fab32d1a3eb`，僅刷新 `package-lock.json`，package.json／配置／用戶教程無內容變化，主題範圍與實裝版本仍為 `^0.32.0`／0.32.0。按既有同步策略執行的 npm update 將 Astro 7.4.10 → 7.4.11、MDX 8.1.4 → 8.1.5 及相關 Astro 子依賴更新到原範圍內補丁，審計零漏洞、真實安裝與 doctor 已通過。同步後已恢復 main 的 workspace link；推送 starter 時原有完整 main 檢查再次通過，未複用之前的通過結果。npm registry 只讀核對仍為 0.32.0、gitHead `e452e8fac382be65d264bb83150d670db86403db`、SHA1 `1d016766e784fd3a7b54a4808fa0bdca5cbd57ab`，沒有運行 npm 發佈或新增版本／標籤。

main 對應 Cloudflare 構建 `b798e0ff-0c7a-4932-83ca-8bb68b5e282d` 成功；starter 新提交沒有 GitHub check-run。兩次分支推送後已對照 main 檢查線上九語言 162 篇文章、18 個列表頁、全部文章標題／HTTP 響應、舊文章／Markdown／索引／OG／About，以及 117 條碎片、靜態分享索引／菜單激活狀態和九語教程。真實移動端 Giscus 加載成功，跨兩條碎片複用一個 iframe，沒有提交評論。Cloudflare CLI 未認證，無法讀取後臺分支／預覽部署配置或活動生產版本元數據；構建成功加內容驗收不冒充這項後臺權限證明，最終文檔推送後仍需再讀回構建與線上狀態。

遠程 npm 模板本輪新驗收為 57 項／11 個腳本、43 條命令全部有計時且通過；pnpm 獨立新驗收為 55 項／11 個腳本、42 條命令全部有計時且通過，保留公開升級命令／不支持的包管理器預期拒絕、瀏覽器功能與個人文件保護斷言。原始證據集中於忽略的 `acceptance-results/maintenance-1112-*`，npm／pnpm 報告分別為 `acceptance-results/template-npm-1794420207257/report.json`／`acceptance-results/template-pnpm-1794420382520/report.json`。全倉格式和 lint 通過；收尾只補維護文檔，不改變包或 starter 受管文件，無需再次同步 starter。沒有新增可執行改動，未重跑只在包／集成行為發佈時要求的 14 組獨立安裝或全站瀏覽器矩陣，後續實際版本發佈仍遵守原門禁。

## 2026-11-12 LF 統一與獨立格式整理（本地未提交）

沿用 `75c4879998c652e4c50c0f3b7ebc7abadc703ff5` 基線，在此前未提交維護流程改動之上執行用戶授權的 LF 統一。先將全部 1057 個倉庫文件的原始／規範化摘要、19 個未提交文件的原始副本存入忽略目錄 `acceptance-results/lf-normalization-before/`。僅處理 Git 跟蹤／未忽略的倉庫文件，不進入 node_modules、生成目錄或診斷報告。613 個含 CRLF 的 UTF-8 文本轉換為 LF，二進制／非 UTF-8 文件保持原始字節；只有已診斷的 16 個文件額外調用現有 Prettier 配置整理縮進、折行、引號和尾逗號。轉換完成後確認原有 19 個未提交文件全部字節一致，再有意補充文檔；其餘原有改動繼續保留。

新增 `.gitattributes` 的 `text=auto eol=lf`、`.editorconfig` 的 UTF-8／LF 保存規則，Prettier 顯式指定 LF，統一 Git／編輯器／檢查器約定，不更改全局 Git 設置、不重置／強制檢出、不暫存。純換行轉換不產生新的 Git 內容差異。直接同步 CONTRIBUTING、MAINTAINER_WORKFLOW、CHANGELOG 與傳播的 AGENTS 入口／本記錄。九語言 README、npm README、demo／starter 教程、架構／視覺／元數據規範和歷史發佈記錄核對後無行為性說明需要更新；沒有新增消費者受管文件，starter manifest／安裝升級協議不變。本輪不升版本、不提交或發佈；未來發布仍遵守原門禁。

本輪完整 `npm run check` 通過：176/176 測試、Astro 零錯誤／警告、289 頁構建和九語言 About 斷言通過；lint 及全倉格式檢查通過，原有 537 個告警已消除。16 個格式文件中，8 個普通源碼通過 Prettier `--debug-check`；8 個 Astro 的該檢查直接比較位置／frontmatter 原文而報差異，另用公開 Astro 編譯器 AST 去除位置／純縮進節點、TypeScript AST 及內嵌樣式空白比較全部通過，不把通用 debug-check 的原始失敗當作通過。相關原始結果分別保留在 `acceptance-results/lf-format-debug-check.json`、`lf-astro-structure-check.json` 和 `lf-check.log`。

最終逐文件核對 1057 個原文件：108 個二進制／非 UTF-8 文件字節一致，預期範圍外的文本內容無變化、倉庫文本不再含 CRLF。原有 19 個未提交文件中 15 個最終仍字節一致，4 個僅有意追加文檔；全部 19 個原始行的順序和內容均完整保留。LF 轉換後 Git 舊 stat 大小曾導致純換行文件狀態誤報；先逐一驗證 595 個相同文件的 blob ID，再僅刷新這些條目，核對所有索引 blob／模式前後完全相同，暫存區仍為空。沒有重置、強制檢出或改動全局配置。證據為 `acceptance-results/lf-normalization-pass.json`、`lf-final-preservation.json`。本條記錄本地結果，不表示發佈／starter 同步；不重跑不相關的完整瀏覽器／安裝升級矩陣，未來正式發佈門禁保持原要求。

## 2026-11-12 維護流程四項低風險調整（本地未提交）

以 `75c4879998c652e4c50c0f3b7ebc7abadc703ff5` 為基線，核對完整未提交差異與新增文件。代碼鏈：`tools/maintainer/sync-starter.mjs` → 生成的 check 腳本 → `packages/theme/src/cli.mjs` doctor 已含 Astro check／build／啟用時的 About 斷言，因此只刪除緊接 check 的重複 build；安裝、審計、失敗阻斷、提交／推送順序不變。`scripts/maintainer-session.mjs` → `scripts/maintainer-evidence.mjs` 只記錄階段前後輸入／環境／構建產物指紋及採集耗時，不讀取歷史結果、不跳檢查；該指紋不覆蓋完整依賴字節和外部服務，不能當複用憑證。`scripts/check-template.mjs` 補每條命令及服務啟動／檢查／停止的時間，保留全部 11 個消費端腳本。`scripts/verify-release.mjs` → `scripts/verify-published-package.mjs` 新增顯式版本的只讀 view／pack 恢復入口與可選源／摘要核驗，正常發佈入口及其默認門禁不變。

按 `suggest:docs` 元數據候選同步直接職責文檔 MAINTAINER_WORKFLOW、PACKAGE_RELEASE、TEMPLATE_ACCEPTANCE、CHANGELOG，以及傳播的 AI_WORKFLOW／AGENTS 入口和本審計。九語言 README、npm README、九語言 demo／starter 教程、ARCHITECTURE／VISUAL_SYSTEMS、starter manifest 與工具適配入口均已核對：沒有消費端配置、安裝／升級、路由、視覺、分發所有權變化，故不機械改寫；不向用戶項目加入維護命令。歷史 release／發佈索引保留實際已發佈事實。本輪無 npm 文件變更，不升版本、不提交或發佈。新增測試覆蓋重複執行不復用、隱私／指紋變化、構建失敗阻斷及只讀恢復身份／重試邊界；實際執行結果如下。

本輪實際驗收：初次完整檢查受沙箱符號鏈接權限限制，隨後在允許既有夾具鏈接的環境重跑 `npm run check` 通過（175 項測試、Astro 零錯誤／警告、289 頁構建、九語 About 斷言）；補充 Git／批量產物哈希測試後最終完整測試集 176/176 通過。npm 公開模板驗收 57 項／11 個腳本通過，43 條命令均有開始時間與耗時。只讀恢復入口實際核對已發佈 0.32.0 的 tag、gitHead 和 SHA1 成功，未再次發佈；成功清理下載目錄且釋放鎖。當前 1257 個產物的摘要在順序／8 併發採集下相同，本機單次採集約從 5.2 秒降到 0.7 秒，此數值僅為觀察，不是性能保證。證據見忽略目錄 `acceptance-results/workflow-*`、`acceptance-results/template-npm-1794416745401/` 與 `acceptance-results/maintainer-1794416725666-20604-QTgkIF/`。

文檔元數據、lint、全部本輪修改文件的格式和差異空白檢查通過。全倉格式掃描先混入執行中的測試產物；待進程結束並清理初次權限失敗遺留的臨時夾具後重跑，仍報告 537 個本輪未改文件的既有格式告警，抽查為 CRLF 換行，未批量改寫。沒有運行會提交／切換真實分支的 starter 同步；同步行為由注入測試、真實 doctor 子進程測試和公開消費端驗收核對。頁面／運行時／升級協議未變化，未重跑全站瀏覽器與 14 組安裝矩陣，正式發佈時這些門禁仍按原規定執行。

隨後 pnpm 公開模板驗收 55 項／11 個腳本通過，證據為 `acceptance-results/template-pnpm-1794416934360/`；逐命令計時字段也完整通過核對。npm／pnpm 均保留獨立 build 及原有瀏覽器功能／個人文件保護／碎片分享索引斷言，沒有因新增計時而縮減覆蓋。最終 HEAD 保持原基線，未暫存、提交、發佈或同步真實 starter 分支。

## 2026-11-12 0.32.0 正式交付收尾

按用戶授權完成完整文檔複核、0.32.0 源碼提交／推送、一次正式 npm 上傳、只讀 registry 處理延遲恢復、starter 同步／推送、公開 npm／pnpm 與真實已發佈升級、線上文章庫／碎片／索引／評論／SEO／搜索／九語教程驗收。166 項單元／集成測試、238 項完整瀏覽器回歸、14 組獨立安裝構建及零漏洞審計均通過；兩個升級層分別保護 104／152 個原有文件，1052 個 main 文件字節保護通過。具體 refs、校驗和、原始失敗及恢復邊界統一見 [0.32.0 發佈賬本](releases/0.32.0.md)。收尾只更新維護文檔與交付事實，不改變 npm 文件或 starter 受管內容；標籤固定到實際 npm 源碼，最終公告記錄 main 收尾 ref。此前本地未發佈審計保持當時事實，Cloudflare 後臺設置訪問限制如實保留。

## 2026-11-11 0.32.0 發佈前文檔複核

用戶授權先執行文檔工作流，再按正式安全發佈流程提交／發佈 npm／同步 starter／線上驗收，取代此前僅本地評審的限制。以 d41e151b136ef80e2ce3e4d418749e78cf361183 為基線，對完整工作區差異及未跟蹤源碼逐項核對：共享分頁排序／版本化 JSON → 路由注入／sitemap → 分享客戶端生命週期／異常與一次跳轉保護 → 日期／複製／評論控件和共享分頁 → 安裝／升級／公開模板及瀏覽器驗收。正式主站仍每頁默認 20 條、九語共 117 條示例，demo 評論開啟；臨時每頁 5 條評審文件保持忽略且不分發。

沿元數據職責同步九語 README、九對 demo／starter Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、UPGRADING、CHANGELOG、發佈索引及 0.32.0 賬本，明確 0.32.0 版本邊界、保留 ID、JS／緩存／404 限制、共享 theme.pagination 和獨立 pageSize。糾正多輪視覺迭代後的按鈕雙切角與標題間距描述；歷史 release／審計保留當時事實。Guide 1–4、AGENTS／工具適配入口、工作流／元數據規範及 manifest 所有權沒有變化，不機械改寫。公開模板驗收補實際兩頁碎片、靜態 JSON、根鏈接跨頁定位和共享分頁導航，個人文件保護斷言保留。僅補測試邊界和文檔，不為文案變更產品代碼。

實際門禁、registry／starter refs、遠程安裝／升級、線上結果和託管限制統一記入 [0.32.0 發佈賬本](releases/0.32.0.md)。發佈前不提前聲稱 npm／遠程 starter 已交付；沒有額外自主外觀截圖驗收。

## 2026-11-11 Fragments 評論按鈕簡化（本地未提交）

隨後按用戶反饋補上對稱的 5px 右下切角：沿用同一青灰／亮青描邊，不恢復彩色角標或漸變。僅調整 clip-path 與裝飾偽元素，共享對角描邊聲明；VISUAL_SYSTEMS 和 Unreleased 同步為雙切角。此項小型 CSS 迭代不重跑評論邏輯／安裝升級驗收，繼續由用戶查看本地外觀，未提交／發佈。

用戶評審後採用近透明背景、細青灰邊框和單個 5px 左上切角，hover／鍵盤聚焦時亮青，保留內側可見聚焦環。移除上一版小按鈕對大卡片雙角標樣式的綁定、紫色漸變和無用尺寸變量；卡片本身仍使用原共享邊框。保留按鈕尺寸／位置／文字和全部評論行為，無新增腳本、依賴或重複動畫。VISUAL_SYSTEMS 與 Unreleased 按當前代碼同步；此前雙角按鈕的審計保留當時事實。此輪由用戶查看本地外觀，沒有另做自主截圖；未提交或發佈。

本輪 289 頁構建、23/23 Fragments 瀏覽器回歸（15.9 秒）、lint、格式及文檔元數據／31 份文檔鏈接／45 對教程／117 個教程路由鏈接檢查通過，證據見 `acceptance-results/fragment-button-simple-*`。沒有新增測試或重跑全站／安裝／升級／遠程驗收。

## 2026-11-11 Fragments 評論按鈕氛圍適配（本地未提交）

評論按鈕接入既有共享切角邊框規則，通過 CSS 變量縮小為 16px 角標／10px 高度／4px 切角；深藍灰至暗紫背景、冷色文字在 hover／鍵盤聚焦時提亮，內側青色聚焦環避免被裁切。保持原有位置、尺寸、文案和評論事件；按鈕不新增重複動畫或腳本。同步 VISUAL_SYSTEMS、Unreleased 與本記錄，用戶配置／教程／分發接口均未變化，不機械改寫九語 README／教程。繼續保持本地評審、未提交／發佈。

最終 289 頁構建、23/23 Fragments 瀏覽器回歸（15 秒）、lint、格式、95 份文檔元數據與 31 份維護文檔／45 對教程／117 個教程路由鏈接檢查通過，證據為 `acceptance-results/fragment-button-*`。未增加外觀截圖或額外測試代碼，未重跑全站瀏覽器、完整單元、安裝／升級或遠程交付。

## 2026-11-11 Fragments 共享卡片邊框與日期高亮（本地未提交）

按用戶視覺迭代要求，將 Fragments 接入 blog-list.css 既有 Blog 卡片模式的青／粉對角切角邊框、懸停／聚焦輝光與閃爍規則，保留 Blog 首卡的大角標及列表模式行為。沒有複製邊框 CSS；Fragment 路由只保留定位、佈局和背景，去掉舊圓角整圈邊框／陰影。日期不再懸停下劃線，改為青色文字／微光並保留鍵盤聚焦環；time 繼承鏈接顏色。卡片間距、分享／分頁／索引／評論邏輯未改，靜止狀態無新增動畫，減少動態效果時關閉邊框閃爍。

同步 VISUAL_SYSTEMS、Unreleased 與本記錄；用戶配置、CLI、安裝／升級步驟和九語 README／教程沒有新增事實變化，保留此前同步內容。此輪僅由用戶查看本地外觀，沒有執行額外自主截圖／外觀測量。繼續保持未提交、未發佈。

本輪構建 289 頁、lint、格式及原有 Blog 卡片／列表與 Fragments 瀏覽器回歸 29/29 通過；文檔元數據 95 份、31 份維護文檔鏈接及 45 對教程／117 個路由鏈接複核通過。第一次文檔檢查與 e2e:prepare 臨時夾具生成重疊，誤掃其臨時 Markdown；等待夾具正常清理後按原規則復跑通過，未修改校驗器或臨時內容。證據見 `acceptance-results/fragment-frame-*`，此輪未重新運行完整單元／全站瀏覽器、安裝／升級或遠程交付。

## 2026-11-11 Fragments 複用 Blog 分頁（本地未提交）

沿現有 CyberPagination／buildPaginationModel → Blog／標籤調用 → Fragments 路由 → 共享樣式／跳頁腳本核對，將 Fragments 的獨立分頁 HTML／CSS 替換為同一組件，傳入碎片根路徑、既有九語通用分頁文案和 THEME.PAGINATION 配置。每頁碎片數量仍獨立；穩定分享、ID→頁碼 JSON、評論及卡片／標題佈局未改。沒有新配置、依賴、分發文件或 manifest 所有權變更；保留組件既有 blogRoot 參數，不擴展無關 API 重命名。

按完整工作區運行文檔發現，同步九語 README、九對 demo／starter Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、Unreleased 與本記錄。說明共享 theme.pagination、獨立 theme.fragments.pageSize 和待發布狀態；既有分享說明繼續適用。歷史 release／此前審計、工作流／元數據／AGENTS 與 Guide 1–4 沒有事實變化，不機械改寫。驗證證據記錄在 `acceptance-results/fragment-pagination-*`；未提交、推送、發佈或同步遠程 starter，也未執行自主外觀截圖驗收。

本輪實際驗證：完整 check 166/166、Astro 零錯誤／警告、289 頁構建及九語 About 校驗通過；lint、格式、95 份文檔元數據、31 份維護文檔鏈接與 45 對教程／117 個路由鏈接檢查通過。首輪瀏覽器為原有 21 項通過、新增兩項因精確正則沒有匹配模板空白而超時；修正為按可訪問名稱選擇頁碼後，完整 Fragments 專項 23/23 通過（15 秒，無重試、未放寬斷言／時限）。九語靜態 HTML 驗證共享組件、當前頁語義、正確碎片路徑與單頁不渲染分頁。真實本地每頁 5 條的評審服務完成頁碼點擊及根分享鏈接跨到第三頁的功能檢查，索引仍為原映射。此次未重新運行全站瀏覽器、獨立安裝／升級或遠程交付驗收；上一輪對應結果保留為歷史，不冒稱本輪新跑。

## 2026-11-11 Fragments 穩定列表定位鏈接（本地未提交）

以 `d41e151b136ef80e2ce3e4d418749e78cf361183` 為基線，按工作區運行 suggest:docs，沿列表排序／pageSize → 共享構建索引 → 條件注入 JSON 路由 → 日期／複製入口 → 客戶端按需定位／失敗／生命週期 → 靜態與瀏覽器驗收核對。分享統一使用語言根列表加 `#fragment-ID`，當前頁存在時不請求索引；跨頁時僅加載本語言的版本化 ID→頁碼元數據。數字分頁地址可糾正仍存在頁面的舊 hash，已不存在的頁碼仍走普通 404。未引入詳情頁、額外配置或依賴，評論仍使用原 ID。索引生成與分頁用同一函數，防止規則漂移；一次跳轉標記立即清除，防緩存不一致循環；複製回退顯示可選中鏈接。

同步九語 README、九對 demo／starter User Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE 與 Unreleased changelog，明確待發布、JS 需求、重建／保留 ID 和舊頁碼 404 邊界。README 傳播的投稿／列表資料、工作流入口與歷史 release 無事實變更，保留原文。新路由／腳本／工具均為 package-owned，現有 manifest 的包分發邊界不變；教程繼續由既有 source override 管理，不復制運行時到 starter。本輪驗證以 `acceptance-results/fragment-links-*` 為準，未提交、推送、發佈或同步遠程 starter；沒有執行自主外觀截圖驗收。

本輪最終驗證：lint、格式、文檔元數據／本地鏈接及 45 對教程一致性檢查通過；完整 check 為 166/166 測試、Astro 零錯誤／警告、289 頁構建與九語 About 運行時校驗。獨立 tarball 安裝的 14 組構建及依賴審計通過（零漏洞），啟用碎片後實際讀取新 JSON 索引並核對穩定 href。真實 0.31.0 基線經隔離 registry 的 npm exec/npx 升級到本地 0.33.0 測試夾具，6 類場景、104 個原有文件保護及啟用後的索引／鏈接斷言通過；0.33.0 僅為升級夾具，倉庫版本與鎖文件未變。

瀏覽器初跑及首次復跑均為 227/228，英文 reading-width 用例在 30 秒總時限內未完成導航；保留原始日誌和首輪 trace。追蹤發現它重複加載真實 Giscus，首輪共有 175 個站外請求；將該佈局專項的遠端腳本替換為空響應，保留所有九語／十種寬度／正文幾何斷言，評論協議繼續由原有專項驗證。同步修正驗收文檔中首頁 720px／文章 780px 的既有寬度描述。隨後完整套件 228/228 通過（原 6 workers、無重試、未放寬時限），其中全部 21 項碎片用例通過；這項修正只隔離測試網絡，沒有修改產品評論接入。最終證據見 `fragment-links-browser-isolated-final.log`，不以單例重跑替代全量通過。

本地評審使用忽略目錄中的配置臨時設置每頁 5 條，正式默認仍為 20；HTTP／功能瀏覽器驗證中文 13 條內容共 3 頁，根列表分享鏈接自動定位第三頁，日期 href 仍為不含頁碼的分享地址。首次 dev 啟動被歷史 HTML 證據掃描拖慢，重啟時僅在臨時評審配置排除這些入口；正常啟動及功能檢查日誌分別為 `fragment-links-local-restart.log`、`fragment-links-local-check.log`。未改正式站點配置，也未宣稱重新執行線上、遠程 starter 或其他平臺驗收。

## 2026-11-11 0.31.0 正式交付收尾

按用戶授權完成文檔複核、主倉庫提交／推送、默認全部門禁及一次 npm 上傳；registry 處理超時後只讀重試至下載／來源／完整性核驗通過，再同步並推送 starter。164 項測試、218 項完整瀏覽器用例、14 組獨立安裝構建／審計、公開 npm／pnpm 與真實 0.30.0→0.31.0 升級、最終 starter 推送後的線上驗收均通過；具體 refs、文件保護、命令行為、原始日誌與託管設置限制統一見 [0.31.0 發佈賬本](releases/0.31.0.md)。九語 README、45 對教程及升級／架構／驗收說明與代碼一致，95 份文檔元數據通過。收尾只記錄交付事實，不再改變 npm 文件、starter 受管文檔或依賴範圍；先前“本地未發佈”的審計保留為當時事實。

## 2026-11-11 0.31.0 發佈前文檔複核

用戶授權在完成文檔工作流後正式提交、發佈 npm、同步 starter 併線上驗收。基線仍為 `cad02c83ecb83b566d489825c053320dea3dc5b6`，完整複核當前未提交 CLI、共享解析器、語言選擇／配置加載／文件寫入及安裝／升級／公開模板驗收，沿九語 README → 九對 demo／starter User Guide 5 → npm README／ARCHITECTURE／TEMPLATE_ACCEPTANCE／UPGRADING／CHANGELOG 與發佈索引核對。將待發布說明改為“需要 0.31.0，0.29–0.30 顯式指定語言”的準確邊界，舊 release 與本地未發佈階段的審計保留歷史。代碼仍為事實來源，不為匹配文檔改變運行邏輯。README 傳播的投稿／列表文檔和視覺／路由規範無事實變化，保持原文；沒有新增分發路徑，manifest 所有權不變。實際發佈、遠程安裝／升級及線上證據統一記入 [0.31.0 賬本](releases/0.31.0.md)。

## 2026-11-11 new-fragment 與 new-post 統一（本地未發佈）

以 `cad02c83ecb83b566d489825c053320dea3dc5b6` 為基線，按當前工作區執行 suggest:docs，沿主 CLI → new-fragment／new-post → 共享 resolveLocales → 項目配置語言歸一化 → 排他寫入生成文件 → 單元／打包安裝／升級驗收核對。默認改為全部啟用語言，同次生成共用 UUID 和 ISO 時間；優先級、空白／大小寫／去重／語法校驗及顯式覆蓋跳過配置與 new-post 一致。new-post 原導出路徑保留，現有行為不變。碎片不自動翻譯，不改站點語言開關、原有內容或討論映射。

本輪實際驗證：lint、94 份維護文檔元數據、31 份文檔鏈接及 45 對教程／117 個教程路由鏈接通過；完整 check 164 項測試、Astro 零錯誤／警告、289 頁構建和九語 About 運行時校驗通過。獨立 tarball 安裝驗證九語言骨架逐字一致、顯式選擇及原文件保護；真實 0.30.0 基線到隔離未來版本夾具的六場景升級保留 104 個用戶文件，並驗證默認跳過禁用中文。未運行發佈用的完整 14 構建矩陣或遠程模板／線上驗收。首次完整檢查發現舊教程測試籠統禁止全文出現“尚未發佈”，現限定為已發佈集成的升級引言，允許後續小節準確標註新 CLI 待發布；保留其他教程斷言，重跑全部檢查通過。原始失敗和最終日誌分別保留為 `fragment-cli-check-first-doc-assertion.log`、`fragment-cli-check.log`、`fragment-cli-installed.log`、`fragment-cli-upgrade.log`。README 傳播候選 ASTRO_THEME_LISTING／THEME_SUBMISSION_CHECKLIST 的產品描述與投稿流程未變，無須改寫。

同步九語言 README、九對 demo／starter User Guide 5、npm README、ARCHITECTURE、TEMPLATE_ACCEPTANCE 與 Unreleased changelog，明確新 CLI 默認行為尚未發佈，已發佈 0.29–0.30 仍默認單一語言。教程繼續說明顯式語言、共享 ID／時間與後補翻譯。直接命中但職責未變的視覺／路由／配置／發佈流程文檔及 CLAUDE／Cursor 入口不重複改寫，歷史 release 和舊審計保留歷史事實。語言目錄仍由用戶持有，未新增 starter 文件或分發所有權，因此無需新增 manifest 條目。不提交、發佈、推送或同步遠程 starter；本輪實際驗證結果見本地 `acceptance-results/fragment-cli-*`，不復用先前發佈結果冒充本輪驗收。

## 2026-11-11 0.30.0 正式交付收尾

完成文檔工作流後按正式流程發佈一次 npm 0.30.0，讀回 registry 並驗證準備包完整性，再同步／推送 starter。九語 README、教程、升級說明、架構／視覺／組件參考與實現一致；45 對教程及文檔鏈接核對通過。源碼、包和個人文件保護、Windows／Linux 完整驗收、真實公開升級及線上文章庫／評論／搜索結果統一見 [發佈賬本](releases/0.30.0.md)。後續維護提交只修正真實動效的驗收觀測和記錄交付事實，包文件未變，無須重複 npm 發佈或再次更新 starter 依賴。歷史失敗、網絡傳播恢復與直接核驗不了的託管設置均在賬本保留，不將其改寫為從未失敗。

## 2026-11-11 特效組件與 Fragments 發佈前文檔核對

正式交付階段的證據記錄在 [0.30.0 發佈賬本](releases/0.30.0.md)。Linux 驗收發現的動態減弱動效狀態標記觀測，經本地診斷證實畫面仍會停止／恢復；維護用例改為直接檢查所有節點、邊和信號座標凍結、實際恢復和 pagehide 清理，未修改 npm 動效或依賴實現。內部標記通知差異的根因未確定，不聲稱修復；完整跨平臺複驗結論以賬本實際記錄為準。

以 `b1564bc24835ab39da4aa31b54c918e24249617e` 為基線，核對當前全部未提交變更，執行 suggest:docs，並沿頁面配置、包默認值、標準路由、組件／腳本／樣式、導出與打包清單、starter manifest、生成結果和測試逐項追蹤。負責的架構／視覺／驗收參考及新增 REUSABLE_EFFECTS 記錄十四組組件的 DOM 綁定、文字配置、生命週期、場景適配與驗證路徑；鏡面和走廊保留原實現。

直接命中文檔包括 AGENTS、九語 README、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、REUSABLE_EFFECTS、CHANGELOG、UPGRADING 和發佈賬本。發現器寬泛匹配的歷史 release、舊審計段落保留當時事實；CLAUDE／Cursor 繼續指向中立入口，工作流和元數據規範沒有改變，不重複改寫。傳播候選為空。九語 demo／starter 的五篇用戶教程共 45 對繼續核對；沒有新用戶配置或 CLI，原啟用／升級教程仍適用，新增升級說明明確 demo 數據不覆蓋個人內容。

demo 當前主動開啟文章／碎片評論，取代先前臨時開啟後恢復關閉的要求；包／starter 默認保持關閉。九語言各十二條示例是展示內容，保留跨語言 ID，不進入 starter 管理清單。Astro 7 原已使用，本輪只澄清 README；JSON 日誌與後臺服務只是討論內容，沒有實現，不能作為新增功能宣傳。正式門禁、來源版本與交付狀態統一記錄在 [0.30.0 發佈賬本](releases/0.30.0.md)，不提前宣稱已發佈。

## 2026-11-11 0.29.0 正式交付

用戶隨後授權正式發佈，取代前期“先不提交／發佈”的約束。恢復 demo 碎片評論為關閉，保留列表開啟；包／starter 的默認列表與評論繼續關閉。代碼、教程及分發準備提交後，按正式門禁發佈一次 npm 並核實下載，同步並推送 starter。具體 refs、檢查結果、原始失敗及恢復邊界統一記錄在 [0.29.0 發佈賬本](releases/0.29.0.md)，舊本地審計保持當時事實。

發佈收尾發現並修正兩處維護驗收假設：遠程腳本補齊新 fragment CLI 與文件保護／feed 檢查；全新 CI 顯式創建證據目錄，獨立 dev／preview 使用系統分配端口而非共享固定端口。保留所有舊斷言及每個消費端命令必須執行的要求。上述改動均不在 npm files 範圍內，沒有修改依賴源碼、主題視覺或另發同一 npm 版本。按已提交範圍複核文檔，更新負責的驗收參考、發佈索引及新版本賬本；用戶教程與配置接口沒有再變化，45 對源／模板繼續一致。最終線上及跨平臺結果以發佈賬本和實際本輪證據為準。

## 2026-11-11 完整本地驗收與間接依賴修復（未提交／未發佈）

用戶要求重跑當前全部未提交實現的完整檢查、瀏覽器、獨立安裝及升級驗收；基線 HEAD 仍為 `2fbb9201d9b3d96cafd165250de847dec74d9b2c`。首次受限環境檢查在臨時目錄鏈接處出現 EPERM，保留失敗日誌後在正常權限環境重跑，未改測試斷言或第三方源碼。完整檢查首次正常運行通過，但獨立的主倉庫依賴審計發現 RSS 間接依賴 fast-xml-parser 5.11.2 的一項低危問題；依據[上游公告 GHSA-474x-hrwr-fgx4](https://github.com/advisories/GHSA-474x-hrwr-fgx4)，通過包管理器更新到現有聲明範圍內的 5.12.0，同時更新它要求的 is-unsafe 2.0.3、strnum 2.5.1。僅變更根 package-lock.json，未添加直接依賴、override、Giscus npm 包或廠商補丁。修復後重新執行完整檢查，再繼續其他驗收。

本輪最終狀態的實際結果：

- lint、完整 check 通過：161/161 測試，Astro 零錯誤／警告，構建 289 頁面、162 篇文章搜索／Markdown 導出及九語 About runtime 校驗通過。主倉庫依賴審計為 0 漏洞。
- 使用上述構建產物，先單獨運行 e2e:prepare，再運行全部 Playwright 用例；194/194 通過，原 6 workers、無重試，耗時約 166 秒。沒有削弱超時／斷言、降低併發或用單例重跑替代全量通過。
- check:installed -- --build --audit 通過：實際 tarball 無 workspace 鏈接安裝，CLI／配置／用戶文件保護及 14 組語言／首頁前綴／關閉功能／音樂與碎片構建通過，獨立項目審計為 0 漏洞，約 265 秒。
- check:upgrade -- --baseline 0.28.0 通過：下載真實已發佈基線，經本地 registry 用真實 npm exec/npx 升至隔離 0.30.0 測試夾具，6 類場景和 104 個原有文件逐字節保護通過，約 105 秒。覆蓋舊項目不加 scripts 使用 new-fragment、顯式啟用後顯示原有碎片，以及新路由衝突報錯並保留原文件。0.30.0 僅為夾具，沒有發佈或修改倉庫版本。
- 獨立音樂瀏覽器專項的 10 類檢查通過，涵蓋不支持 Range 的播放與真實進度拖動、會話恢復、手動暫停、語言導航、移動端存儲拒絕及四種真實 shell 樣式。
- 恢復本地 dev 後，用未攔截的真實 Giscus 官方 client.js／iframe 只讀複驗：就緒狀態 ready，關閉再開仍是同一實例；未登錄授權、未提交評論、未合併／刪除討論。這項真實遠程加載檢查與完整套件中的協議模擬分別記錄。

按文檔工作流複核新增鎖文件變化；suggest:docs 對單獨 package-lock.json 沒有推斷候選，仍人工追蹤 RSS 依賴鏈和上游公告，不以工具漏命中為跳過依據。現有配置、教程操作和發佈流程均未改變，只在此記錄實際修復與最終驗收，不把測試結果寫進舊發佈賬本，也不改變此前尚未交付功能的狀態。九語教程源／模板與本地鏈接繼續通過檢查。

證據保留於忽略目錄：full-validation-check.log（權限失敗）、full-validation-check-unrestricted.log（修復前通過）、full-validation-check-final.log（修復後通過）、full-validation-lint.log、full-validation-audit-details.json（修復前報告）、full-validation-audit.log（修復後）、full-validation-{browser,installed,upgrade,music,live}.log、full-validation-stages.json、full-validation-live-giscus.json；升級的文件哈希與場景見 upgrade-1794370164215/report.json。此輪驗證平臺為本機 Windows／Chromium，不冒稱新跑 Linux、Firefox、Safari 或託管平臺驗收。未提交、push、發佈、同步遠程 starter 或部署，臨時評審開關保持不變，本地開發服務已恢復。

## 2026-11-11 全部未提交改動的代碼優先文檔複核

基線為當前 HEAD `2fbb9201d9b3d96cafd165250de847dec74d9b2c`，範圍取完整 `git status`／工作區差異及未跟蹤源碼，而非僅本輪編輯文件。默認運行 suggest:docs，配置／路由／腳本／分發／驗證等域廣泛命中全部維護文檔，沒有額外傳播項。逐項以實現核對文檔；沒有為了匹配說明修改運行時。未跟蹤的 `.fragments-fixture-JFauK2/` 是測試骨架殘留，不屬於產品或 starter 分發輸入，保留未動。

| 核對鏈路                         | 實際代碼與分發來源                                                                                                   | 文檔處置                                                                                                                                                                |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 默認開關、分頁、語言和菜單       | package schema/defaults → project/config/theme、診斷 adapter → integration 路由 → CommonHeader、fragments 路由／標籤 | ARCHITECTURE、VISUAL_SYSTEMS、九語 README／Guide 5 按默認關閉、條件路由、獨立菜單開關和本地評審配置區分說明                                                             |
| Markdown、排序與討論 ID          | content-schema、utils/fragments、九語示例 Markdown                                                                   | 九語 demo／starter Guide 5 補訪問路徑、pageSize 1–100、僅 .md 和無草稿／未來日期過濾；保留穩定 ID、UTC、翻譯共用 ID、重複 ID 報錯及文章導出隔離的正確說明               |
| 文章／碎片評論複用及彈窗生命週期 | BlogPost → Giscus.astro／comments.ts；FragmentComments → fragment-comments.js                                        | 修正九語 Guide 5 與 npm README 的“關閉卸載”；說明首次點擊加載同一官方 client.js、關閉保留實例、切換更新 term，無 Giscus npm 包。保留錯誤／15 秒超時／重試說明           |
| CLI、升級、starter 所有權        | new-fragment、cli／cli-new-page、starter manifest/package、installed／upgrade 驗收                                   | 核對默認語言、顯式已啟用語言、UUID、排他寫入、舊腳本無需修改和用戶文件保護；驗收文檔修正當前 11 項命令及可選 baseline，保留真實包／遠程交付的門禁邊界                   |
| 測試與文檔發現工具               | comments／fragments render、e2e fragments／home-status／tags、build-e2e-smoke-config、suggest／validate              | TEMPLATE_ACCEPTANCE 改為如實描述攔截 client.js 和 iframe 的協議模擬，不冒稱執行真實 Giscus；現有緩存隔離、標籤計數、首頁 CSS padding 斷言及內容元數據排除說明與代碼一致 |

九語 README 補明確“尚待發布、已有博客須先升級到含此功能版本”，UPGRADING 改為本地教程源碼鏈接及遠程交付條件，避免把尚未發佈的教程當成已上線。保留本地評論臨時開啟供用戶評審的實際配置，並在架構／視覺／驗收說明中記錄交付前恢復關閉；不將它誤寫成包默認值，也不在此次文檔核對中關掉用戶正在檢查的功能。

複核 Guide 1–4 與 Guide 2 新增導航，安裝／文章寫作／普通及共享評論接口未變化，現有說明繼續有效。45 對九語五篇教程在歸一化 LF／CRLF 後全文一致，117 個教程站內鏈接和封面路徑通過，30 份當前維護文檔本地鏈接通過。README／教程描述面向使用者，不新增維護髮布步驟。

跳過改寫：CLAUDE／Cursor 已委託中立入口；AGENTS、AI_WORKFLOW、DOC_METADATA_SPEC、DOC_SYNC_WORKFLOW、MAINTAINER_WORKFLOW、PACKAGING_WORKFLOW 的現有未提交同步與實際職責一致；分支／發佈流程、貢獻規範、主題宣傳／提交清單無需因可選功能機械擴寫。CHANGELOG 仍放 Unreleased，包版本不變；docs/releases 與舊審計保留當時事實，不把本地未發佈功能回填到歷史交付。完整文件清單和結構校驗報告見忽略目錄 `acceptance-results/current-doc-review.json`。

本輪新驗證：11 項評論／碎片／starter 單元測試及兩項真實消費端 HTML 構建測試通過；主站構建通過，生成 289 頁面、162 篇文章的搜索和 Markdown 導出；91 份維護文檔元數據及 git diff --check 通過。未重新運行完整瀏覽器、獨立安裝／升級、遠程 Giscus、npm／遠程 starter 或線上驗收，不沿用舊記錄冒稱本次驗證。沒有提交、push、發佈、同步遠程 starter 或部署。

## 2026-11-11 Giscus 依賴與舊實現殘留複核

核對當前工作區的根／主題 package.json、package-lock.json、node_modules、文章與碎片組件及客戶端：沒有 giscus、@giscus/react、@giscus/vue 或 lit 安裝依賴，也沒有 Giscus web-component 導入。兩處評論均複用 Giscus.astro、utils/comments.ts#giscusConfig 和官方 client.js；碎片僅增加原生彈窗及討論切換層。同一列表頁首次點擊加載一個客戶端／iframe，關閉保留實例，切換通過 setConfig 更新 term。此前審計中官方 web component 的描述屬於早期實現，不能作為當前行為依據。

發現 ARCHITECTURE 的當前說明仍描述 npm web component、關閉銷燬和異步 import，已按現有代碼修正。現有超時、來源／當前 iframe 校驗、舊討論響應隔離、重試與焦點／滾動恢復都有實際職責，未為簡化而刪除。文檔發現工具以 ARCHITECTURE、CODE_DOC_AUDIT 和主題 package.json 為輸入；包依賴本身無需變更。用戶配置、教程操作、視覺樣式、發佈工作流與歷史 release 均未變化，傳播候選不機械改寫；舊審計保留階段事實。本輪僅修正文檔。新執行的 6 項評論／碎片單元測試和 91 份文檔元數據檢查通過；未重跑構建、瀏覽器或真實遠程評論驗證，不沿用舊驗收數冒稱新跑。

## 2026-11-11 碎片評論空白與複用修正（本地待審）

針對本地預覽做實際網絡／DOM 診斷：Giscus widget 和資源返回 200，無失敗請求；新討論尚無內容時的 discussion-not-found 不屬於加載失敗。確認兩個本地缺陷：彈窗的 header 被 Cyber 全站 header 規則固定到面板外，標題／關閉控件脫離彈窗；客戶端僅等本地模塊 import 完成便清空提示，未等待遠程 iframe 就緒，且沒有遠程失敗或超時反饋。未聲稱通過修改網絡環境修復外部服務。

彈窗標題改為局部 div；文章與碎片現在共用原有 Giscus.astro 和 utils/comments.ts 的配置類型／解析，消除重複倉庫參數、語言映射及 term/number 篩選。文章維持官方 client.js 輸出和原配置語義，彈窗保留官方組件的掛載清理小層；沒有另建評論服務、修改依賴源碼或訪問私有接口。彈窗等待 iframe load 與可信來源／當前 iframe 的公開就緒消息，15 秒未就緒或顯式錯誤顯示九語失敗／重試，正常空討論可就緒。關閉、重試、導航清理計時器和監聽；忽略其他來源消息。

完整 check 通過（161 測試、類型零錯誤／警告、構建及 About 校驗）；6 項彈窗專項和原併發完整 Chromium 192 項通過。覆蓋慢／靜默遠程、load 不等於 ready、超時重試、錯誤／空討論、關閉初始化中任務、移動端關閉控件邊界；原有文章九語及自定義映射的最終 HTML 屬性測試繼續通過。真實 Giscus 複測狀態 ready、iframe 可見，未提交評論或合併／刪除討論。

按工作區差異運行文檔工作流，更新架構、視覺、驗收參考、npm README 和九語 demo／starter User Guide 5；五篇教程的 45 對源文件保持一致。README 的基本啟用步驟、CLI／升級協議未變，歷史 release 與舊審計段落保持歷史。check:docs、lint 和 git diff --check 通過；原始證據在 acceptance-results/fragments-loading-*。本地 demo 的評論繼續臨時開啟供用戶 review，包／starter 默認仍關閉；交付前需恢復臨時開關。未提交、發佈或 push。

## 2026-11-11 Fragments／碎片（本地待審）

基線 `2fbb9201d9b3d96cafd165250de847dec74d9b2c`，沿 package schema/defaults → 派生配置／診斷 adapter → 內容 loader／條件路由 → 菜單／九語消息 → Markdown 列表 → 原生 dialog／官方 Giscus web component → 主 CLI／starter manifest 核對。命名統一為 fragments／new-fragment／theme.fragments；包與 starter 的列表和評論均默認關閉，demo 僅開啟列表。未開啟時不讀取碎片內容，也不佔用用戶自定義 fragments 路由。文章評論配置與原有討論關聯不變；不自動合併或刪除 GitHub 討論，不修改第三方實現。

九語 README、新增獨立 User Guide 5、Guide 2 入口及 demo／starter 教程源同步。完整五篇教程的 45 對文件逐份一致；指南明確舊用戶先升級、默認只創建默認語言文件、補譯複製原文件並保留 ID、配置 Giscus 的四個核心字段、靜態重建部署，以及升級器不改個人配置／教程。當前架構、視覺參考、維護／打包／驗收說明、npm README、AGENTS、UPGRADING、Unreleased changelog 與文檔發現規則同步；源碼到文檔映射見 ARCHITECTURE 的 Fragments 章節。

驗證：lint、完整 check（160 項測試、類型零錯誤／警告、構建及九語 About 校驗）、原併發完整 Chromium（188 項）通過。構建保留 162 篇文章的搜索與 Markdown 導出，碎片列表獨立；公式沿用全局開關和現有樣式。獨立 tarball starter 的 14 組構建、CLI、保護與審計通過（0 漏洞）。真實下載 0.28.0，經本地 fixture registry 用 npm exec/npx 升至未發佈的 0.30.0 模擬包，104 個原有文件逐字節保留；舊項目未添加 scripts 即可使用 new-fragment，主動開啟後顯示原有碎片。這個版本號僅為測試夾具，不是本次發佈。

測試修正包括：共享 node_modules 的臨時項目改用各自 Astro/Vite 緩存；瀏覽器夾具在啟動並行瀏覽器前構建；標籤計數隨新增教程更新；首頁斷言區分實際 CSS 內邊距與 sticky-footer 的剩餘空間，保留交互前後位置不變檢查。未為通過測試修改首頁樣式、第三方依賴源碼或限制併發。

文檔工作流以當前工作區運行 suggest:docs，廣泛命中的歷史 release／舊審計段落保持歷史，不寫入尚未發佈的功能；CLAUDE／Cursor 繼續指向中立入口，無須重複規則；分支政策、主題提交清單與已有 npm 發佈機制未變。check:docs 通過。原始日誌與教程校驗記錄位於本地 acceptance-results/fragments-*，升級證據見 acceptance-results/upgrade-1794341661653/report.json。所有結果均為本地驗收；尚未提交、發佈、push、同步遠程 starter 或部署線上 demo。

## 2026-11-10 0.28.0 正式交付收尾

本次可選共享評論已發佈為 0.28.0，來源 f8a85fe，starter a69a42b。前面的“本地待審／未發佈”段落保留為實現階段的歷史記錄；實際發佈、安裝／升級、Linux 與線上驗收事實統一見 [0.28.0 發佈賬本](releases/0.28.0.md)，不另複製一份狀態表。

收尾再次按代碼與交付事實核對：npm 只接受一次上傳，掃描期間只重試讀取／下載；源包 308 文件匹配，個人博客真實 0.27.2→0.28.0 升級保留 142 文件，未添加自動合併／刪除討論或改寫配置步驟。修正 ARCHITECTURE 殘留的 0.27.0“未完成發佈”表述，並把 UPGRADING 保留的舊遷移錨點移回 0.27.0 遷移章節，保持既有鏈接可用。README／demo／starter 教程的內容和默認行為無需再變；收尾只更新主倉庫維護／發佈文檔，無須再次發佈 npm。

## 2026-11-10 可選跨語言 Giscus 與獨立評論教程（本地未發佈）

以 `05d2bb2a40acca9b476bc0cf2115b3d746b82d4a` 為基線，沿 schema/defaults → project/config/theme 與診斷 adapter → 標準文章路由 → BlogPost → Giscus 官方 client script 核對。shareAcrossLocales 默認 false；普通模式映射、嚴格匹配和語言默認值不變。顯式開啟時要求 specific、空 term/number 和 strict 1，文章完整的無語言 slug 動態傳入；缺失 slug 或配置衝突明確失敗。無 GitHub 寫入、討論合併／刪除操作，未修改依賴源碼。

文檔工作流使用當前差異運行 suggest:docs。直接更新九語 README、npm README、ARCHITECTURE、UPGRADING 與 Unreleased changelog；將 User Guide 3 的評論章節獨立為九語 User Guide 4，並由 manifest 註冊到 starter 分發，原位置保留鏈接。九語 demo／starter 的全部 36 組教程文字及生成路由鏈接核對一致，14 份維護文檔本地鏈接通過。配置示例與實際校驗一致；遷移說明明確舊討論不自動遷入，關閉共享並恢復原映射可恢復舊關聯。新 starter 不開啟共享，也不要求升級器改用戶配置。

傳播候選中的視覺規範、AGENTS／CLAUDE／Cursor 工作流入口、發佈政策、展示清單及歷史 release 文檔職責事實未變，保持原文；沒有把新功能寫入已發佈 0.27.2。代碼與教程為本地待審變更，未發佈、未推送，也未更新線上 demo 或遠程 starter。

驗證：156 項測試（含四種模式、九語、兩篇目錄 slug 的最終 HTML）；lint、check:no-build、主站 build 與九語 About runtime 校驗通過，Astro 零錯誤／警告。新增第五篇 onboarding 內容使標籤瀏覽器斷言從 4 調整為 5。獨立打包安裝／類型／CLI 與源碼保護驗收通過（默認模式，未運行完整 --build 矩陣）；首次受限環境依賴解析失敗，聯網重跑成功。瀏覽器檢查中，兩項大循環共享 30 秒預算導致超時，現按語言／視口拆分，保留全部斷言、原併發及每用例超時；另一個過渡動畫用例改為在瀏覽器內原子採樣瞬時幀，再驗證最終清理，避免跨調用時動畫已結束。沒有改動主題視覺或依賴實現。九語導航同樣拆為每視口用例，並單列 320px 搜索／元數據驗證。最終全量 Chromium 186/186 通過（原 6 workers、無重試、每用例 30 秒），獨立減弱動效複查 3/3 通過；此前減弱動效狀態觀測曾偶發失敗，未修改其運行實現，保留失敗日誌，不聲稱已修復該偶發問題。驗收範圍與測試組織說明同步到 TEMPLATE_ACCEPTANCE。

## 2026-11-10 公開接口邊界與用戶指引複核（本地文檔修訂）

基線為發佈收尾 `cb0cb1da88129212ce0174eacccbc5c4a4338a20`，並顯式回看 `c5f8a2c..HEAD` 的已提交修復與文檔變更後運行 suggest:docs，避免乾淨工作區漏掉歷史變化。核對舊 `search.mjs` 的 index.writeFiles 調用、當前 getFiles／Node 寫出路徑和安裝版本 Pagefind 1.5.2 的公開類型聲明：writeFiles、getFiles 都是 index 的公開方法。更換公開接口不意味著此前用了私有接口；沒有修改第三方實現、patch node_modules、monkey patch 或維護 fork。Pagefind 生成索引和瀏覽器搜索引擎，主題只負責篩選／配置、文件完成銜接和搜索 UI。公開接口與既有 entry 語言元數據仍是實際依賴，相關假設集中在集成層及回歸測試中，不聲稱零耦合。

直接修正文檔：AGENTS 與 AI_WORKFLOW 沉澱優先公開接口、禁止依賴源碼修改／私有行為補丁、控制集成層大小的維護邊界；DOC_SYNC_WORKFLOW 要求核對前後接口性質；ARCHITECTURE、TEMPLATE_ACCEPTANCE、0.27.2 發佈賬本與 npm README 明確前後均為公開 API。原版本的代碼與驗收事實不變。CLAUDE 與 Cursor 入口已指向上述中立入口／工作流，消費端 AGENTS 已禁止修改 node_modules，保留薄適配層，不復制一套維護規則。

用戶指引複核範圍：九語言 README、demo 三篇配置／寫作／可選功能教程的 27 篇文章、manifest 實際選用的 27 份 starter 模板，以及 UPGRADING。沿 integration.mjs → project 配置／語言默認值及歸一化 → 內容 schema／new-post／new-page／sitemap → 頁面／瀏覽器腳本逐項核對：域名覆蓋由包處理；對象深合併、數組替換；默認語言不能關閉；new-post 不覆蓋且封面隨機；無草稿／預約過濾；更新時間來自文章字段；doctor 包含構建；搜索在 build／preview 生效、按語言隔離且支持單文／全局關閉；分頁 random 在瀏覽器加載時重選。檢查 demo／starter 文本一致性與本地鏈接，未發現本輪需要改變教程操作步驟的偏移。保持教程正文和 updatedDate 不變，不把內部文件寫出機制新增為用戶安裝步驟。

發現並修正 npm README 兩處範圍不清的舊指導：舊數學段落籠統稱更新包不會接入處理器，現明確只有 pre-0.27 舊骨架需要一次遷移，集成版自動接入；機器可讀上下文段落仍要求手動把參數傳入構建集成，現按 integration.mjs 的實際自動轉發行為，指導集成版用戶只編輯 site.config.ts，不重複註冊導出集成。九語言 README、教程和 UPGRADING 的對應步驟本身已符合這一行為，無需為同步而改寫。其他歷史發佈、視覺／展示清單和元數據規範未發生職責事實變化，跳過修改。

本輪只改文檔。未重跑或冒稱新跑 0.27.2 的運行時／瀏覽器驗收；本輪新執行檢查通過：90 份維護文檔元數據、19 份文檔本地鏈接、九語言 27 篇 demo／27 份 starter 教程文本與鏈接一致性檢查；原站 223 個源碼／資源文件哈希保持一致。Git 差異僅含 Markdown，未改運行時和依賴實現。證據為忽略目錄 pagefind-boundary-doc-inputs.log（顯式提交範圍）、pagefind-boundary-doc-suggestions.log 與 pagefind-boundary-doc-review.json。文檔複核階段按當時要求保留在本地；隨後用戶授權提交併推送此批文檔，明確不發佈 npm。提交和推送沿用既有檢查鉤子，不重新運行 npm 發佈流程，也不運行會切換／提交 starter 的分發同步。已發佈 npm 包內 README 不會隨倉庫文檔推送自動改變。

## 2026-11-10 0.27.2 正式發佈交付

用戶隨後授權正式發佈 0.27.2，取代此前“先不發佈／push”的約束。修復代碼和回歸測試保持不變；準備補丁版本、CHANGELOG、npm README 與發佈賬本，實際交付狀態統一記錄在 [0.27.2](releases/0.27.2.md)。此前本地調查記錄保留當時的狀態。九語言 README 與 demo/starter 教程的配置接口未改變，保留仍有效的固定版本選擇示例，避免把實現細節變成用戶配置步驟。正式流程必須重新執行默認 npm 發佈門禁；此前 10 輪單測、400 次併發、14 構建、139 瀏覽器與升級模擬作為明確標註的已有實現驗證，不能替代發佈後的遠程驗收。

正式門禁已按默認流程重新通過。npm 0.27.2 從 7989851ec754f1ab4a04cda2d4607fe456ec8929 上傳一次；倉庫處理導致自動核驗超時，恢復階段僅重試下載，匹配準備 tarball 的 SHA-512、gitHead 和全部 307 文件。starter 712d63907f1f71bb0714815b6ba2fa63af77e9ed 已同步、審計、構建並推送，最終零漂移。Windows npm/pnpm 新裝分別通過 52／50 項檢查，真實發布的 0.27.1→0.27.2 npx 升級保留 133 文件；Linux Actions 42665628855 兩項均成功。同步後的原站 223 文件與發佈包 307 文件逐字節一致；線上九語言正文搜索及 144 篇文章完整庫、261 sitemap URL／144 文章日期、終端 JSON noindex、全文導出與字體檢查通過。當前用戶配置和教程接口未變，因此未改寫九語言教程。完整 refs、證據和未直接核驗 Cloudflare 後臺設置的邊界見發佈賬本。

## 2026-11-10 Pagefind 寫出完成競態調查（發佈前驗證）

基線 `c5f8a2c651930dde9cc5310a2d5edbd2f3ba507f`，使用已安裝 Pagefind 1.5.2 和原生 `writeFiles` API，四個獨立進程／獨立目錄各執行 100 次，交替非空與空文章索引。400 次中 13 次在 await 返回後立即讀到 0 字節 entry JSON，隨後對同一文件重讀均恢復為完整的 171／115 字節 JSON。單進程 100 次未觸發不能證明沒有問題；並行僅放大概率，不是解決方式。原始報告保留在忽略目錄 `pagefind-parallel-probe.log` 與各進程 JSON 中。沒有通過重複運行掩蓋失敗。

代碼追蹤：主題 `packages/theme/src/search.mjs` 原本 await 原生寫出後立刻 readFile/JSON.parse。[官方 v1.5.2 輸出模塊](https://github.com/Pagefind/pagefind/blob/v1.5.2/pagefind/src/output/mod.rs) 中 common entry 與索引文件均經 Tokio File.write_all，返回前沒有顯式 flush；[同版本 lib.rs](https://github.com/Pagefind/pagefind/blob/v1.5.2/pagefind/src/lib.rs) 和 service/api.rs 將這一返回傳給 Node Promise。[Tokio File 契約](https://docs.rs/tokio/latest/tokio/fs/struct.File.html) 明確說明 drop 時未完成的 IO 可繼續，需 flush 等待完成。實測的“返回後空文件、隨後完整”與此缺失的完成屏障一致，排除共享輸出目錄互相覆蓋的解釋。之前直接斷言併發本身是根因並不嚴謹，降低併發只掩蓋競態。

本地修正使用[官方 getFiles 內存接口](https://pagefind.app/docs/node-api/#indexgetfiles)，從返回字節解析元數據並逐文件 await Node mkdir/writeFile，所有原生文件寫完後才寫主題語言清單和完成構建鉤子。不加 sleep／重試／空索引兜底，不改默認測試併發。Pagefind 生成的文件名、字節、索引篩選、路徑和瀏覽器行為不改；新增臨時內存成本僅在構建進程，隨索引包大小增長。真實原生錯誤、丟失或損壞元數據仍中止構建。回歸覆蓋完整二進制交付邊界、原生錯誤、缺失／空元數據，以及非空／空／禁用站點。

文檔路由：直接更新搜索構建架構說明、驗收說明、CHANGELOG 的 Unreleased 和本審查記錄。用戶配置與使用方式未變，九語言 README／教程無需新增設置或遷移說明；歷史 0.27.1 發佈賬本保持歷史，不將本地補丁描述成已發佈。調查階段按當時要求未發佈或 push，也未運行 starter 分發同步；後續授權交付見上方記錄。驗證已完成：修正後的同負載四進程 400 次零失敗；默認 12 核可用併發環境下完整 153 單測連續 10 輪全部通過，無跳過和併發限制；主庫完整檢查通過，344 個 Astro 文件零診斷、262 頁構建和九語言 About 檢查通過。獨立實際 tarball 安裝的 14 組構建及阻斷審計通過（0 已知漏洞），139 項完整 Chromium 功能回歸通過（5.1 分鐘）。凍結 schema-1 項目執行真實 npm exec 升級至未發佈 0.29 測試包的五場景模擬通過，85 個用戶文件保持字節一致；這不是遠程 npm 升級驗收或正式發佈。lint、文檔元數據及本地鏈接單獨核驗。證據為忽略目錄 pagefind-race-summary.json、pagefind-suite-1.log 至 -10.log、pagefind-fixed-check.log、pagefind-installed.log、pagefind-e2e.log、pagefind-upgrade.log 和 upgrade-1794243975534/report.json。

## 2026-11-10 配置教程雙發佈面核對

審查基線為 `d2b85217615bdf06da9f5ffe415894c2b248a852`。此前只同步 starter 教程、保留 demo 教程的處理不滿足維護者指導文章的職責；“保護用戶內容”適用於消費者項目升級，不能作為公開 demo 教程過時的理由。本輪同時更新主站 `src/content/blog/<locale>/starter-guide-*.md` 與 manifest 實際選用的 27 份模板，九種語言共 54 個文件保留原 URL/pubDate，真實 updatedDate 為 2026-11-10。welcome 入口指向現有教程，未發現需要改動。

代碼追蹤與修正：`packages/theme/src/integration.mjs` → `project/site-url.mjs` / `project/config/site.ts` 已在包內統一處理域名環境變量，無需本地 URL helper；`project/defaults.ts` / `schema.ts` / `runtime.ts` 定義深合併、數組替換、語言與開關；`cli.mjs` / `scaffold/upgrade.mjs` 定義 schema-1 npm 升級和依賴回滾邊界；`content-schema.ts` / `project/i18n/posts.ts` / `sitemap.mjs` 定義文章字段、發佈日期排序和真實更新日期；`scaffold/new-post.mjs` 實際隨機選封面，德語、俄語、葡語和繁體舊文稱固定／穩定選擇已修正；`utils/pagination-style.ts` 只是靜態回退，`components/pagination/CyberPagination.astro` 與 `scripts/cyber-pagination.js` 在瀏覽器每次加載時為 random 模式重選顏色，九語言舊說明已修正。數學處理器由 integration 自動接入，只對 pre-0.27 骨架要求一次遷移。所有教程清理“發佈後”措辭，補明失敗構建產物不得部署及 pnpm 手動更新路徑。

文檔路由：直接核對配置／寫作／功能三篇、九語言 README、UPGRADING 與架構說明；README 同步其發佈狀態和分頁錯誤，UPGRADING 現有遷移／回滾邊界與代碼相符，無需改寫。傳播至 DOC_SYNC_WORKFLOW、PACKAGING_WORKFLOW、ARCHITECTURE：明確教程雖然不強制維護文檔元數據，仍必須核對 demo 與 starter 兩個發佈面。歷史版本賬本保持歷史，不重寫發佈事實。無主題運行時、視覺、site config、音樂、圖片或其他用戶文章變更，不發佈空 npm 版本。本輪新執行檢查通過：89 份文檔元數據、lint、151 單測、344 個 Astro 文件零診斷、262 頁完整構建和九語言 About 校驗；獨立內容檢查確認 27 篇 demo 與模板相同、生成 HTML 和 sitemap 使用真實更新日期、系列鏈接與圖片存在、其餘博客文章無修改。隱私掃描 711 文本與 8 圖片無發現。證據保存在忽略目錄 tutorials-20261110-{doc-suggestions,lint,check}.log 與 tutorials-20261110-content.json。starter 和線上交付需繼續使用正式同步與實際 HTTP 回讀，不能由本地構建替代。

交付回讀：教程源碼提交 `337d3fb3dcf84b147e0cb1f278ce1965b0943a9e` 已推送，官方 starter 提交 `06a05c7fd2dfa4c267dc10695c1d8e31c473d014` 已推送，包版本保持 0.27.1。正式同步及審計通過，最終零漂移；遠程分支 27 篇教程和九語言 README 與維護源一致。demo 自動構建成功後，實際 HTTP 回讀確認全部 27 篇正文與本地構建一致，頁面 modified_time 和 sitemap 日期為 2026-11-10；九語言 144 篇文章、18 頁歸檔和舊文章入口仍完整。未直接登錄 Cloudflare 查看生產分支設置，不將構建狀態等同於設置核驗。同步前後的 223 個 src/public 文件哈希保持一致，只有一次 checkout 引起的純換行轉換被恢復。

pre-push 單測曾出現 Pagefind 空 JSON 讀取失敗；單獨測試及隨後完整 151 單測／構建門禁通過，未修改運行時或跳過斷言。公開模板首次下載遇到連接超時，保留失敗日誌並重試，不能把網絡失敗記為安裝成功。重試公開 npm 模板驗收最終通過，涵蓋全部十個用戶腳本、CLI 參數與無覆蓋行為、真實 npx 升級、自定義語言／配置、dev 與 preview 檢查；臨時站點停止並清理。報告為 `template-npm-1794242660125/report.json`。傳播候選中的視覺參考、主題展示／提交清單和歷史發佈賬本不因本輪教程事實修正而改寫，原因是產品功能、視覺和歷史發佈事實均未改變。

## 2026-11-09 最終發佈驗收

npm 0.27.1 已發佈並核驗全部 307 文件、gitHead 和 SHA-512，0.27.0 保留歷史事實且由補丁替代。最終 starter c2e1d046ec4155536a2acc72a108caabad754a20 通過官方同步與零漂移核驗，運行依賴嚴格只有 Astro 和主題包。最終 Linux Actions 42643359441 的 npm / pnpm 兩項均成功；主庫 151 單測、完整 139 瀏覽器場景、獨立安裝 14 構建矩陣及審計通過。Windows 最終公開新裝 npm/pnpm 通過，真實已發佈 0.27.0→0.27.1 升級保留 133 文件，舊骨架拒絕升級保留 174 文件，未來 Code Lab 跳版本模擬保留 85 文件。原站 204 文件恢復 checkout 引起的純換行差異後逐字節一致。

九語言線上全文章、歸檔、About、全文導出、OG、sitemap 真實日期及終端 JSON noindex 均核驗通過。未登錄 Cloudflare，不能聲稱直接查看了生產分支設置或部署 SHA；記錄的是真實 HTTP 內容與構建狀態。詳見 [0.27.1 最終交付賬本](releases/0.27.1.md)。本輪只更新維護／發佈證據文檔，九語言 README 與 27 篇 starter 教程無需重複改變已驗證行為。

## 2026-11-09 官方 starter 同步一致性修正

最終 sync-starter:check 發現兩類維護工具差異：舊 syncStarterRuntimeDeps 在薄 package 工廠之後重新添加主庫的五項運行依賴；git show 對缺失的 [lang] 路徑可能成功返回空內容，被誤判成仍存在的舊路由。公開 starter 實際沒有舊標準路由，已通過構建；根依賴則確有冗餘。移除舊依賴複製階段，改用字面 git cat-file blob 讀取並新增兩組回歸測試；公開模板驗收額外斷言運行依賴只有 Astro 與主題包。工具修正不改變已發佈 0.27.1 包，必須重新走官方 starter 同步並通過最終零漂移核驗。先前使用舊工具通過的模擬安裝不能替代最終真實分發驗證。

## 2026-11-09 Linux/pnpm 遠程門禁與 0.27.1 修正

0.27.0 真實公開 Windows 新用戶／npx 升級通過後，首輪 Linux Actions 在 pnpm 隔離依賴下發現分享圖構建錯誤：Yoga 的 CommonJS glue 被內聯到 ESM 後缺少 __dirname；獨立 Windows/pnpm 復現還出現 Sharp 無法從生成 chunk 解析。修正只將包自己的純 Node 渲染器保留在原始模塊上下文，未改繪圖、字體、壓縮、組件或瀏覽器視覺。獨立 pnpm 舊版本失敗、安裝修復 tarball 後 doctor/build 通過。該變更屬於 npm 包運行／構建行為，必須使用新補丁版本 0.27.1，不能覆蓋已上傳的 0.27.0。

同一 Actions 的 npm 瀏覽器輪次通過 137/139；近上限解碼測到 3518ms，原測試混入 Playwright 點擊與輪詢往返，現改在瀏覽器內測 click→done（包括解碼計算），仍限制 3500ms；Oracle 整項 30 秒耗盡，允許總時間 60 秒但保持前進／返回各自期限及所有交互斷言。CI 串行運行全套，不跳過測試或改變運行時效果。後續實際全套結果與發佈狀態分別記錄在 0.27.0／0.27.1 發佈賬本，不把首輪失敗隱去。

## 2026-11-09 正式交付前的教程分發修正

正式 npm 發佈門禁通過後，分發核對發現 27 份教程覆蓋文件尚未接入 starterSourcePath，之前的安裝矩陣因此使用了舊文章源，而不能作為新教程已分發的證據。本輪明確接入映射，保留 welcome 與主站原文章不變；修復一份繁體中文教程被維護 manifest 文本汙染的問題，清理所有教程的未發佈措辭及舊分頁數值，記錄真實教程更新時間。新增單元測試檢查 27 份源映射、文章 frontmatter、真實升級命令及無維護腳本文本汙染。此前關於教程覆蓋已生效的描述以本輪修正和後續新矩陣／遠程驗收為準。

這是維護端分發／教程修正，不改變已上傳 0.27.0 的包文件；源 tag 仍必須對應實際 npm 上傳的 76b4f1e2fdb3564599e07940be4c95380e216cc6。不得為 npm 傳播延遲重複上傳。完整發布與後續門禁的實際結果見 [0.27.0](releases/0.27.0.md)。

## 2026-11-09 二次架構審查與歷史 Release 對照

通過 GitHub API 讀取最近 20 次實際 Release（v0.26.0 至 v0.11.3），並逐個核對本地 tag 的文件差異；原始響應／路徑清單保存在忽略的 `architecture-review-releases.json`、`architecture-review-release-paths.json`。下面判斷的是**相同改動放進 schema-1 新架構之後**的交付方式，不聲稱舊版 skeleton 已能自動升級，也沒有把 20 個歷史包逐個安裝到新結構中。歷史發佈事實與源碼不改。

| 歷史版本                                                                            | 實際改動類型                                 | 新架構交付邊界                                                   |
| ----------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------- |
| [0.26.0](https://github.com/anglefeint/astro-theme-anglefeint/releases/tag/v0.26.0) | About 窗口和頁面組合                         | routes、組件、控制器一起隨包升級                                 |
| 0.25.0                                                                              | 文章作者、標題錨點                           | layout、腳本、SEO 隨包升級                                       |
| 0.24.1                                                                              | 默認每頁十篇                                 | 包內默認值隨包升級；用戶明確頁數不變                             |
| 0.24.0                                                                              | Cards/List、歸檔總數和首頁計數               | routes 與組件調用同步升級；demo 文章不自動複製                   |
| 0.23.0                                                                              | About 目錄、Contact 菜單、OG 編碼            | routes、菜單、構建邏輯隨包升級                                   |
| 0.22.0                                                                              | AI-readable 可選站點上下文                   | integration 自動接線；作者按需填寫內容                           |
| 0.21.0                                                                              | Markdown 導出、文章佈局、封面和安全 override | 包內功能自動接線；根 package override 需單獨審閱，個人封面不覆蓋 |
| 0.20.1                                                                              | 默認閱讀卡、插圖和 Vite 更新                 | 默認卡／包資源可更新；自定義卡列表保持；宿主依賴需兼容審閱       |
| 0.20.0                                                                              | Frontier 菜單和閱讀卡                        | 菜單、頁面組件、包資源一起升級                                   |
| 0.19.0                                                                              | Decoder／特效生命週期                        | 包內控制器、樣式、翻譯升級                                       |
| 0.18.2                                                                              | 首頁間距、文檔預覽圖                         | 包內 CSS 升級；用戶 README／預覽圖不重寫                         |
| 0.18.1                                                                              | 播放器緊湊模式、首頁信號                     | 包內組件、樣式、腳本升級；個人音樂不覆蓋                         |
| 0.18.0                                                                              | Decoder 新頁面、終端 JSON                    | integration 註冊頁面，routes／腳本／類型一同升級                 |
| 0.17.0                                                                              | 終端文案和 Oracle                            | 包內消息適配與腳本升級；用戶文案覆蓋保留                         |
| 0.16.0                                                                              | 本地化首頁標題                               | 包內類型／解析／組件升級；已有全局標題仍有效                     |
| 0.15.0                                                                              | 首頁開關、footer 鏈接、示例音樂              | 可選默認值／解析隨包升級；音樂文件與用戶配置不覆蓋               |
| 0.14.0                                                                              | Matrix 首頁、Oracle、新開關                  | routes／組件／默認值一起升級；默認關閉的功能仍需主動開啟         |
| 0.13.0                                                                              | Markdown／MDX 數學集成                       | integration 自動接線；Astro/Node 不兼容時停止                    |
| 0.12.0                                                                              | social rel 可選字段                          | 加法型配置與渲染隨包升級，無需重寫列表                           |
| [0.11.3](https://github.com/anglefeint/astro-theme-anglefeint/releases/tag/v0.11.3) | About 換行樣式                               | 包內 CSS 升級，原配置文本保留                                    |

代表性可執行重放在 `scripts/check-package-upgrade.mjs`：從固定 schema-1 接入文件創建獨立個人博客、安裝真實本地 tarball，再以本地測試 registry 執行真實 npm exec/npx 從 0.27 跳至未發佈的 0.29。未來包新增 Code Lab 路由、Frontier 菜單、組件、打包後的客戶端模塊和兼容默認開關，並改變默認分頁。檢查用戶明確分頁／音樂覆蓋、八個啟用語言的新頁面和關閉語言缺頁；瀏覽器實際點擊菜單、格式化 JSON、處理無效輸入並切到日語。隨後測試關閉新功能以及同名用戶頁面衝突，後者必須明確失敗並保留文件。Code Lab 僅是測試包，不加入正式產品。

第二次審查還修復標準路由衝突檢查僅識別同名 .astro 的缺口，覆蓋 Markdown/MDX、index 別名、具體啟用語言目錄、改名的動態語言參數和 JSON 端點；新增一組保護測試。另補充兩處邊界：失敗後依賴恢復不代表 dist 已恢復，CLI 明確禁止部署未完成產物、要求重新 doctor；維護政策改為保留固定 schema-1 跨版本驗收，取消與新架構衝突的“歷史升級不是要求”泛化表述。九語 README 安裝位置提示公開 starter 當前仍為 0.26，新命令尚未交付；UPGRADING 增加具體 import 替換、樣例與個人文件重名、完整配置數組、依賴備份不含內容、禁止併發操作和失敗輸出恢復說明。沒有 push／發佈／遠程 starter 改動。

本輪最終複驗：147 項單元、262 頁構建／九語 About、343 文件 Astro 零診斷、lint、獨立安裝 14 構建矩陣與 audit（零已知漏洞）、139/139 功能瀏覽器檢查（兩 worker，3.0 分鐘）通過。Code Lab 真命令重放保護 85 份夾具文件，五類場景與一次預期衝突拒絕通過；204 份原倉庫內容／配置／資源哈希仍一致。文檔候選／處置保存在 architecture-review-doc-*.json，88 份元數據及 26 份變更 Markdown 的本地鏈接通過。首輪缺必需佈局屬性的失敗與真實依賴恢復證據單獨保存，不掩蓋為首輪全通過。平臺覆蓋仍限本次 Windows／Node 24／npm／Chromium，遠程新 starter 驗收須待發佈後執行。

## 2026-11-09 集成架構與一條命令升級（0.27.0，本地準備）

用戶在早期 SEO 方案之後明確授權阻斷式架構升級，並要求保留內容／配置／音樂圖片、維持功能視覺、完整測試且不 push。本節替代下方同日 starter-only SEO 交付方案；早期記錄保留為過程事實，不再代表最終實現或 npm 發佈判斷。

以 main `90202476c1ad7c23887dd75d5b46832acd143f38` 之上的最終工作區為輸入，核對包內 integration → 標準 routes → project 配置／i18n → 原組件樣式腳本 → 構建產物；另核對 package tsconfig／類型別名、manifest 中薄 starter／教程源覆蓋、升級 bin → npm 元數據／兼容門禁 → 依賴備份／安裝／doctor／恢復。根目錄現有 site-config 字節不改，舊 helper 轉發到包；根適配器／模板只留作維護診斷夾具，不分發到用戶項目。包內字體使用原文件字節，視覺參數與頁面組成不重設計；既有 LangSwitcher 字號／行高工作區改動保留。204 個原配置、文章、圖片、音頻等文件哈希一致。

同步九語 README、包說明、UPGRADING、架構、視覺源碼歸屬、工程地圖、貢獻指南、分支／發佈／維護／AI 工作流、驗收、CHANGELOG、版本索引和 0.27.0 記錄。新 starter 的 27 份教程源覆蓋更新升級說明，而不改 demo 中已發佈的文章源。元數據校驗的 README 升級命令政策同步為真實新 bin 入口。舊項目需一次新目錄遷移，新 schema-1 npm 項目以後運行 npx 升級；Node/Astro／未知 schema／非 npm 鎖文件／缺 lockfile 明確停止，無自動跨 schema 遷移。公共 tsconfig 隨包升級，不要求作者維護 node_modules 內部路徑。

最終主庫檢查通過：146 項單元測試、lint、零 Astro errors/warnings/hints、262 頁構建及九語 About 校驗。獨立安裝完整 14 構建矩陣與 audit 通過；公共 tsconfig 遷移後再跑獨立安裝／類型／scaffold／audit 通過。真實 npm exec/npx 夾具從 0.27 跳至未發佈的測試包 0.29，增加真實 Frontier 菜單、按鈕和頁面，用戶文件逐字節不變；失敗恢復和只讀預檢另有單元測試。首輪高併發瀏覽器 136/139 通過、三例超時；降低至兩 worker 的兩次完整複驗均 139/139 通過，不改運行效果或斷言。音樂十組功能檢查通過；Workers 本地 HTTP 驗證 JSON noindex／原內容、其餘 HTML/RSS 不受影響、字體字節和全部 sitemap 路徑／文章日期一致。不宣稱外觀截圖審查、遠程交付或未測試平臺覆蓋。

執行 suggest:docs 的最終候選／逐文件處置保存在忽略的 architecture-final-doc-*.json；本地鏈接及元數據單獨核驗。CLI／代理入口和文檔算法仍指向現有中立指南；通用產品身份和歷史版本事實不重寫。其餘驗證證據及平臺邊界見 [0.27.0](releases/0.27.0.md)。沒有提交、push、發佈 npm／GitHub Release、同步 starter 或部署。下一次真正交付必須按包行為變更流程發 npm、同步 starter 並做遠程驗收，不能沿用早期“不需要 npm”的結論。

## 2026-11-09 Starter SEO 與升級通知（早期方案，已被集成升級替代）

以 `90202476c1ad7c23887dd75d5b46832acd143f38` 之上的工作區為輸入，按代碼優先核對 `astro.config.mjs` → starter-owned `scripts/article-sitemap.mjs` → 渲染文章日期 → XML，以及終端 JSON 路由 → `public/_headers` → Cloudflare 本地靜態響應。`scripts/starter-manifest.mjs` 納入新增輔助腳本和 header 文件；About 校驗腳本檢查配置中的虛擬路徑是否進入 URL 屬性。已有 `LangSwitcher.astro` 字號／行高改動和 `output/` 不屬於本次 SEO 交付範圍，保持原狀；若未來將該包內樣式改動一併交付，需要另行判斷 npm 發佈。

`suggest:docs` 的直接命中與傳播候選用於責任核對，而非全部重寫。更新九語 README、包 README 中過時的封面說明、UPGRADING、架構、CHANGELOG、版本索引和本記錄；通知流程同步維護工作流、AI 工作流和 package runbook。升級指南逐文件說明手動合併、現有依賴、驗證命令、託管頭限制及尚未發佈的狀態。包 README 的封面修正只是文檔更新，舊 npm tarball 不會被原地重寫。

發佈通知與代碼分發分別記錄：本次準備 Unreleased 公告；完成 main/starter 交付和遠程驗收後才創建獨立 starter GitHub Release，不偽造 npm 新版本、不聲稱 `npm update` 或 `sync-adapters` 能安裝這些文件。九語 README 給出 Releases 入口和訂閱邊界。AGENTS／工具入口、元數據規範、視覺系統、產品介紹、歷史版本記錄不改：配置與視覺行為未變，既有發佈事實保持歷史。沒有為降低 Search Console 數字而移除標籤頁、禁用終端或增加虛構重定向。

複用本聊天前一步已執行的實現驗證：140 項測試、lint、完整 `npm run check`（Astro 零錯誤／警告、262 頁構建、九語 About 校驗）通過；261 項 sitemap 中 144 篇文章日期與渲染元數據一致；Wrangler Pages 本地驗證九語 JSON 的 200／原內容／noindex，以及 About、歸檔、RSS 無該 noindex 頭。這些不是遠程交付證明。本輪文檔核對另行運行元數據和本地鏈接檢查；候選與逐文件處置保存於忽略的 `acceptance-results/starter-seo-doc-*.json`。目前未提交、未 push、未同步 starter、未發佈 npm／GitHub Release、未部署；源碼和分發驗證完成後再更新交付狀態。

## 2026-11-07 About 窗口與目錄

以 `2d7cc4e` 之後的工作區為輸入，按代碼優先核對 project-owned About 路由 → 包內控制組件、window controller、背景終端橋接、九語言標籤和樣式 → 本地功能檢查與安裝／打包檢查。最終行為以代碼為準：大框全屏而非網頁全屏；標題欄不吸頂；紅色關閉後用右側工具欄 About 入口，黃色最小化才用右下角 dock，並保留頁面高度和位置；刷新不會自動全屏。早期佈局與動效嘗試沒有作為最終功能寫入文檔。

更新架構、視覺參考、九語言 README、包說明、升級指南、驗收指南、CHANGELOG、版本索引和 0.26.0 版本記錄；本節記錄處置。項目 About 路由本來已由 manifest 管理，新組件／腳本／樣式屬於 npm 的現有目錄覆蓋，打包檢查新增必須入包斷言，manifest 註釋明確此分工。既有 About 開關、配置 schema、adapter、SEO／文章內容鏈路和發佈政策未改變，其餘候選和歷史記錄不重寫。公開 README 僅增加一句功能與路由遷移提示，不把本地存儲偏好寫成自動全屏權限。

本地 21 項瀏覽器場景、138 項單元測試及 lint／完整檢查已通過。正式發佈的 14 組隔離構建、npm 下載／264 文件源碼核驗、starter 同步和公開模板驗收均通過；線上九語 144 篇文章及十一項 About 交互也通過。首輪發布檢查發現 starter 不帶升級指南，九語 README 鏈接已改為主倉庫地址；npm 上傳後的暫時下載 404 按恢復流程核驗，沒有重複上傳。實際交付與限制詳見 [0.26.0](releases/0.26.0.md)。候選和處置記錄保留在忽略的 `acceptance-results/release-0260-doc-*.json`。不因文檔描述修改運行代碼，也不把舊截圖當作最新窗口交互的證據。

## 2026-11-05 作者署名與小節鏈接

以 `4ceef3fd41099a3d0f4339a1ee465779cad1d5d6` 之上的工作區為輸入，按代碼優先核對現有作者字段／About 開關 → BlogPost／BaseHead／JSON-LD → 小節鏈接模塊、樣式與生命週期 → 本地功能測試和安裝矩陣。文檔修正不驅動運行代碼；原有源字段、路由、adapter、manifest 與默認配置均不新增。

更新架構、視覺參考、驗收指南、包說明、升級指南、CHANGELOG、release 索引、新版本記錄與本節，共九份文檔；其餘候選保留：九語 README 的簡潔介紹與用戶設置沒有變化，代理／文檔／發佈政策不變，歷史記錄不重寫。僅修復 CHANGELOG 中失效的舊升級錨點。元數據候選覆蓋 86 份文檔，傳播項與元數據錯誤均為零；候選和逐文件處置存於忽略的 `acceptance-results/release-0250-doc-map.json`、`release-0250-doc-dispositions.json`。

實現以實際行為為準：作者名匹配站長且 About 啟用時才生成可見鏈接和結構化作者 URL；不推斷社交身份。小節複用既有 ID，複製 canonical URL，成功提示在圖標右側，失敗保留手動複製，排除域名浮層。新增模塊在既有包目錄覆蓋範圍內，pack 檢查要求它實際入包。安裝矩陣新增 guest 作者和 About 關閉的斷言。沒有把這些功能宣傳為 GEO 排名或 AI 引用保證。

本地 14 項文章相關瀏覽器檢查通過；源碼完整檢查、構建和 lint 已執行通過，文檔元數據及本地鏈接核驗通過，隱私檢查未發現憑據／私人郵箱等模式。沒有自動執行外觀截圖審查。正式發佈、安裝與遠程交付的實際證據和邊界記錄在 [0.25.0](releases/0.25.0.md)，不將發佈前本地測試當作交付證明。

> Commit references in this record follow the cleaned Git history. Published npm metadata retains original commit IDs; historical text normalization may differ from archived npm tarballs.

## 2026-11-04 Home and archive documentation sync

後續交付：本節記錄發佈前的代碼優先審查過程；0.24.0 已通過 npm 下載／源碼核驗、starter 交付和公開模板驗收。實際提交、門禁、失敗恢復和驗證邊界見 [0.24.0 發佈記錄](releases/0.24.0.md)，不以本節早期“未發佈”狀態描述當前交付。

本輪按 [文檔同步工作流](DOC_SYNC_WORKFLOW.md) 審閱 `main` 基線 `91fef2c41ceaa04f55a1befeaef39a800b6b161d` 之上的完整未提交工作區，涵蓋首頁、博客／標籤歸檔、About 目錄、Decoder 閱讀資源、18 篇九語 Demo 文章與新增功能測試。代碼定義當前事實，未執行提交、npm 發佈、starter 同步或線上部署。

### 工作流與責任處置

執行 `npm run suggest:docs` 獲取初始直接命中與依賴傳播集合；文檔修訂後再運行 `node scripts/suggest-doc-updates.mjs --json`，最終責任清單覆蓋 83 份維護文檔。廣泛匹配來自架構、路由、視覺與公開文檔的傳播，不代表每份都需要修改。候選、輸入路徑、元數據與逐文件處置存於忽略的 `acceptance-results/final-doc-sync-routing.json` 和 `final-doc-sync-dispositions.json`；長期結論保存在本節。

| 文檔責任                                                                                          | 處置                                                                                                                              |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [視覺系統](VISUAL_SYSTEMS.md)                                                                     | 將迭代中累積的長段落歸入 Home、Blog List、About 目錄和 Decoder 閱讀資源；記錄最終顏色、尺寸、計時、存儲、鍵盤／減少動態效果邊界。 |
| [架構](ARCHITECTURE.md)、[項目總覽](../anglefeint.md)                                             | 補齊項目路由 → 包組件／腳本／CSS → 輸出 → 功能測試映射，明確總數／偏移 props 與共享循環生命週期。                                 |
| 九語 README、[主題包說明](../packages/theme/README.md)、[主題目錄文案](../ASTRO_THEME_LISTING.md) | README 僅增加用戶可理解的 Cards/List 操作說明；包說明保留組件接入邊界，目錄文案補充歸檔能力，不搬入維護流程。                     |
| [升級指南](../UPGRADING.md)                                                                       | 新增 pending source 段落，列出四個需要配套合併的項目路由；不虛構版本號或聲稱當前 npm 已包含改動。                                 |
| [驗收指南](TEMPLATE_ACCEPTANCE.md)                                                                | 列出新增永久功能測試及其邊界，區分本地源碼驗收、視覺反饋與發佈交付驗收。                                                          |
| AGENTS、CLAUDE、Cursor、AI／文檔工作流與元數據規範                                                | 規則、命令和元數據契約未變，保留。                                                                                                |
| 打包、發佈、維護 runbook 與貢獻指南                                                               | 既有 package files 和 starter manifest 已覆蓋相關組件／腳本／路由；流程未變，保留。新 Demo slug 不進入 starter 內容白名單。       |
| 提交檢查單、歷史 release notes 與 release 索引                                                    | 檢查責任和既有歷史未變；沒有本輪正式發佈，不重寫歷史、不新增虛構發佈記錄，也未自動刷新截圖。                                      |

### 核對後的實現事實

- 博客與標籤文章頁共用視圖切換，瀏覽器存儲鍵為 `anglefeint:blog-view`；本地存儲只記視圖，不改變每頁九篇的靜態分頁。`startIndex` 和 `totalPosts` 由項目路由提供，標籤路由使用 Astro 的 `page.start`／`page.total`；省略時組件只知道當前 slice。無 JavaScript 顯示卡片，存儲不可用仍能切換。
- 卡片寬屏首篇全行、其餘三列，平板兩列、手機一列；List 使用固定青色／洋紅檔案邊角、連續編號、範圍／總數、數字日期和最多兩個獨立標籤鏈接。卡片鏈接使用 sibling tag anchors 與 stretched title link，避免嵌套鏈接；禁用 tags 時不生成標籤鏈接。
- 卡片保留原 0.45 秒光暈閃爍與斜切邊角，透明矩形描邊和 polygon 裁剪避免雙框；標題故障抖動保持關閉。分頁使用九色斜切樣式。About 目錄光點三秒一圈、停三秒，hover/focus 暫停；Decoder 閱讀卡片八秒錯峰邊角脈衝，hover/focus 固定點亮。減少動態效果保留靜態反饋。
- 首頁路由傳入真實的最新文章數／本語言總數；LATEST 光標、文章行 650ms 單次信號與 ALL 圓角漸隱底光歸前景 CSS。ALL 的兔子、提示符和文字都在同一點擊範圍，手機使用更小兔子槽位。
- 代碼雨保留密度、速度與僅頭字符模糊發光，鼠標 110px 內的局部喚醒複用原循環；裂紋脈衝每 4.5 秒觸發，單次 1.5 秒，在交點喚醒已採樣雨列，修復／液態狀態使其淡出。右下角門入口的 120px 靠近提示不激活／加載場景，觸摸忽略；共享隱藏頁面、BFCache、減少動態效果與資源釋放機制不變。
- 兩篇 Demo 動機文章各九語，使用既有封面和日期 2026-11-04。AI 閱讀篇講 GEO 與人類／Agent 共存；Decoder 篇先致敬密碼朋克對全人類的貢獻，再講本地工具與可自定義的底部資源鏈接。實際字段為 `i18n.locales.<code>.messages.decoderPage.readings.links`，數組完整替換、空數組隱藏。Demo 文章不是維護文檔，也不需要 `doc_id` 元數據。

### 修正、驗證與邊界

修正了視覺參考中散落的舊迭代描述、List 範圍／計數語句、About 的舊六秒轉圈／兩秒停頓時序、舊九秒裂紋週期和 ALL 下劃線／背景說明，並將已交付的 Decoder 閱讀區標題中陳舊的 “unreleased” 去掉；本輪新增樣式與交互本身仍未發佈。

本次更新 17 份維護文檔，保留其餘 66 份候選。新執行的元數據檢查覆蓋 83 份文檔且零錯誤，文檔格式檢查通過，431 個本地文件／錨點引用全部通過；文檔元數據／配置測試 3 項、README／收尾驗證器測試 5 項通過。驗證器單測使用夾具，不當作發佈驗收。本次僅修改文檔，不為文檔整理重跑構建。此前同一源碼工作區的 `home-interaction-check.log` 記錄單元測試、scaffold／adapter／類型檢查通過且零診斷；`home-interaction-build.log` 記錄 262 頁構建和 144 篇文章導出／搜索索引。`home-interaction-e2e.log` 有 6 項通過（含九語計數、指針、入口、生命週期與修復），`blog-views-e2e.log` 有 5 項通過，`diagonal-panels-e2e.log` 有 2 項 About 導航通過；這些是複用的本地證據，沒有把場景數量相加當作無重複總覆蓋。

本次逐項核對發現：封面反射 CSS 將鍵盤分支指向不可聚焦的 `.blog-entry:focus-visible`；文檔整理時只記錄，未改運行代碼。隨後用戶明確要求修復，選擇器改為 `.blog-entry:focus-within`，並在 `tests/e2e/blog-views.spec.mjs` 增加 Tab 聚焦與移走焦點時反射透明度變化的功能回歸檢查；視覺參考同步恢復 hover／鍵盤反射說明。自動化測試不證明視覺動效已逐幀驗收，視覺取捨以本次聊天用戶實際反饋為準；未執行安裝包矩陣、公開模板驗收、安全審計、線上核驗或發佈門禁。README 預覽圖未重新生成。

### 封面鍵盤反射修復後的文檔複核

用戶要求修復後的本輪複核仍以代碼為準，僅修改文檔。實際鏈路為 `BlogCards.astro` 的可聚焦 `.archive-post-link` → `.blog-entry:focus-within` → `theme-cyber.css` 的封面 `::after`：反射透明度由 0.65 提升到 1，焦點離開且無 hover 時恢復。掃描線的 `::before` 仍僅由 hover 觸發；本次未將鍵盤反射描述擴展為鍵盤掃描效果。

沿用上述完整工作區作為輸入，重新生成的責任集合為 52 個輸入文件、83 份直接命中文檔、0 份傳播文檔、0 個元數據錯誤。此前 17 份文檔修訂保留；本輪補充本記錄、架構源碼映射與驗收指南，其他候選沿用上表責任處置，不改用戶操作說明、配置或歷史發佈記錄。候選存於 `acceptance-results/cover-focus-doc-routing.json`。

複用上一輪修復後實際執行的證據：`cover-focus-e2e.log` 中歸檔測試 6 項通過，包含無鼠標 hover 的 Tab 聚焦和移焦恢復；`cover-focus-check.log` 中單元測試、scaffold 與 Astro 檢查通過（308 個文件零錯誤／警告／提示），`cover-focus-lint.log` 對應 lint 成功，`cover-focus-build.log` 中構建 262 頁並導出／索引 144 篇文章。本輪只新執行文檔元數據、格式和本地鏈接核驗，不重複運行構建，也不把複用證據記作本輪新測試。

## 2026-10-22 十六項閱讀資源與八列布局文檔核對

交付收尾：0.20.1 已通過 npm 實際下載／源碼哈希核驗、starter 同步與公開用戶模板驗收，所有正式門禁保留。主工程及隔離／公開 starter 審計為零；成功的十四組構建完成一次，npm 上傳一次。前置 Vite 漏洞和 npm 安裝進程異常均在上傳前阻斷並恢復，未以跳過檢查掩蓋問題。源碼／starter 提交、已執行檢查與平臺驗證邊界見 [0.20.1 發佈記錄](releases/0.20.1.md)。

基線 `a4d5fef`，核對完整未提交工作區：包內閱讀組件、四張新配圖、默認配置註釋與九語用戶說明。代碼仍定義行為：八篇文章／郵件與八個項目資料入口；默認鏈接含三項 UTM，自定義列表完整替換，空數組隱藏。中本聰鏈接是 2008-11-06 回覆，不是白皮書首發；Szabo 原文為 1996 年。新增封面本地懶加載，1440px 起八列，1101–1439px 四列，721–1100px 兩列，更窄一列。消息／路由／schema／adapter／manifest 所有權不變。

本輪候選直接命中 77 份、依賴傳播 2 份，共審查 79 份：更新 17 份、保留 62 份，另新增本次版本發佈記錄。元數據零錯誤，文檔本地鏈接通過，23 張閱讀區 WebP 無 EXIF/XMP/IPTC，新增文本隱私掃描通過。候選／責任處置存於忽略的 `acceptance-results/release-0201-doc-audit.json`。加上新發布記錄後，元數據驗證覆蓋 80 份文檔。

發佈審計隨後發現 Vite 8.3.2 新公告，第一輪在審計階段即阻斷、未跑安裝矩陣或上傳。main 更新到同一 8.3 系列的 8.3.5 補丁版並更新 lockfile，安裝審計歸零；追加同步升級指南、發佈 runbook 與本版本記錄。此依賴修復不改變主題配置接口，門禁保持完整，記錄區分審計失敗與真正上傳次數。

按候選元數據責任核對九語 README、包說明、項目概覽、架構、視覺、升級與驗收；補齊新封面別名、列數、默認項數及版本邊界。保留舊版發佈記錄，不把歷史十二項／六列事實改成現狀。發佈與代理流程沒有改變，不重寫其規則。正式發佈和遠端驗收結果記入 [0.20.1](releases/0.20.1.md)，不將本地證據當作已發佈結果。

## 2026-10-20 0.20.0 交付收尾

npm 與公開 starter 已交付 0.20.0，完整門禁、十四組獨立構建、113 項 Chromium 回歸與遠端用戶模板驗收通過。默認／空數組／自定義列表語義和 UTM 已核對；配置說明集中於包 README，九語用戶入口保持簡潔。npm 註冊表延遲及 Windows 開發服務佔用文件的恢復均有實際記錄，沒有重複上傳或跳過檢查。npm 源碼、starter 提交、哈希、隱私檢查與平臺證據邊界見 [發佈記錄](releases/0.20.0.md)。以下未發佈段落保留為發佈前文檔核對的歷史記錄。

## 2026-10-20 Frontier 與 Decoder 閱讀區文檔工作流（未發佈）

UTM 後續複核：十二個默認 URL 顯式包含 `utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`，自定義 href 不自動追加參數。省略配置保留十二項，顯式 `links: []` 隱藏卡片；現有消息回退規則不變。同步包 README、架構、視覺說明、配置註釋和 Unreleased 記錄，其餘候選沿用下述責任核對，九語 README 已鏈接到集中配置說明，無須重複展開 UTM。最新 main 檢查、126 測試、199 頁構建、九語 About runtime、lint 及生成 HTML 的十二個 UTM 鏈接斷言均通過；本次文檔收尾復跑元數據、本地鏈接與隱私檢查，未運行正式發佈或完整發布預演。

基線為 `main` 的 `9006def`，輸入為本輪完整未提交工作區，包含 Header、Decoder 路由、閱讀組件與消息類型、樣式、配圖、配置示例及標題測試。`suggest:docs --json` 首次記錄 12 個文件／目錄輸入，直接命中 78 份維護文檔，額外依賴傳播 0 份，元數據錯誤 0；原始候選存於忽略的 `acceptance-results/decoder-final-doc-workflow.json`。命中只代表候選，未把已發佈 0.19.0 或舊版發佈記錄改成當前行為。

| 源碼鏈路                                                                                                | 實際行為與對應文檔                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CommonHeader.astro` → 現有 theme/i18n 適配器                                                           | About 保持直接鏈接，Frontier 是獨立原生 details 菜單，僅鏈接當前語言 Decoder；Decoder 開關獨立於 About。14px 三角、48px 目標、4px 下移及標題對齊，以實際 CSS 為準；ARCHITECTURE 記錄結構與交互。                |
| `src/site.config.ts` → `DeepPartial<Messages>` → `getMessages` → Decoder 路由 → `DecoderReadings.astro` | 未新增 schema/適配器字段；`decoderPage.readings.tribute/links` 沿既有消息鏈合併。省略保留本地化默認值，數組整組替換，空值獨立隱藏；無總數上限。九語 README 與包 README 給出用戶入口和配置示例。                 |
| 閱讀組件 → 本地封面 → 靜態 HTML                                                                         | 四篇原文、八個資料／項目首頁，外鏈新窗口，不轉載正文。內置圖不請求第三方；自定義遠程圖會正常發起瀏覽器請求。舊圖按要求保留但不被組件導入。VISUAL_SYSTEMS 記錄十二個封面別名、響應式列數及最終 18px／16px 字號。 |
| route → ThemeFrame/BaseHead → 標題斷言                                                                  | 瀏覽器標題以 Decoder Lab 開頭，保留 Base64、JWT 和本地化調用標籤；canonical/hreflang/schema 沿原鏈路。`tests/e2e/decoder-page.spec.mjs` 的九語靜態 SEO 檢查已實際通過。                                         |
| starter manifest → route/template；package files/exports → component/types/assets                       | 原有目錄導出與 manifest 已覆蓋新組件、媒體及既有路由／配置模板，無需追加單獨圖片到 starter。UPGRADING 和 CHANGELOG 明確屬於未發佈功能，需要匹配的 Decoder route，不能宣稱 npm 更新會重寫用戶頁面。              |

本輪更新九語 README、包 README、UPGRADING、CHANGELOG、ARCHITECTURE、VISUAL_SYSTEMS、anglefeint、TEMPLATE_ACCEPTANCE 與本核對記錄，共 17 份文檔。README 開頭的安裝／寫作／部署順序未改，新增說明位於後部可選功能區。公用配置說明採用 GitHub 絕對鏈接，避免消費者 starter 中不存在 `packages/theme/` 路徑。其餘 61 份候選按元數據責任檢查後保留：發佈政策、代理入口和元數據規範沒有變化；提交／上架材料的既有陳述仍成立；歷史 releases 保持歷史；未偽造安裝、遠端模板、npm 或生產部署驗收。

此前本會話已通過完整 main 檢查（126 單元測試、Astro 無診斷、199 靜態頁面與九語 About runtime）、lint，以及本地十二卡片九語言、六項目官網鏈接、圖片解碼、寬屏兩行／手機無橫溢出、菜單打開／Escape／外部點擊和獨立 About 鏈接檢查。配置驗收實際臨時寫入並恢復用戶配置，覆蓋 1／30 條完整顯示、全量替換、自定義封面、文本卡片、空文案／空列表和無效鏈接過濾；這些額外瀏覽器腳本保存在忽略的本地證據目錄，未聲稱納入常駐自動測試。此次文檔收尾複核最終 18px／16px 字號與對應高亮，新增文檔不重複跑發佈演練或安裝構建矩陣。

本輪僅做文檔同步與必要的只讀／本地驗證，沒有提交、push、發佈 npm、同步 starter、修改 Git 身份或向外發送審計原始數據。發佈工作流與生產交付仍待後續明確執行。

## 2026-10-18 0.18.1 發佈交付核對

播放器初始化與首頁獨立隱藏信號屬於包內運行行為，因此按安全發佈工作流交付 0.18.1。npm 源碼為 `63d28c6`，starter 為 `fa8e119`，依賴聲明與 lockfile 均為 0.18.1 基線；九語 README 的待發布提示已在發佈準備時改為版本說明，保持後部功能參考位置。此前未發佈核對段落是當時狀態，未反向改寫歷史。

本輪通過 main 完整門禁、lint、14 組獨立安裝構建及 main/獨立/生成/公開模板的零已知漏洞審計。完整 Chromium 首輪 105/109 通過，四項超時相關案例單進程複核全部通過，未為斷言改動運行時。播放器獨立夾具通過；npm 預演和正式發佈複用已完成的完整門禁，仍執行不可跳過的審計、安裝 CLI 與註冊表驗證。實際下載包哈希與準備產物相同。公開模板確認 0.18.1，14 個用戶腳本、配置、dev/preview 和瀏覽器驗收通過，臨時項目與服務已清理。

starter 推送後，線上九語言 126 篇文章及分頁、舊文章地址和標題與 main 匹配，首頁新行為也通過瀏覽器核驗。Windows curl 的 TLS 錯誤通過切換請求棧複核；歷史失敗夾具已保存到臨時證據目錄，避免汙染 starter 的 Astro 掃描。完整證據與 Cloudflare 登錄/活動版本、瀏覽器及平臺覆蓋邊界見 [0.18.1 發佈記錄](releases/0.18.1.md)。此後收尾僅更新發布與核對文檔，不需要再次發佈 npm 或同步 starter。

## 2026-10-18 播放器初始狀態與首頁獨立隱藏信號（未發佈）

本輪以 main `e08634f` 為基線，審閱其後的未提交工作區，包含新增的 `tests/e2e/home-status.spec.mjs`。初始輸入共 17 個路徑：九語 README、架構/視覺參考、`MusicDeck.astro`、`music/controller.js`、`home-effects.js`、`home-page.css`、音樂瀏覽器夾具與新增首頁測試。`suggest:docs` 的元數據匹配給出 75 份直接候選、無額外傳播項、零元數據錯誤；候選較廣是路徑分類結果，不代表全部需要改寫。工具首次受沙箱內 Git 子進程限制，重新以可讀取工作區的環境執行成功；沒有為此修改工具或運行代碼。

沿 `theme.music` schema/defaults → adapter → ThemeFrame → MusicDeck → controller/storage → 生成 HTML/CSS/JS 核對：音樂功能仍默認關閉，空歌單不掛載；掛載後的播放器默認從 HTML 就顯示小尺寸，`initiallyCollapsed=false` 優先於屏幕和歷史記錄，可在桌面或手機初始化為大尺寸。ThemeFrame 的轉發參數是 `musicInitiallyCollapsed`，並非新站點配置項。手動切換、音量、曲目進度與播放恢復保留；BFCache 使用最新保存的表現狀態，不機械重放初始化參數。音樂夾具使用 Astro 實際返回的預覽端口，不再誤測佔用首選端口的其他服務。

沿 `theme.home.showTrace` → HomePage → home-page.css/home-effects.js → 瀏覽器輸出核對：關閉開關會省略整個狀態行；開啟時左側 PIRATE SIGNAL 與右側 TRACE 各自隱藏、懸停或選中時獨立顯現，全選顯現兩項，方塊光標只跟隨右側。選區監聽複用既有 AbortSignal、pageshow 和銷燬鏈，沒有新增計時器或渲染循環；CSS 懸停不依賴 JavaScript，選區聯動需要首頁腳本初始化。底部內邊距為桌面 0.8rem、手機 0.75rem，顯現不改變佈局。它與右下角鑰匙孔終端無關，不能混寫成同一交互。

更新九語 README 的後部功能參考、包 README 的組件參數邊界、ARCHITECTURE/VISUAL_SYSTEMS 的源碼與測試對應、TEMPLATE_ACCEPTANCE 的新增覆蓋、工程概覽和 UPGRADING。CHANGELOG 增加 Unreleased，明確尚未發佈；沒有更改 0.18.0 或更早發佈記錄來描述新行為。架構文檔中“演示站社交鏈接為空”的舊描述也按實際 `src/site.config.ts` 修正為 X/Mastodon/GitHub，未反向修改配置。

未修改 AGENTS/CLAUDE/Cursor、元數據規範、發佈/分支/包裝政策、主題目錄提交文案及歷史版本：工作流、命令、包導出、schema、路由、i18n/SEO 和交付證據沒有對應變化。源碼文件已在包分發目錄中，未新增 starter 消費文件，無需擴展 manifest。九語 README 屬於後續 starter 同步範圍；這不等同於已經同步或交付。

沿用本功能輪次已經完成的證據：121 項單元測試、lint、完整 `npm run check`、199 頁構建、九個 About 運行配置檢查；音樂 Chromium 夾具通過初始無腳本小尺寸、顯式大小優先級、對立歷史記錄、窗口變化/BFCache、播放與進度交互；首頁兩項 Chromium 測試通過獨立懸停/選中、全選、無關選區、佈局與底距、手機選區及 reduced motion，並人工查看了左右獨立顯現截圖。本輪僅同步文檔，重新運行文檔元數據、本地鏈接/錨點、格式及差異檢查，不重複宣稱重新執行功能驗收。原生手機長按手柄、Safari/Firefox、獨立安裝、註冊表審計、npm/starter 發佈和線上部署均未在本輪驗證；後續安全發佈仍需按發佈工作流執行。

## 2026-10-18 0.18.0 分發門禁與交付核對

完整發布門禁額外發現 workspace 路徑掩蓋的 terminal-document 包導出和 Decoder 腳本聲明缺失，已在 npm 發佈前修正並通過乾淨獨立安裝的 14 組構建。播放器夾具補傳場景參數，手機冒煙測試按實際保留 Decryptor 入口更新；沒有為迎合過期斷言修改運行時。

npm 原始源碼為 `272a3b5`，下載哈希與打包相同；starter 為 `40d7c1b`。公開模板確認安裝 0.18.0，14 個用戶命令、dev/preview 及新增 Decoder 三類工作流均通過。同步期間的失敗夾具隔離、換行索引刷新和無主空索引鎖恢復均為本地發佈狀態處理，不是消費者運行代碼變更。驗收腳本強化與說明屬於發佈後 maintainer/docs closeout，不需要另發 npm。詳見 [0.18.0 交付記錄](releases/0.18.0.md)。初始演示站構建失敗和 Cloudflare 未登錄限制單獨保留，未把包驗收冒充線上部署驗收。

## 2026-10-18 代碼優先複核：糾正文檔殘留偏移

在同一 `6364a23` 基線和當前未提交工作區上重新運行 `suggest:docs`，本輪重新檢查配置/defaults/schema/adapter → About 與 Decoder 路由 → 組件/控制器/樣式 → 測試鏈路，而不是以此前文檔核對完成的聲明代替源碼驗證。候選完整工作區路徑保存在 `acceptance-results/doc-code-first-review.log`。直接候選包括架構、視覺參考、九語 README、包 README、升級/驗收、核對記錄、項目參考、打包邊界及政策/歷史發佈文件；沒有額外 propagated 項。項目參考補充 Decoder 入口，打包參考補充未發佈新路由/依賴歸屬；其餘政策規則和歷史事實未改變，跳過更新。

此次確認並修正前一輪仍遺漏的描述：

- ARCHITECTURE 仍有兩處 About 借用背景時鐘，改為兩個 host 各自創建獨立 `createDecoderClock`，與 terminal 解耦。
- 舊的 1–3 秒、viewport-sized、結束時一次性顯現改為當前 1.5–3 秒總時長、結果框可見區域預算和包含其中的 1.2 秒交疊淡化。
- “無新 starter 文件”在 Decoder 段落中不再成立；補明 manifest 已包含獨立 Decoder 和 terminal document 路由。共享包模塊仍由 package exports 提供。
- Hacker 播放器舊綠色交互描述改為 About 當前琥珀配色；九語/包 README 的 Matrix 結果配色描述同步為按 host 配色的數字動畫。
- VISUAL_SYSTEMS 補明 Output 是靜態可配置標籤、0.3em 字距；DL Data 是裝飾進度條、AI 是配置文本、Help 是鍵盤交互。AI 導航站只是提議，沒有實現。

本輪只修改文檔。新運行的證據為文檔建議、元數據驗證、所改文檔格式和本地鏈接檢查；運行時證據複用上一節 2026-10-18 的 `decoder-final-*` 結果（121 單測、40 preview 瀏覽器案例、18 dev 案例和構建），不聲稱本輪重新運行了構建或這些運行時測試。沒有依據舊文檔修改正常運行代碼，也沒有提交、發佈或創建 AI 導航頁。

## 2026-10-18 Decoder Lab 與共享數字動畫文檔核對

本輪以 `main` 的 `6364a23` 為已提交基線，審查當前未提交 Decoder 路由、配置/schema/適配器、共享組件、腳本、樣式、消息、starter manifest 和對應測試。輸入來自 `npm run suggest:docs` 的完整工作區變更；原始候選保存在 `acceptance-results/decoder-final-doc-suggestions.log`。本輪覆蓋 Decoder 與數字動畫，不把同一工作區其他未發佈功能視為已交付。

直接命中文檔包括九語 README、包 README、UPGRADING、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE 及本核對記錄。建議器沒有額外 propagated 項；其直接候選已包含這些依賴/同步目標。政策、代理入口、元數據規範、打包/發佈流程、主題提交材料和歷史 releases 亦被寬泛域命中，但本輪沒有改變其規則或發佈狀態，因此跳過改寫。README 僅修正獨立頁的 Decoder Lab 名稱，詳細內部參數留在技術參考。

| 源碼鏈路                                                               | 核對與處置                                                                                                                                                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| site config/schema → adapter → locale route → shared footer            | 頁面默認啟用，獨立於 About；關閉時移除路由與入口，無短路徑 alias。確認 route 在 starter manifest 中，共享實現由包提供。                                                                                |
| DecoderWorkbench → decoder/controller → codecs/crypto/pipeline/actions | 彈窗與獨立頁共用邏輯；本地文本解碼、精確 ABI/地址檢查、顯式鏈路和按需 crypto 加載，未加入 RPC/API。                                                                                                    |
| numeric-reveal-timing → numeric-reveal → host CSS                      | 總時長 1.5–3 秒包含最後 1.2 秒淡化；短、中、長輸入使用子區間。參數化顏色、透明度、殘影和固定時長覆蓋；Lab 讀取結果 currentColor、無明暗閃動/殘影，About 保留琥珀色磷光。移除文檔舊綠色和分散追加段落。 |
| static route → ThemeFrame/BaseHead → built HTML                        | 功能標題、描述、canonical/hreflang、sitemap、WebApplication、靜態說明與常駐本地化鏈接；未承諾搜索排名或偽造評分。                                                                                      |
| decoder-page player CSS → shared MusicDeck                             | 僅 Lab 背景 alpha 35%、無 blur，保持固定左下角與默認摺疊；其他頁面播放器不改。                                                                                                                         |

本輪檢查證據歸入 `acceptance-results/decoder-final-*`；最終結果同步 TEMPLATE_ACCEPTANCE。實際運行時間與動畫總時長分開：輸入先解碼，再啟動裝飾動畫；本機毫秒級基準是局部觀察，不是所有瀏覽器的硬實時保證。未提交、推送、發佈 npm 或同步 starter 分發分支。

## 2026-10-16 首頁終端、共享走廊與 Oracle 文檔工作流

本輪以 main `d2d3cbd`（0.16.0 交付說明）為工作區基線，檢查最近五次提交及全部未提交修改和新增測試。既有 0.16.0 標題配置已經有對應記錄；本輪沒有把已發佈版本改寫成包含新終端或探索功能。`npm run suggest:docs` 的原始候選保存在 `acceptance-results/doc-sync-suggestions.log`，輸入覆蓋 HomePage/MatrixShell、首頁和 About 生命週期、全部變更的 `matrix-passage` 模塊、樣式、消息與適配器模板及單元/瀏覽器測試。最終文檔仍描述尚未交付的當前源碼，不表示 npm、starter 或 demo 已發佈。

| 核對鏈路                                                                              | 觀察結果與文檔處置                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/site.config.schema.ts` / runtime → 消息適配器模板及生成目標 → HomePage           | 終端文字支持任意已配置語言，當前語言顯式配置 → 英文顯式配置 → 單一 `Knock, knock.` 默認值；空字符串保留，其他 UI 翻譯合併順序不變。九語 README、包 README、架構、視覺參考和升級說明補齊配置入口及匹配 starter 適配器要求。測試用的 100 詞覆蓋已移除。                         |
| HomePage → MatrixShell 命名插槽 → `home-effects.js` / `home-page.css`                 | 寬屏終端在正文外，文字可複製和滾動；鑰匙孔絕對定位在獨立底部區域（預留 38px），不與短句同行。點擊才觸發 600ms CSS 解鎖，之後展開 1000ms，展開 800ms 後啟動共享渲染，成功首幀後淡入 1000ms；退出取消/暫停，15 秒有界緩存與超時釋放。修正舊 hover 啟動、時間範圍和內邊距說明。  |
| About wrapper / background → shared player → scene/materials/renderer/timeline/camera | 首頁小畫布與 About 使用一套實現；小畫布先建走廊，開門追加後方緩衝區，返回關門後停止這些組的顏色/輝光繪製並保留資源。原時間線可逆；拖動只改朝向，右鍵任意方向倒退，左鍵/Enter 需要命中走廊；About Escape/× 關閉。修正 README、包 README 和架構裡的再次點擊關閉及靜態門框說法。 |
| corridor / door builders → renderer → 相關測試                                        | 後方四對門和右轉短廊、門框/內側牆流動、靜態金屬把手、按畫布預算生成紋理與幾何、30fps 與隱藏暫停。架構增加源碼/檢查映射；視覺參考保留詳細參數，驗收指南區分持久測試和局部探索證據。                                                                                            |
| package exports / starter manifest → adapter generation                               | 本輪沒有新增 starter 消費的運行文件；現有 manifest 已覆蓋消息模板、生成目標和九語 README。升級文檔說明更新 npm 不會覆蓋項目適配器，本地 sync 不下載新模板；沒有在本輪執行版本號、發佈或分支同步。                                                                             |

候選與傳播處置：直接命中範圍包括九語 README、包 README、ARCHITECTURE、VISUAL_SYSTEMS、中文項目地圖、升級/驗收、工作流/工具入口和部分歷史版本；依賴圖繼續傳播到發佈/分支及其他歷史版本。更新其中有事實變化的九語 README、包 README、ARCHITECTURE、VISUAL_SYSTEMS、UPGRADING、TEMPLATE_ACCEPTANCE、anglefeint.md 和本記錄。AGENTS/CLAUDE/Cursor、貢獻指南、AI/文檔/元數據工作流、打包/發佈/分支政策、目錄提交介紹和截圖清單均無對應規則、命令、默認開關或分發文件集合變化，複核後不改。CHANGELOG 與歷史 releases 保留既有交付事實，待用戶執行發佈工作流再記錄新版本。內容文章按工作流的數據排除規則處理，沒有將歷史教程泛化為當前全部特效清單。

驗證按本輪文檔任務區分：新執行的文檔元數據檢查通過（73 份 Markdown、無元數據錯誤），16 份變更文檔的本地鏈接檢查通過；Prettier、diff 空白、適配器契約/同步檢查通過，終端回退和共享時間線的 6 項單元測試全部通過。此前功能輪次已經完成完整主檢查、190 頁構建、9 個 About 運行檢查和終端/Oracle 瀏覽器測試，本輪不把它們寫成新執行的發佈驗收。沒有新增運行代碼去迎合文檔，沒有 npm 發佈、starter 推送、公開模板或線上驗證。當前未驗證每種硬件的幀率和全部內存洩漏情形；性能說明僅描述有界資源策略，不承諾跨設備表現。

## 2026-10-11 Matrix、Oracle 與播放器場景文檔同步

以 main `6bacf43` 為已複核基線，讀取該提交後的全部工作區變更（含新增文件），將路徑交給 `suggest:docs`；報告保存在 `acceptance-results/release-0140-doc-suggestions.log`。直接候選包含九語 README、包 README、架構/視覺參考、升級、驗收、發佈、工作流和歷史版本；無額外傳播項，因為關係目標已在直接候選中。

沿 schema/defaults/site config → theme adapter → HomePage/MatrixShell、About route → 獨立腳本/樣式核對：首頁穿越默認關閉且固定綠色；Oracle 獨立可用，在點擊時選配色並避免連續重複，點擊/Escape 關閉；時長與鍵盤/減少動態效果邊界以 player/timeline 和調用者為準。沿 ThemeFrame → music-scenes → MusicDeck → effects host 核對播放器場景僅影響視覺，不改變播放配置。新增包文件由既有包分發範圍覆蓋；修改的 starter 配置、About 路由和類型模板已由 manifest 管理；僅開發預覽路由不進入 starter，生產靜態路徑為空。

更新九語 README 和包 README 的可用能力/默認值，UPGRADING 的 0.14.0 手工遷移邊界，ARCHITECTURE/VISUAL_SYSTEMS 的模塊和生命週期對應關係，TEMPLATE_ACCEPTANCE 的新回歸覆蓋，以及 CHANGELOG/新版本賬本。README 關係傳播到全部翻譯均已核對。寫作指南無需增加窮舉特效說明；AGENTS/工具入口、文檔元數據、發佈/分支政策、主題目錄介紹及歷史版本無相應契約變化，保留。沒有為滿足舊描述而修改運行行為。文檔元數據、鏈接和格式檢查通過；本輪運行了完整主檢查、90 項單元測試、67 項 Chromium 回歸、獨立安裝的 14 場景構建矩陣、安全審計和公開模板驗收。交付結果、註冊表等待恢復、Windows 文件鎖恢復及未驗證的 Cloudflare 賬戶設置見 [0.14.0](releases/0.14.0.md)，區分本輪執行和已有特效驗收。

## 2026-10-10 全量文檔候選複核與近期行為沉澱

起點為乾淨的 main `cf52432d7d419d7648ad53772952cc8de5c00b23`。檢查提交歷史，並將 `adc39c0..cf52432` 的實際變更路徑顯式交給 `suggest:docs`，覆蓋依賴升級、數學支持和發佈收尾；另核對近期討論涉及的統計、靜態部署和主題介紹。候選報告保存於本地 `acceptance-results/docs-1010-suggestions.log`。本次按實現修正文檔，沒有修改運行代碼來滿足舊說明。

| 事實來源                                                                                      | 核對結果與處置                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/utils/metrics.ts` → 文章路由 → `BlogPost.astro`                                          | 九語 README、包 README、ARCHITECTURE 和中文總覽補上字詞/token 估算、獨立 frontmatter 覆蓋和 `k` 顯示規則。並非隨機數、實際 AI 使用量或精確分詞；公式/MDX 源碼會影響結果。當前 UI 未標註 token 為估算，作為現狀記錄，不在文檔任務中改 UI。 |
| `astro.config.mjs` → 靜態路由/構建集成                                                        | 補充 `dist/` 內容部署、目錄 index 支持、構建前設置域名、無需 Cloudflare/線上 Node.js，以及可選外部服務邊界。                                                                                                                              |
| `packages/theme/src/markdown.mjs`、配置 schema/defaults/adapter、公式 CSS、RSS 路由和既有測試 | 現有九語公式說明、九語功能指南、UPGRADING 和視覺參考與實現一致；PACKAGING_WORKFLOW 補足包/starter 歸屬。數學只處理正文，RSS 使用 frontmatter 摘要，標題/描述需由作者保持純文本；不是自動清洗公式源碼。                                    |
| `CommonHeader.astro`、locale registry、CLI、社交/頁腳/About 組件                              | 更新主題目錄中英介紹和中文總覽，補齊九語言與現有能力；明確無任意導航數組、About 仍為純文本、分享圖為構建期輸出。目錄命令保留純文本形式，避免富文本粘貼的代碼背景問題；未更新外部主題站點。                                                |
| 根/包 manifest、鎖文件、已發佈 GitHub Release                                                 | 中文總覽去掉過時依賴快照；0.13.0 倉庫記錄補齊已完成的標籤、Release、部署及線上核驗事實，保留原驗證時間和限制，不將歷史證據冒充本輪執行。                                                                                                  |

候選處置：直接命中文檔覆蓋九語 README、包 README、架構/視覺、升級/打包、工作流、驗收、提交介紹和歷史發佈文檔；本次輸入範圍已直接包含翻譯文檔，首輪報告沒有額外傳播項。工作流/元數據規則、AGENTS/CLAUDE/Cursor 入口、貢獻和分支規則沒有行為變更，保留；現有測試/驗收參考、指南和升級步驟沒有發現需要改寫的相關契約，保留。舊發佈版本繼續描述當時事實；僅補齊 0.13.0 已完成的收尾。工具候選不是要求全庫重寫，也不能證明語義正確。

本輪驗證執行文檔元數據檢查、變更文檔本地鏈接檢查、Prettier 和 diff 空白檢查，並運行兩條 CLI 的 `--help` 核對命令入口。沒有重新執行構建、瀏覽器、公開模板或安全審計；其既有結果見 [0.13.0](releases/0.13.0.md)。僅 Markdown 改動，無功能發佈需求。九語 README 屬於 starter 受管文件，後續交付應同步 starter；包 README 隨下次正常 npm 版本分發即可，不為本輪說明修正單獨發佈 npm。

## 2026-10-09 Global mathematics

Reviewed the working-tree delta against `3ef258b`: schema/defaults and generated adapter feed the package-owned Sätteri/KaTeX processor; BlogPost conditionally links local formula styles. Markdown and MDX share parsing, invalid input fails compilation, code and escaped dollars remain literal, formula subtrees are excluded from Pagefind, and RSS/share metadata remain plain text. The missing-adapter CSS fallback protects package-only updates before starter migration. Existing starter manifest entries already own the modified skeleton files; package files/exports own the new processor.

The documentation helper's direct/propagated candidates were reviewed against implementation and tests. Updated nine READMEs, nine feature guides, package README, architecture/visual and acceptance references, UPGRADING, changelog and the release ledger. Metadata/workflow rules, agent entrypoints, route/SEO documentation and historical releases need no rewrites: no workflow, locale, route or SEO behavior changes. Current user-facing docs explain default-on global behavior, escaping, KaTeX scope, disabled MDX semantics and the one-time starter migration. Actual release validation and delivery are recorded in [0.13.0](releases/0.13.0.md).

## 2026-10-08 Astro 7.3.7 dependency refresh

Reviewed against `adc39c0`: root Astro moves from 7.3.5 to 7.3.7 and MDX from 8.0.2 to 8.0.3, with their transitive lockfile updates. Starter derives these dependencies from root through `scripts/starter-package.mjs`; package runtime and its compatible Astro peer range remain unchanged, so no npm theme release is required. Updated nine README badges and UPGRADING. Historical release records remain historical; configuration, architecture, routes, visual behavior and workflow contracts have no source changes. Mathematical rendering remains disabled. Lint, metadata validation, all 86 unit tests, full checks and a 190-page build passed, including nine About runtime checks; all 55 Chromium E2E tests passed. Installation audit reported zero vulnerabilities. Dependency commit `cd2b402` is delivered on main; generated starter `116d7c2` is delivered on starter with Astro 7.3.7, MDX 8.0.3 and the unchanged theme 0.12.0. Public-template acceptance passed all 14 script entries, new-post/new-page scenarios, partial-translation SEO and Chromium dev/preview checks; its installation audit reported zero vulnerabilities. Evidence: `acceptance-results/template-npm-1791466843658/report.json`, with Astro 7.3.7 confirmed in `43.log`; the temporary consumer project was removed. Firefox/WebKit were not rerun, and Cloudflare account branch settings were not inspected.

## 2026-10-08 Optional social link relations

Reviewed changes against `24e7f23`: `SocialLink.rel` flows unchanged through the existing package-imported starter schema/social adapter, is normalized by the package resolver, and is emitted by shared header/footer anchors. The default remains `noopener noreferrer`; identity is never inferred from a platform. Updated nine README translations, package README, architecture/visual/acceptance references, upgrade guidance and release ledger. Existing starter guides do not define social relation configuration and need no changes; schemas/adapters/manifests, route/SEO behavior, workflow and metadata contracts are unchanged. README instructions distinguish the actual homepage from the root HTML redirect and local attribute verification from a real Mastodon server result. Unit and installed-build tests own normalization and rendered-HTML coverage; execution evidence belongs to the release ledger.

## 2026-10-07 About plain-text line breaks

Reviewed the working-tree delta against `b39e488`: a scoped rule in package-owned About panel CSS preserves configured line feeds in direct body paragraphs/signature. Configuration parsing, About routes, language fallback, HTML escaping and interactive effects are unchanged. Nine READMEs and nine optional-feature guides, package README, visual/acceptance references and the release ledger explain plain-text behavior without promising Markdown support. Architecture, metadata/workflow rules and old releases need no edits. Browser geometry and independent installed-config checks cover presentation and build preservation separately; final execution/delivery results belong in the release record.

## 2026-10-07 Grouped footer implementation review

Release preflight subsequently found a new registry advisory in maintainer-only Miniflare's pinned sharp dependency. The root override/lockfile repair and its verification are documented in PACKAGE_RELEASE and the 0.11.2 ledger. Starter packaging excludes Wrangler and does not copy root overrides; user configuration and footer upgrade instructions remain unchanged.

Reviewed the working-tree change against `32f3343`: CommonFooter groups copyright, credits and custom text; ThemeFrame passes localized footer labels from the existing message resolver; package dictionaries supply nine translations. Global `site.tagline`, environment precedence, the credits toggle and legacy-tagline deduplication are unchanged. No localized custom-tagline field or user schema/adapter migration is introduced.

Updated nine READMEs, nine first-configuration guides, visual contracts and acceptance coverage. Package README receives the same usage boundary. Existing architecture, configuration schema, routing/SEO, metadata and maintainer workflows need no changes. Historical release notes remain historical. After visual review the maintainer authorized publication; the follow-up documentation workflow verified default-empty tagline behavior and prepared upgrading, changelog and the [0.11.2 release ledger](releases/0.11.2.md), which records actual delivery status.

Validation: lint and `check:no-build` passed (85 unit tests; Astro zero errors/warnings). The complete 52-test Chromium suite passed; after correcting Home paragraph-color inheritance, the final build and all 11 footer tests passed again. An isolated real-component fixture passed 20 desktop/mobile cases for ordinary, unbroken long, empty and legacy taglines plus omitted-label fallback, and produced screenshots. Independent packed-starter installation, zero-vulnerability audit and 14 build variants passed. Maintained-document local links and guide route/assets passed (22 changed Markdown files); the link helper was initially applied to content routes as filesystem paths, then corrected to check those against build output. No Firefox/WebKit or public-template delivery is claimed before release.

## 2026-10-07 Reading-width release documentation follow-up

Reviewed committed range `918eb65..dbf2d33` (11 changed paths), including the CSS patch, persistent browser regression and release closeout. Passed the explicit paths to `suggest:docs`: direct candidates cover visual/architecture, acceptance, upgrading, package/release and workflow documents; propagation includes the eight translated READMEs. Metadata discovery reported no errors.

Compared package-owned Home/prose CSS and the global width rules with `tests/e2e/reading-width.spec.mjs`, the visual reference, changelog, upgrade instructions and release ledger. Corrected TEMPLATE_ACCEPTANCE's stale 34-test description and documented the actual nine-language width coverage, reduced-motion setting, rounding tolerance and separation from public-template acceptance. Kept exact counts in the release ledger. Added the already-completed final deployment/inventory evidence to the 0.11.1 repository note after reading back the GitHub Release and retained JSON results.

Nine READMEs and bundled guides, architecture, visual reference and upgrade instructions need no further edits: configuration, commands, routes, package/starter ownership and runtime descriptions remain consistent with this patch. Agent entrypoints, metadata/workflow policies, packaging and listing documents are unchanged. Historical releases retain their original evidence, including the defect first recorded in 0.11.0. This follow-up changes only three maintainer documents, none in the npm package or starter-managed file set; no new npm version or starter regeneration is needed.

This audit reruns documentation metadata and local-link checks; browser, isolated-install and public-template results remain the recorded 0.11.1 release evidence. The mandatory pre-push hook runs the repository checks/build separately; it does not rerun Chromium E2E or public-template acceptance.

## 2026-10-06 Reading-width patch review

Reviewed the 0.11.1 working-tree CSS/test delta against 918eb65 using `suggest:docs`. Home and AI prose maximum widths now reserve their actual desktop padding/borders; mobile rules and wide-screen content widths are retained. Updated visual contracts, changelog, upgrading and release ledger. Nine READMEs and bundled guides need no changes because no setup, command or configuration contract changed. Architecture, metadata and release workflow are also unchanged. The [0.11.0 record](releases/0.11.0.md) remains historical evidence of the discovered defect; [0.11.1](releases/0.11.1.md) records the fix and new validation.

## 2026-10-06 Social links documentation review

Reviewed the 0.11.0 working-tree delta against bc33cea. Code remains authoritative: the shared menu, icon registry, path resolver, starter schema and installed-package fixture determine the documented behavior. All nine READMEs and the nine bundled first-configuration guides now show the same configuration, twelve supported names, image priority and limitations, empty behavior and mobile visibility. Architecture, visual contracts, acceptance coverage, upgrading, changelog and release notes are synchronized. No new starter-managed file is needed: the existing schema is already manifest-owned; assets/helpers ship inside the npm package. Agent/release workflow and metadata contracts are unchanged, so candidate guidance documents and historical release notes are intentionally not rewritten. Validation and delivery evidence belongs to the [0.11.0 release record](releases/0.11.0.md).

## 2026-10-06 GA4 發佈後文檔工作流複核

核對已提交範圍 `1f4a9e0..e84c764`，包含 GA4 功能、維護文檔解析依賴替換和 0.10.0 發佈收尾。工作區開始時乾淨；將該範圍的真實變更路徑顯式傳給 `suggest:docs`，並檢查提交歷史，未把空工作區當作無需同步的證據。

| 核對鏈路                                                                                                                                       | 對應文檔與處置                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/site.config.ts`、schema/defaults、starter 配置模板 → theme adapter → `GoogleAnalytics.astro`、`google-analytics.js`、`utils/analytics.ts` | 九語 README 和包 README 已準確說明頂層 ID、默認關閉、語言共用、開發/本地預覽排除、遠程預覽及同意管理邊界，保留原文；UPGRADING 的四個配置輔助文件說明與實現一致，修正無關但仍殘留的 0.9.0“待發布”標題。          |
| `tests/analytics.unit.test.mjs`、`scripts/check-installed-starter.mjs`、現有 E2E/public-template 檢查                                          | ARCHITECTURE 收窄驗收描述；TEMPLATE_ACCEPTANCE 補上 GA4 覆蓋和限制。GA 開關與首頁前綴在 fixture 中配對，About 只在開啟組驗收，不宣稱獨立開關全組合覆蓋。臨時瀏覽器 fixture 是已有發佈證據，不冒充倉庫常設測試。 |
| `scripts/parse-frontmatter.mjs` → 兩個文檔工具和 `tests/frontmatter.unit.test.mjs` → root/starter 依賴生成                                     | DOC_METADATA_SPEC 區分維護者專用解析器和 Astro 自己的傳遞依賴，避免誤讀為用戶安裝樹裡完全沒有 `js-yaml`。實際使用 YAML parser，不調整內容構建邏輯。                                                             |
| npm 源碼標籤、starter 提交、發佈日誌和 `0100-*-closeout.json`                                                                                  | 0.10.0 發佈記錄補齊已完成的最終文檔提交構建與線上核對，替換待辦措辭；未重新發布 npm，也未把歷史驗收算作本輪重跑。                                                                                               |

直接候選覆蓋 README、架構、配置、驗收、升級、維護和發佈文檔；本次 helper 沒有額外傳播候選（相關關係目標已在直接候選中）。沿 README 的 `sync_targets` 核對全部九種語言，沿架構/維護文檔關係核對關聯指南。AGENTS/工具適配入口、AI_WORKFLOW、DOC_SYNC_WORKFLOW、維護/打包/發佈流程、VISUAL_SYSTEMS、主題展示材料和文章指南無需改寫：這輪沒有改變命令、分支/發佈政策、視覺、SEO/語言路由或寫作行為。歷史版本說明保留當時事實。

本輪僅修改倉庫 Markdown 文檔，執行文檔元數據、相對文檔鏈接及 diff 空白檢查；運行時測試、構建、審計、瀏覽器和雲端驗收引用 [0.10.0 發佈證據](releases/0.10.0.md)，不聲稱重新執行。沒有改代碼、配置或現有命令。這些文檔不在 npm 包文件範圍或 starter 受管清單中，不需要 npm 新版本或重新生成 starter。

## 2026-10-04 緩存依賴與審計例外收尾

在 `fc61f23` 基線上，將 main 鎖文件中的 `http-cache-semantics` 從 4.2.0 更新為 4.3.0，Astro 保持 7.3.5。原始 npm audit 和維護者審計門禁均報告零漏洞，撤銷舊靜態緩存例外，新增驗證舊 advisory、其他漏洞和不完整響應均被阻斷的測試。當前 PACKAGE_RELEASE、AI_WORKFLOW、MAINTAINER_WORKFLOW、TEMPLATE_ACCEPTANCE 同步為無例外審計；歷史 0.9.0/0.9.1 發佈結果保留。

上游對原報告提出異議，4.3.0 的明確修復提交對應另一項 Vary 漏洞，因此不把審計歸零描述成原 advisory 已獲官方修復確認。源碼和討論鏈接見 PACKAGE_RELEASE。修改不涉及 npm 包內容或 starter 模板；已交付 starter 鎖定 4.3.0，無需發佈 0.9.2 或重新同步 starter。

## 2026-10-04 最近改動與播放器配色複核

核對已提交範圍 `ccbcc51..66d6c36`（九語言和 0.9.0 依賴/審計發佈），以及隨後本地 music-deck.css、check-music-browser.mjs 和視覺文檔改動。顯式提交路徑和工作區分別交給 suggest:docs；以實際 locale registry、scaffold、組件樣式、installed/template 檢查代碼為準。

- 九語言配置、README、包說明和 0.9.0 發佈事實已有記錄；歷史驗收證據保留，不改寫為本輪結果。
- VISUAL_SYSTEMS 補全四種 shell 配色繼承與 About 中性邊框、等寬字體和圓角；ARCHITECTURE 補上 body token 來源及瀏覽器驗證入口。
- TEMPLATE_ACCEPTANCE 補上播放器配色回歸，修正遺漏的 34 項瀏覽器測試、九語 README、六種默認語言構建矩陣和已存在的審計例外規則。
- 直接候選中的入口/工作流/元數據/貢獻/打包文檔無需修改：命令、配置 API、路由和同步規則未改變。傳播候選 README 和現有升級指南的使用方式仍成立；不向九語用戶指南加入維護者 CSS 細節。歷史發佈記錄保持原樣。CHANGELOG 和發佈索引新增 0.9.1，交付結果統一記錄在對應版本說明。

本次為包內視覺修改，0.9.0 用戶更新包即可獲得，不需要 starter 遷移。發佈時仍同步 starter 的依賴範圍和鎖文件。驗證結果與已知平臺侷限見 [0.9.1](releases/0.9.1.md)。

## 2026-10-01 文檔工作流與當前實現複核

核對基線為 main `d594fd3`，另含本地兩個文檔工具新增的 `acceptance-results/` 排除規則。按代碼 → 文檔方向檢查配置默認、首頁路由、文章功能、音樂播放、檢查命令和發佈腳本；沒有按舊描述修改運行邏輯。

- 將 `.cursor/skills/document-project-readme/SKILL.md` 收斂為主文檔工作流入口，移除舊路徑、舊特效示例和向 README 填入內部實現細節的固定模板。README 保持面向用戶，內部結構與視覺細節仍由架構和視覺文檔負責。
- UPGRADING 補充音樂完整下載、外部音源 CORS 和自定義 CSP 的 0.8.3 升級影響，鏈接現有發佈記錄。五語 README、包 README 和發佈記錄已有這些事實，不重複改寫。
- DOC_SYNC_WORKFLOW 記錄兩個工具明確排除本地驗收產物目錄，不宣稱工具自動遵循全部 `.gitignore` 規則。
- TEMPLATE_ACCEPTANCE 修正開發端口描述：普通 dev 默認 4321，與 E2E 固定端口可能衝突；4323 僅作為顯式指定的示例。
- CONTRIBUTING 區分外部 fork/PR 與維護者、倉庫代理在 main 上的工作方式，按當前 npm 腳本說明 `check` 已包含構建，去掉重複命令，並引用正式發佈流程。
- 後續複核補齊 DOC_METADATA_SPEC 中代碼已接受的 `starter` scope 和 `export-change`、`seo-change` triggers；提交檢查單說明 `site.url` 與環境變量覆蓋的選擇，並改為運行已有類型檢查；項目全景說明區分文章 frontmatter 與全站音樂開關。

本輪通過顯式源碼路徑運行 `suggest:docs`：41 個直接候選、13 個傳播候選、零元數據錯誤。候選不是強制修改清單；核心配置、路由、架構和視覺說明在本次核對範圍內與實現相符，歷史發佈證據保留。實際測試清單為 30 項 Chromium E2E；列舉測試不表示重新執行了瀏覽器驗收。

這次修訂補齊文檔，並納入同會話兩個掃描工具各一行的排除規則。文檔元數據、相關相對鏈接及 diff 空白檢查通過。同會話已對掃描改動完成定向驗證、61 項測試、lint、`check:no-build` 和構建；未將這些結果冒充新瀏覽器或 Linux 驗收。全部修改均在 npm 包和 starter 受管同步清單之外，交付目標為提交併推送 main，不發佈 npm、不同步 starter、不修改版本。部署狀態以推送後的實際檢查為準。

## 2026-09-21 音樂會話續播（0.8.1）

對照舊提交 `8dbe3b5` 和當前 music core/controller/storage：採用普通頁面跳轉後的會話續播，沒有引入客戶端路由，也沒有調整頁面特效。新增 `shouldResume`，舊記錄默認不續播；頁面離開先保存再暫停，緩存恢復重新讀取最新記錄。瀏覽器拒絕播放與音源錯誤分開顯示，失敗取消自動重試，手動播放仍可恢復進度。

五語言 README 和指南 3、ARCHITECTURE、VISUAL_SYSTEMS、包 README、UPGRADING 同步實際行為。歷史 0.7.0 發佈說明保持原樣。既有配置、適配文件、路由、電影感效果和默認關閉策略未變，因此不改配置指南或架構入口規則。新增隔離音樂瀏覽器驗收腳本及手動觸發的 Linux workflow 步驟，驗證範圍和侷限記錄在 TEMPLATE_ACCEPTANCE。發佈結果見 0.8.1 版本記錄，不把本地通過當成已發佈。

## 2026-09-19 升級路徑與驗證命令複核

基準 main `c5baedd`、starter `818d80f`。對照 starter 的 `package.json`、`scripts/doctor.mjs`、`scripts/sync-adapters.mjs` 及 0.8.0 包的 Astro peer 要求，修正此前遺漏的升級說明：舊腳手架不能無條件安裝 `@latest`，當前 starter 成功執行 `doctor` 已包含 `check` 和構建。

更新 UPGRADING、五語言 README 和五語言 `how-upgrade-works` 文章：先確認兼容性，區分包內更新與新模板遷移；說明 `npm update` 的版本範圍和明確目標版本；僅在本地模板與生成適配文件不同步時運行 `sync-adapters` 後重跑 `doctor`，並明確不下載上游模板。舊工程須檢查自己的腳本。驗證成功後用 preview 人工檢查，不重複構建。維護文檔中的用戶命令示例同步收斂，防止後續重新引入舊建議。

通過 `suggest:docs` 追蹤升級、命令及配置相關文檔。未改運行時代碼、依賴、日常開發命令、歷史發佈記錄或視覺規範；無需新 npm 版本。文檔檢查及提交/推送鉤子按正常流程運行，starter 通過維護腳本同步並核對實際文檔與命令。此項不代表對任意舊用戶工程進行了真實跨版本遷移測試。

## 2026-09-19 自用前文檔收尾核對

檢查開始時 main `662ae07` 工作區乾淨。對已提交範圍 `09f5540..662ae07` 的變更路徑運行 `suggest:docs`，避免將乾淨工作區誤認為無需核對。候選覆蓋配置、架構、用戶說明和維護/發佈文檔；對照實際 defaults/schema、site/theme/social adapters、CommonFooter、SocialMenu、內容 schema、Astro 集成和 starter source mapping，重點複核本輪發布及隨後恢復社交佔位圖標的影響。

- 五語言指南 1、3 開頭仍寫 0.7.0，但指南 3 已包含 0.8.0 頁腳配置：統一改為配套 0.8.0 starter。歷史升級文章中的版本範圍示例仍正確，不替換。
- 五語言指南 1 原本只寫清空 `social.links`，沒有說明空狀態：補充頂部/頁腳仍顯示 Mastodon、Twitter、GitHub 三個不可點擊佔位圖標，非空時只顯示配置條目。架構參考同步記錄；About 聯繫入口和頁腳技術署名與此列表獨立。未修改組件行為。
- 五語言 README 的 0.5.1 Linux 驗收陳述屬於真實歷史證據，但未反映當前版本：更新為已完成的 0.8.0 驗收，並直接鏈接其發佈記錄。保留 README 結構和命令。
- 頁腳開關默認值、舊 tagline 去重、demo/starter 配置隔離、空郵箱處理與現有架構/視覺/升級說明一致，不再改寫。指南 2 的內容字段、搜索/分享圖構建入口和功能配置說明未發現本次變更引起的偏移。既有發佈流程、元數據規則、代理入口和歷史發佈記錄保持不變。

本輪僅更新說明文字；未修改運行時代碼、配置、依賴或版本。運行文檔元數據檢查和 diff 空白檢查；不重複功能構建或冒稱重跑 Linux/瀏覽器驗收，0.8.0 的測試證據見 [發佈記錄](releases/0.8.0.md)。默認 `suggest:docs` 在沙箱中讀取 Git 子進程失敗，正常權限下重試成功；未將此環境問題改寫為產品缺陷。文檔交付需要提交 main，並按維護流程同步包含 README/指南的 starter；無需發佈 npm。本節記錄的是本地修訂，不表示已推送或部署。

## 2026-09-19 頁腳與演示配置核對（0.8.0）

按配置 schema/defaults → 生成 adapter → CommonFooter → 構建 HTML/瀏覽器逐項核對：`theme.footer.showCredits` 默認 true；false 移除兩條技術署名鏈接，保留年份、站名及自定義 tagline。舊默認 `Built with Astro.` 歸入內置署名防止重複。沒有加入 All rights reserved，沒有修改雨滴、光柱、代碼雨或其他視覺特效。

main 的五語言首頁/About 現在是 demo 專用內容；starter 的 `src/site.config.ts` 經 manifest 的 `starterSourcePath()` 從通用模板生成。同步、偏移檢查和獨立安裝使用同一映射；用戶配置入口不變。About 空郵箱不再輸出無效 mailto，demo 使用項目 GitHub 聯繫入口。

五語言第三篇指南補充同一開關、tagline 邊界、構建年份和升級限制。更新架構、視覺、維護流程、升級說明、包 README、驗收說明及版本記錄；根 README 現有配置入口及指南鏈接仍成立，無需重寫。代理入口、元數據算法和歷史發佈記錄不變。

本地 56 項單元測試、Astro 檢查、lint 與文檔元數據檢查通過；完整 Chromium 回歸 30 項通過，包括五語言頁腳、390px/1440px 佈局和空郵箱。首輪舊 smoke 測試固定尋找郵件鏈接，在 demo 改用 GitHub 後失敗，已改為驗證實際可用的聯繫鏈接。獨立安裝/審計及 en/zh × always/never 構建矩陣通過，新增署名開關與自定義 tagline 輸出斷言，驗證通用配置未帶入 demo 域名。發佈和遠端模板驗收結果見 [0.8.0](releases/0.8.0.md)，不將準備階段視為發佈完成。

## 2026-09-19 GitHub Linux 模板驗收完成

測試設施提交 `fa1764946730ede902be9c59a6f072b47db56d45` 已推送 main。[Template acceptance 運行 35421636489](https://github.com/anglefeint/astro-theme-anglefeint/actions/runs/35421636489) 在 GitHub 託管 Ubuntu runner 上手動啟動，兩組任務最終均為 success：Node 22.23.2 / npm 10.9.8，以及 Node 24.20.0 / pnpm 10.34.5。

- 兩組分別從公開 `#starter` 創建工程，實際安裝主題 0.7.0；各執行全部 14 個消費者腳本入口，各產生 46 條報告記錄。安全審計、命令與參數邊界、兼容範圍內更新、適配器檢測與修復、dev/preview 路由檢查均通過；`check:workspace-link` 在消費者環境仍明確記為不適用。
- 兩組的默認及修改配置瀏覽器驗收均通過，覆蓋語言、首頁數量、分頁、功能開關、域名，以及音樂按需加載/播放和移動端展開。Node 22 任務另外執行主工程完整 Chromium 回歸：28 項通過；Node 24 任務按工作流設計跳過這套重複回歸，但執行自己的模板瀏覽器驗收。
- GitHub 保存命令日誌、報告和截圖，artifact 保留 14 天；兩組 artifact 已下載至本地忽略目錄 `acceptance-results/linux-35421636489/` 核對。此為新執行結果，不復用 0.5.1 舊測試；未修改主題運行時或發佈 npm，未同步 starter。
- main 推送後複查線上演示站，五語言各 14 篇文章、各兩頁列表、共 70 篇文章的響應與標題匹配 main。沒有讀取 Cloudflare 後臺活動版本 ID，故僅證明實際訪問的文章庫正常，不據此聲稱後臺部署設置或活動提交已核實。

下方本地驗收段落中的“Linux 尚未運行 / 未提交”描述是當時狀態，由本節記錄後續交付結果。平臺範圍仍限於實際運行的 Windows、Linux 和 Chromium，不擴大為全部瀏覽器或第三方服務保證。

## 2026-09-19 公開模板命令與配置全鏈路驗收

基準為 main `6c2eab3e39c3434fea0e42422b5ccc1d28058152`、公開 starter `2ede26646f9675c5c10358c5412c579b233ed73f`、npm 主題 0.7.0。本輪在 Windows / Node 24.14.1 本地執行；新增 Linux 手動工作流尚未推送或運行，不以本地結果代替 Linux 驗收。

- `npm run check` 通過：56 項單元測試、165 個 Astro 文件零錯誤/警告、106 頁構建及文檔、字體、適配器、CLI、scaffold 等檢查。`check:installed -- --build --audit` 通過獨立安裝、CLI/適配器、en/zh × 首頁前綴矩陣及功能開關構建；審計零已知漏洞。
- Chromium 完整回歸最終 28 項通過，包含桌面與窄屏、搜索、目錄、複製、圖片預覽、標籤、About 和 reduced-motion。初次運行的四個失敗來自兩類測試問題：不存在結果的測試詞包含真實可匹配的 `no`，以及動畫時鐘暫停時間可能早於安裝時間；只修正測試，不修改搜索或動效實現。E2E 預期配置生成器同步使用實際域名解析器，修改後另跑四項 smoke 測試通過。
- 新增 `check:template` 從公開 GitHub starter 創建臨時工程，驗證 npm 註冊表安裝，執行全部 14 個消費者腳本入口。覆蓋文章語言參數及優先級、五類頁面和嵌套路由、重複/非法輸入保護、適配器偏移檢測與修復、兼容範圍內更新、dev/preview HTTP 與瀏覽器交互。消費者 `check:workspace-link` 按設計跳過，明確標註不適用。
- 最終 npm 11.11.0 與 pnpm 10.34.5 兩輪均通過，各有 46 條報告記錄（不是 46 個獨立測試用例）、14 個腳本入口、零已知漏洞；報告分別保存於本地忽略目錄 `acceptance-results/template-npm-1789791917758/` 和 `acceptance-results/template-pnpm-1789791972522/`。兩輪成功工程及開發測試期間保留的三個失敗工程均已清理。最終 lint 與 50 份文檔元數據檢查通過。
- 修改臨時工程配置後驗證啟用語言及顯示名、首頁介紹和文章數量、分頁、關閉 About/搜索/標籤/目錄、`.env` 域名在頁面/RSS/sitemap 生效，以及音樂不預加載、點擊播放和移動端展開。音樂使用臨時生成的靜音 WAV，不加入主題示例資源。未測試真實 Giscus 提交、所有音頻格式、Firefox/Safari 或託管平臺部署。
- 新增維護者驗收指南與僅手動觸發的 GitHub Linux 矩陣，保存命令日誌、報告、截圖及失敗 trace；成功後自動刪除臨時工程。驗收腳本開發期間修正了日誌目錄與 Playwright 清理衝突、選擇器和狀態斷言錯誤；失敗報告保留，不將其記為產品缺陷或通過結果。

文檔按實現沉澱：五語 README 僅補充 Bash/POSIX 環境變量語法邊界與同名頁面示例五選一；維護流程鏈接 [模板驗收指南](TEMPLATE_ACCEPTANCE.md)。架構、視覺、發佈算法、歷史版本記錄和教程功能說明無需隨測試設施重寫。本輪沒有修改包內運行時、依賴版本或真實站點配置，無需發佈 npm；當前測試設施與文檔改動尚未提交推送。

## 2026-09-19 文章與域名修復交付驗收

- 修復提交 `b5634d6d8b3106d8c6b8d19a31b0d47783c0f376` 已推送 main；生成的 starter `2ede26646f9675c5c10358c5412c579b233ed73f` 已推送並讀回遠程確認。`maintainer:sync-starter:check` 同步後無偏移。本次沒有 npm 包代碼改動，未發佈 npm、未新建版本標籤或 GitHub Release；註冊表仍為 0.7.0。
- 文檔工作流重新檢查當前修改，責任文檔保持代碼到配置、路由和文章的對應關係。主分支推送鉤子的完整 `check` 通過。`check:installed -- --build --audit` 通過獨立安裝、CLI/遷移/適配器、en/zh × always/never 構建矩陣，以及搜索/標籤關閉和音樂開啟場景。main、隔離安裝、同步後的 starter 和公開模板安裝均審計零已知漏洞。
- 使用公開 `npm create astro@latest -- --template anglefeint/astro-theme-anglefeint#starter` 新建臨時工程，確認全部 15 篇教程、Astro 配置及域名解析腳本與 main 一致。通過新建文章、重複創建保護、新建 AI 頁面、doctor（包含 check/build）、dev 與 preview HTTP 驗收。五語教程、系列鏈接、RSS、搜索產物和 1200×630 分享圖檢查通過。
- 公開模板構建設置 `PUBLIC_SITE_URL=https://remote-accept.example` 後，五語言首頁 canonical、RSS 及 sitemap 均使用測試域名。測試服務器已停止，臨時工程已清理；原本的本地 4323 開發服務已恢復。
- Cloudflare 對 main `b5634d6` 的 Workers Builds 檢查成功；starter `2ede266` 當時沒有 GitHub check run。用戶此前已確認修改分支部署設置，本輪未直接讀取 Cloudflare 後臺設置或生產活動版本 ID，不以 check run 代替這些證據。starter 推送後實測生產站：五語言各 14 篇、各 2 頁列表，70 篇舊/新文章均 HTTP 200、標題與 main 一致；新版域名教程內容已經上線。後續僅推送本驗收記錄和升級說明，不改變運行時或文章庫存。

## 2026-09-19 多語言文章逐項核對與站點域名修復（審閱時本地未發佈）

基準：main `8578ad61a2c03b33bab1ee952c655998563dadcb`，五種語言各 14 篇，共 70 篇。重點檢查 15 篇使用指南的命令、配置片段、默認值、關閉狀態、路由和升級邊界；同時複核舊文章的視覺及架構描述。舊敘事文章篇幅不完全相同，不把設計理念視為功能保證。本輪不刪除文章，不改變 slug 和 `pubDate`，25 篇修訂文章的 `updatedDate` 更新為 2026-09-19。

| 文章 / 事項                                                | 對照的實際實現                                                                                                                                                       | 處理                                                                                                    |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 三篇使用指南的安裝、配置、語言和創建命令                   | `package.json`、`scripts/starter-package.mjs`、`src/site.config.schema.ts`、defaults/runtime、`packages/theme/src/cli-new-post.mjs`、`cli-new-page.mjs`、`scaffold/` | 45 個 TS 示例通過真實類型及默認值/歸一化邏輯驗證；保留現有命令與翻譯結構                                |
| `how-upgrade-works` 五語                                   | npm 版本範圍及 starter 文件所有權、`UPGRADING.md`                                                                                                                    | 命令改為可複製代碼塊，補充 `npm update` 不跨聲明範圍；保留 starter 文件不隨包更新的邊界                 |
| `route-visual-system-design` 五語                          | `src/pages/index.astro`、`src/pages/[lang]/index.astro`、`src/i18n/config.ts`、`CyberAtmosphere.astro`                                                               | 修正默認首頁地址，說明 `i18n.routing.defaultLocalePrefix` 隻影響默認語言首頁，以及 About 和標籤頁面條件 |
| 使用指南 2 五語                                            | `src/utils/metrics.ts`、`src/pages/[lang]/blog/[...slug].astro`                                                                                                      | 說明指標是估算或 frontmatter 覆蓋值，不是 AI 服務實測數據                                               |
| 使用指南 3 五語                                            | 音樂 core/controller/storage、`MusicDeck.astro`                                                                                                                      | 區分打開頁面不自動播放與曲目結束後自動切歌、循環回第一首；保留跨頁暫停與同標籤頁恢復說明                |
| 搜索、目錄、標籤、圖片預覽、代碼複製、分享圖、評論和 About | 包內 search/social-image 集成、BlogPost、相關組件/腳本/工具，starter 路由和配置適配器                                                                                | 默認值、單篇覆蓋、構建時生成、瀏覽器交互及手動圖片優先級等說明與代碼相符，未因此修改功能                |
| 使用指南 1 五語的環境變量說明                              | `astro.config.mjs` → `src/config/site.ts` → `BaseHead.astro` / RSS / sitemap / robots                                                                                | 發現實際代碼缺陷，先報告並取得用戶允許，再修復；補充五語操作與 starter 升級邊界                         |

缺陷證據：修復前以進程環境變量 `PUBLIC_SITE_URL=https://audit-public-site.example` 進行真實隔離構建，首頁 canonical 和 sitemap 仍指向 `https://example.com`。配置求值階段沒有正常取得 `import.meta.env`，而頁面優先使用已確定的 `Astro.site`。修復在 starter 的 `astro.config.mjs` 調用 `scripts/resolve-site-url.mjs`，使用 Vite 的 `loadEnv`，支持項目 dotenv、CLI mode 和進程變量優先級；新增腳本已加入 starter manifest，Vite 聲明為直接構建依賴，鎖文件未升級其他依賴。包內運行時沒有改動。

本輪新跑的驗證：

- `npm run check` 通過：文檔、workspace 鏈接、字體、適配器、打包 CLI、56 項單元測試、scaffold、164 個 Astro 文件檢查（零錯誤/警告）及完整構建、五語言 About 配置驗證。
- `npm run lint` 通過；45 個教程 TS 配置示例、YAML、封面路徑、45 個系列鏈接及五語章節/示例順序驗證通過。15 個構建後教程的 HTML、目錄錨點、分享圖與五語言搜索索引檢查通過。
- 分別用進程環境變量和臨時 `.env.<mode>` 文件做真實隔離構建；每次遍歷 106 個 HTML 頁面的 canonical 和存在的 `og:image`，並檢查五語 RSS、兩個 sitemap 文件和 robots sitemap 地址，全部使用各自的測試域名。測試文件及隔離構建產物已清理。
- 依賴鎖文件更新審計：零已知漏洞。本輪沒有重新執行所有用戶 CLI 的雲端驗收或播放器瀏覽器交互測試，不以歷史結果冒充新測試。

文檔流程：`suggest:docs` 產生廣泛的架構、SEO、工作流候選；實際更新文章、ARCHITECTURE、UPGRADING 和本記錄。README 的環境變量說明由代碼修復實現，無需重寫；視覺規範、發佈算法、代理入口和歷史發佈記錄無需改動。當前修復僅在本地，未 commit/push、未同步公開 starter；主題包仍為 0.7.0，無需為本次 starter/文章修復發佈 npm。後續交付須按既有流程提交 main，再生成並驗證 starter。

## 2026-09-19 教程交付與演示站部署複核

核對 main `774921e` 與其前序 `c32416e`、starter `d9ee86b` 與其前序 `6d83be7`：main 的 70 篇文章（每語言 14 篇）未刪除，本次僅重寫五語言的三篇教程。starter 在更新前後都只有 20 篇（每語言四篇），對應 [starter 內容清單](../scripts/starter-manifest.mjs) 中的歡迎文章及三篇指南。該清單不代表演示站完整文章庫。

此前教程交付驗證通過：45 段 TypeScript 示例按實際配置類型、默認合併及歸一化函數檢查；15 篇構建頁面及系列鏈接驗證；main 推送檢查、隔離 starter 構建/審計、公開模板安裝和 CLI/doctor/dev/preview 驗收通過，審計為 0 個已知漏洞。這些是前一輪交付證據，不算本輪重新執行，也不能證明生產演示站內容完整。

隨後複查線上 `/en/blog/` 僅列四篇，`/en/blog/2/`、`/en/blog/hello-world/` 和 `/en/blog/neon-archive-blog-list/` 返回 404。GitHub 上 Cloudflare 檢查顯示 main `774921e` 於 2026-09-18 15:32:30 UTC 構建成功，starter `d9ee86b` 於 16:26:29 UTC 構建成功。線上內容與 starter 一致，且後者構建更晚，指向演示站被 starter 內容替換；僅憑檢查記錄不能確定後臺具體部署命令或活動版本。最初把“教程可訪問”當成整體上線成功，遺漏了最後一次推送後的完整文章庫複查。

用戶於 2026-09-19 告知已在 Cloudflare 修改設置；此處記錄為用戶報告，不聲稱代理已讀取並確認後臺設置。本輪補充 [維護者部署規則](MAINTAINER_WORKFLOW.md#production-demo-deployment)，並在 AI 工作流、分支政策和包發佈流程中接入：生產站只部署 main，starter 分發與演示站驗收分開，最後一次推送後必須複查舊文章、各語言與分頁。修復部署來源不需要恢復未刪除的文件或發佈 npm。

文檔工作流以發佈/AI 工作流路徑為輸入，直接候選包含維護流程、分支政策、審計記錄和代理入口，傳播候選包含 README/升級說明及歷史發佈記錄。本輪只修改五份負責維護流程的文檔；README 和五語教程的用戶功能說明、運行時架構/視覺說明、元數據與文檔同步算法無需改變，歷史版本記錄保持歷史事實。代理入口已指向 AI 工作流，無需重複整套部署規則。這五份文檔不在 starter 分發清單內，因此本輪只提交 main，不需要同步 starter 或創建 npm/GitHub 新版本。

本記錄寫於恢復部署之前，不預先聲稱線上已恢復。文檔提交推送 main 後，需按完整文章庫進行線上驗收並報告實際結果。

## 2026-09-18 Optional music release review

Reviewed the music feature changes against `1119b63`, following config/schema/defaults → adapter/normalizer → conditional mount → controller/core/storage → CSS and installed output. The site now inherits `music.enabled: false` and an empty playlist; the local demonstration MP3 has been removed. Five-language README examples describe the actual public-path/HTTPS inputs, lazy audio loading and navigation/resume limitation. Architecture records source/test links; Visual Systems records lower-left placement, desktop session preference, mobile compact entry and return-to-top avoidance. UPGRADING and the package README explicitly require the matching starter configuration files.

`suggest:docs` returned broad direct candidates and no propagated-only candidates. Updated responsible configuration, architecture, visual, upgrade and release documents. Agent entrypoints, metadata/doc-sync/release algorithms, existing CLI commands, routing/SEO and theme-listing claims need no change for this optional feature; historical release evidence remains historical. Added an explicit `utils/music` package export and installed-starter enabled/disabled checks to cover the npm resolution boundary. Validation and delivery results are recorded in [0.7.0](releases/0.7.0.md), without treating earlier runs as new release evidence.

## 2026-09-16 Current package and command acceptance

本輪基準為 main `64abb51c562bad55c983d82cced3e60c9af0a974`，主題包為 0.5.1。以當前實現為準審閱，不按歷史文檔修改運行時。

- 已運行 `suggest:docs`，顯式輸入 defaults、包 i18n、兩個 CLI、搜索及分享圖集成路徑。直接候選包括五語 README、包 README、UPGRADING、ARCHITECTURE；傳播候選包括工作流、發佈記錄和元數據說明。候選僅用於定位責任文檔。
- 核對 defaults → theme adapter → `astro.config.mjs` → `BlogPost.astro`、TOC/tag utilities、圖片預覽腳本與 `CyberAtmosphere.astro`。搜索、目錄、標籤、分享圖的默認開關，圖片預覽源，標籤特效以及語言名稱說明與當前實現一致；保留架構和視覺說明。
- 五語 README 的包管理器驗收說明停留在 0.3.0；更新為本輪 0.5.1 Linux 驗證範圍。包 README 的裸 CLI 示例改用 `npx`，避免讓用戶誤以為本地安裝會自動加入普通終端 PATH。
- 五語 `how-upgrade-works.md` 示例遺漏 starter 文件不會隨 npm 更新的邊界；補充與 CLI/包發佈邊界一致的遷移說明。UPGRADING 已正確說明該邊界，保留。
- 修正 0.5.1 發佈記錄中被寫成代碼塊標籤語句的配置片段，給出有效的 `defineThemeConfig({...})` 對象示例。原發布時僅 npm、無瀏覽器目視驗收的歷史記錄保留，並鏈接後續證據。
- AGENTS、AI_WORKFLOW、DOC_SYNC_WORKFLOW 和元數據規則無需因驗收新增而改變；其他歷史版本不改寫為當前狀態。獨立雲端腳本尚未合入 main，不能把它描述為 main 的自動發佈門禁。

### 後續驗收證據（複用已完成運行，本輪未重跑）

- [文檔命令驗收](https://github.com/anglefeint/astro-theme-anglefeint/actions/runs/35074441939)：Linux npm + Node 22.23.2、pnpm 10.34.5 + Node 24.20.0 均成功，主題解析為 0.5.1，依賴審計零已知漏洞。
- [固定版本的腳本](https://github.com/anglefeint/astro-theme-anglefeint/blob/826a6a4a62571a42c63ad5127b181943b47ef410/tools/documented-commands.mjs) 覆蓋 starter 14 個腳本入口；文章默認語言、顯式參數、環境變量和優先級；五種頁面模板與五語路由；幫助、npx/本地 bin；重複創建保護和非法輸入；adapter 偏移檢測及修復；開發和預覽的 HTTP 檢查。
- `check:workspace-link` 在消費者工程中按設計跳過；不計為 workspace 鏈接驗證。pnpm 跳過 esbuild 安裝腳本的提示未阻斷本輪 Linux 檢查和構建。
- 包更新僅驗證當前 starter 結構下 0.5.0 → 0.5.1、配置與文章保持不變，不證明任意歷史 starter 可原地升級。創建模板使用非交互參數，未測試交互式安裝嚮導。裸 bin 通過本地可執行路徑測試，不代表全局 PATH 可直接調用。
- [Chromium 回歸](https://github.com/anglefeint/astro-theme-anglefeint/actions/runs/35074441897) 在 Node 22/24 均通過：語言切換、目錄鏈接數、複製與剪貼板、圖片打開/Escape、分享圖、preview 搜索和標籤。390px 僅為首頁語言選擇器窄屏檢查，不是真機手機測試；未覆蓋 Firefox/Safari。
- 沒有修改主題運行時，也沒有重新發布 npm。本文記錄源碼審閱與驗收證據，不宣稱所有參數組合、設備和歷史升級路徑已覆蓋。

## 2026-09-16 分享圖與語言選擇器核對

輸入為 `ad02a06c6d60bcb37dd69525fcd1e9a201ec1cff` 之後的工作區變更：分享圖生成器、字體資產、構建集成、文章 schema、head 傳遞鏈、配置與 adapter、相關測試，以及上一輪語言選擇器單層邊框調整。文檔工具的嵌套 node_modules 排除也在核對範圍。

按 `suggest:docs` 的候選核對實際源碼。已更新五種語言 README、包 README、UPGRADING、CHANGELOG、項目地圖、ARCHITECTURE、VISUAL_SYSTEMS、PACKAGING_WORKFLOW、THEME_SUBMISSION_CHECKLIST 和 DOC_SYNC_WORKFLOW。架構的分享圖章節記錄代碼到測試的對應關係。明確使用完整本地 Noto 字體（約 16.4 MB）、無需構建聯網取字體、手動圖優先、關閉回退、長標題限制和 package/starter 共同遷移要求。

AGENTS、工具入口、通用發佈/元數據規則沒有因本功能改變，保留；歷史 release 文件保持歷史事實；ASTRO_THEME_LISTING 暫不增加尚未發佈的功能賣點。README 的 Astro 6.1.3 徽章與當前 Astro 7.3.2 依賴不一致，一併修正。

複用本次開發中已完成的驗證：50 項測試、24 項瀏覽器測試、154 個 Astro 文件檢查、主工程構建、獨立已安裝主題的五組構建配置與審計通過；之後專項測試再次通過，打包預覽確認包含字體與許可證，主工程審計為零已知漏洞。本輪另執行文檔校驗和推送 hook 要求的完整工程檢查，實際結果以命令輸出為準。

本次用戶要求文檔同步並推送源碼，因此僅交付 main，按維護流程允許的已記錄原因暫緩完整發布：CHANGELOG 標為 Unreleased，版本仍為 0.4.0，不執行 npm 發佈、starter 同步、tag 或 GitHub Release。正式分發仍須版本升級及完整安全發佈流程；不能將本次源碼推送稱為發佈完成。

這是一次審閱快照，不是持續自動運行的審計結果。當前功能入口由 [架構對應表](ARCHITECTURE.md#code-to-documentation-map) 維護，中文總覽見 [項目地圖](../anglefeint.md)。後續代碼變化不能據此直接聲稱文檔仍然一致。

## 輸入與方法

- 審閱開始時源碼為 `3ece7ed202191a01d6488295f71cd5dcf0fc00eb`，main 工作區乾淨。
- 回顧範圍為 `f8dbdea..3ece7ed`，覆蓋目錄、Pagefind、標籤、複製、圖片預覽、閱讀狀態佈局和 0.3.0 發佈；同時核對變更涉及的既有配置、路由、SEO、CLI 與 starter 邊界。
- 通過 `git diff --name-only f8dbdea..HEAD` 獲得路徑，顯式傳給 `scripts/suggest-doc-updates.mjs --json`。也讀取了 `git log`：臨時圖片文章先添加後刪除，在最終淨差異中可能不可見。
- helper 直接命中原有 43 份維護文檔，傳播命中 0，元數據讀取錯誤 0。廣泛命中只是審閱候選，不代表 43 份都需要改寫。
- 對照代碼中的配置默認值、collection schema、adapter、頁面路由、構建集成、組件 DOM、客戶端腳本、CSS 和測試斷言。沒有為了符合舊文檔而修改運行時。

## 發現與修正

| 文檔偏移或遺漏 | 代碼/證據 | 本次處理 |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --- | --------------------------------------------------------------- |
| 項目地圖仍稱版本為 0.2.11，並把 TOC、copy 當作未來建議 | [包版本與導出](../packages/theme/package.json)、[文章初始化](../packages/theme/src/scripts/blogpost-effects.js)、[0.3.0 交付記錄](releases/0.3.0.md) | 重寫當前功能地圖，用鏈接承載發佈快照，不把歷史建議寫成當前狀態 |
| 文檔 helper 被容易誤解為內容同步或正確性驗證 | [建議腳本](../scripts/suggest-doc-updates.mjs)、[元數據校驗器](../scripts/validate-doc-metadata.mjs) | 明確僅推薦候選/校驗元數據，增加已提交代碼的顯式輸入與人工語義核對步驟 |
| 搜索只寫成文章頁說明，複製/圖片說明混在標籤末尾 | [共享 Header](../packages/theme/src/components/shared/CommonHeader.astro)、[BlogPost](../packages/theme/src/layouts/BlogPost.astro) | 按全站搜索、文章目錄、標籤、複製、圖片、閱讀反饋整理章節 |
| 配置/路由/包邊界缺乏可追蹤入口 | [默認值](../src/site.config.defaults.ts)、[adapter 模板](../scripts/adapter-templates/src/config/theme.ts)、[manifest](../scripts/starter-manifest.mjs) | 新增代碼→文檔→既有測試表；說明 npm 更新不會創建 starter 路由和搜索註冊 |
| 標籤目錄訪問、排序/編碼、空狀態和語言切換邊界不完整 | [標籤工具](../packages/theme/src/utils/tags.ts)、[目錄](../packages/theme/src/routes/[lang]/tags/index.astro)、[分頁路由](../packages/theme/src/routes/[lang]/tags/[tag]/[...page].astro) | 記錄直接訪問 URL、大小寫、編碼、排序、空語言、禁用路由及跳轉第一頁規則 |
| 總覽把所有頁面的語言導航與 hreflang 視為相同 | 標籤路由傳遞 `includeAlternateLinks=false`；[BaseHead](../packages/theme/src/components/BaseHead.astro) | 明確標籤頁保留 canonical/語言導航但不輸出 hreflang |
| “點擊放大”可能被理解為自動獲取高清原圖或完整圖庫 | [圖片預覽腳本](../packages/theme/src/scripts/blogpost/image-preview.js) | 記錄 `currentSrc` 或 `src`、排除 hero/鏈接/按鈕圖片、初始化範圍、無圖庫/手勢/獨立開關 |
| 滾動提示容易被當作內容加載狀態 | [閱讀進度腳本](../packages/theme/src/scripts/blogpost/read-progress.js)、[樣式](../packages/theme/src/styles/blog-post.css) | 說明依據文檔滾動距離和階段閾值計算，與加載無關；位置不依賴 TOC 開關 |
| README 暗示本次 pnpm 驗收已執行 | [0.3.0 驗證記錄](releases/0.3.0.md#known-limitations) | 五種語言一致註明本次僅驗收 npm，未複驗 pnpm/yarn/bun |
| 升級說明中的“正常 starter 發佈流程”可能誤導用戶運行維護工具 | [同步工具](../tools/maintainer/sync-starter.mjs)操作上游 main/starter 分支 | 用戶遷移與維護者分發流程明確分開 |

## 文檔處置

更新原有 18 份文檔，並新增本記錄：

- `AGENTS.md`、`docs/AI_WORKFLOW.md`、`docs/DOC_SYNC_WORKFLOW.md`、`docs/DOC_METADATA_SPEC.md`：代碼優先、工具邊界、已提交變化的核對流程。
- `anglefeint.md`、`docs/ARCHITECTURE.md`、`docs/VISUAL_SYSTEMS.md`：當前工程地圖、實現邊界、源碼與測試對應點。
- 五種語言的 `README*.md`、`packages/theme/README.md`：功能入口、複製/圖片獨立章節、使用邊界與驗證範圍。
- `UPGRADING.md`、`docs/PACKAGING_WORKFLOW.md`：package/starter 分工與遷移邊界。
- `ASTRO_THEME_LISTING.md`、`docs/THEME_SUBMISSION_CHECKLIST.md`：已實現功能摘要及相應人工驗收點。
- `CONTRIBUTING.md`：貢獻步驟接入現有文檔工作流。

第一輪以下 25 份候選保留原文；第二輪又修正了其中的 MAINTAINER_WORKFLOW 和 PACKAGE_RELEASE，見後面的複核記錄：

- `CLAUDE.md`、`.cursor/rules/00-repo.mdc`：已指向中立入口與規範，不復制新的獨立規則。
- `docs/BRANCH_POLICY.md`、`docs/MAINTAINER_WORKFLOW.md`、`docs/PACKAGE_RELEASE.md`：本輪沒有修改分支同步或發佈腳本；當前運行順序與剛完成的發佈證據一致。
- `CHANGELOG.md`：已有本輪用戶功能，不把純文檔整理包裝成新功能或新版本。
- `docs/releases/` 的 19 份記錄（含索引）：保留歷史發佈事實。0.3.0 的 npm/starter 源碼、遠程驗收、測試修正與依賴告警已經記錄；本輪沒有新增發佈證據。

sidecar 元數據繼續複用，職責和關聯路徑沒有變化。普通博客內容不屬於維護文檔元數據檢查範圍；本輪僅核對其 tags 和測試關鍵詞等輸入，沒有重寫教程或重新引入已刪除的圖片文章。

## 驗證與交付邊界

本輪驗證僅針對文檔：`npm run check:docs` 掃描 44 份維護文檔通過；19 份本輪修改/新增文檔的 142 個本地鏈接及對應章節錨點已驗證存在。Prettier 對本輪全部文檔的檢查和 `git diff --check` 均通過。最終 helper 複查直接命中 44 份、傳播命中 0、元數據錯誤 0。運行時代碼和配置未變化，因此不重複執行構建和瀏覽器驗收。

上一輪的 46 項單元/集成測試、24 項瀏覽器測試和遠程模板驗收是 [0.3.0 的歷史證據](releases/0.3.0.md)，不算本輪重新執行。依賴安全告警仍未修復，也沒有因文檔更新而變成通過。

上述文檔審計階段只更新 main 工作區中的文檔，不修改功能代碼、包版本或已發佈標籤。README 屬於 starter 管理文件，包 README 也已存在於已發佈 tarball 中：本地修正文檔不會自動更新遠程 starter 或 npm 頁面。分發變更按已有維護流程另行交付，本記錄不聲稱已同步遠端。

## 第二輪細查

再次核對上一輪新增文字以及既有運行時、維護文檔，補充修正：

| 偏移                                                                                   | 實現依據                                                                      | 修正                                                                                          |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| CSS 被描述為 CSS Modules，以及不存在的 `base/layout/components/states/responsive` 分層 | `packages/theme/src/styles/theme-ai.css`、`about-page.css` 只有普通 `@import` | 列出兩個入口各自真實導入順序，明確無 `@layer` 和 `.module.css` 隔離                           |
| 標籤歸檔被概括為擁有博客全部特效                                                       | CyberShell 沒有雨滴/塵埃節點；只有博客列表路由引用 `cyber-rain-dust.js`       | 區分共享 CSS 氛圍和頁面專屬腳本                                                               |
| Red Queen 保證每段動畫完整播放一遍；延遲被說成從 load 後開始                           | `red-queen-tv.js` 的 decoder/fallback 兩條路徑和 `queueAutoPlay()`            | fallback 按 hold 時間展示；delay/load/idle 是獨立門檻                                         |
| 首頁重定向沒有說明靜態實現                                                             | 兩個首頁路由輸出 meta refresh                                                 | 明確不是主題服務端 301/302                                                                    |
| 新語言 CLI 參數易被理解為同時開通路由                                                  | `resolveLocales()` 與 `ENABLED_LOCALES` 路由生成分別處理                      | 五語 README、包說明和總覽補充“只生成文件，配置另行啟用”                                       |
| README 把 `.env` 當作必須步驟                                                          | site adapter 優先環境變量，然後回退 `THEME_CONFIG.site`                       | 五語改為可選覆蓋方式                                                                          |
| fallback 配置被誤解為無需 alias 的自動降級                                             | 包組件仍導入 `@anglefeint/site-config/*` 等別名                               | 明確手工集成必須設置別名                                                                      |
| Class B 流程遺漏提交；任意 package 目錄變化被視為必須發佈                              | sync 讀取 Git main、檢查乾淨工作區；npm 腳本不分類變更                        | 補齊提交步驟，文檔更新和運行時變更區別處理                                                    |
| npm 腳本保障範圍描述不足                                                               | `release-npm.mjs`、`verify-published-package.mjs`                             | 明確不檢查 Git 分支/乾淨狀態/推送/CI；說明 skip 參數、發佈來源及下載驗證不比對源碼 SHA 的邊界 |

累計修改原有 20 份文檔，新增本記錄；保留 23 份歷史或無需改變的候選。此次仍未改動運行時代碼和發佈腳本，發佈事實記錄保持原樣。上一節的 142 個鏈接是第一輪檢查結果，不代表第二輪自動複用為新的檢查結果。

第二輪重新檢查結果：`check:docs` 掃描 44 份維護文檔通過；累計 21 份修改/新增文檔的 142 個本地文件鏈接及章節錨點重新驗證通過；Prettier 和 `git diff --check` 通過。這裡的“通過”限於這些檢查和上表所列語義核對，不保證未覆蓋的所有行為都已驗證，也不改變尚未提交、推送和分發的狀態。

## 審計後的標籤視覺調整

用戶隨後授權保留光柱、雨滴和閃爍並調整標籤背景。當前工作區新增 [CyberAtmosphere](../packages/theme/src/components/CyberAtmosphere.astro)，讓博客列表與兩個標籤路由共用雨滴/塵埃初始化，標籤使用冰藍/淡紫配色和較慢掃光，並遵循減少動態效果設置。上表“只有博客列表掛載雨滴”的結論屬於 `3ece7ed` 審計基線，已被這次代碼調整替代；當前行為已同步到視覺系統、架構和工程總覽。組件加入 starter 清單，尚未提交或分發。

## 2026-09-14 本地依賴安全升級

針對 [Astro AVIF 公告](https://github.com/withastro/astro/security/advisories/GHSA-26w7-cxv4-gfx2)，用戶授權升級依賴。工作區使用 Astro 7.3.2、Sharp 0.35.4、MDX 8.0.1、RSS 4.0.19、sitemap 3.7.4，更新檢查工具、Wrangler 和鎖文件中的相關間接依賴。主題 peer 改為 `^7.3.2`；Astro 配置顯式保留 `compressHTML: true`。Playwright 為其預覽子進程設置 `ASTRO_PREVIEW_BACKGROUND=1`，避免 Astro 在代理環境下自動分離進程，保證測試工具能夠管理服務器生命週期。

獨立 `npm audit --json` 確認主工作區為 0 個已知漏洞；`check:installed -- --audit` 確認按新依賴生成的獨立 starter 為 0 個已知漏洞。完整工程檢查、46 項單元/集成測試、lint、24 項瀏覽器測試和獨立 starter 的五組構建配置通過。另用程序生成的正常 AVIF 在 Sharp 0.35.4/libheif 1.23.2 下完成解碼、縮放和 PNG 輸出檢查。這是版本和正常功能驗證，不是惡意樣本利用復現，也不是絕對安全保證。

上述檢查完成時本地修復尚未提交、推送或發佈。其後用戶授權完整發布，實際分發和遠程驗收記錄見 [0.4.0](releases/0.4.0.md)。0.3.0 的歷史發佈記錄保持原樣；舊用戶工程仍需主動遷移，不能將新 starter 的審計結果套用到舊安裝。

## 2026-10-18 Cypherpunk Lab and component-lifetime review

Baseline: `1c36178` plus the current uncommitted runtime, styles, nine-language README/tutorial and shared-component changes. `suggest:docs` directly selected the maintained set through overlapping architecture/script/package domains and reported no propagated candidates or metadata errors. This broad selection was reviewed, not treated as a request to rewrite historical documents.

The review traced Decoder address guidance through `i18n/decoder.ts`, `DecoderWorkbench.astro` and `decoder/controller.js`; background composition through `shared/NetworkBackdrop.astro`, `effects/network-background-entry.js`, `effects/network-background.js` and the owned stylesheet; music through `MusicDeck.astro`, its emitted bootstrap/mount assets and unchanged core/storage; windows through `WindowShell.astro`, its owned stylesheet and `window-controller.js`. Home/About/Article page entries were checked against the effect-scope, signal-preview, title-reveal and article-module lifetimes. The current starter manifest already owns the changed public tutorials and READMEs; newly extracted package files are covered by directory packaging, not copied into starter.

Updated Architecture, Visual Systems and the project overview with the actual component/resource boundaries; removed a stale static-network/no-animation-loop claim. Nine public READMEs retain a concise design tribute, while nine starter guides explain the privacy/freedom motivation and link the original manifesto. Upgrade, configuration, CLI, route and SEO contracts remain unchanged, so no adapter/config/command migration text was added. Agent entrypoints, metadata rules, release policy, submission documents and historical release records retain their existing responsibilities and facts. The new changelog and release ledger record this delivery separately.

Root TypeScript discovery now excludes ignored `acceptance-results/` copies, matching their non-source role. The full default check continues to inspect maintained source and generated types; no release gate or audit was removed. Fresh main checks passed 126 tests, zero Astro errors/warnings, 199 built pages and nine About runtime payloads. Final package, installed matrix, registry, starter, remote-template and hosting evidence will be recorded in [0.19.0](releases/0.19.0.md), with actual limitations rather than assumed results. Audit logs remain ignored and contain no intentionally published private identity values.

Release preparation additionally found that starter drift checks used `process.exit(1)` inside the session, bypassing final cleanup. The maintainer entry now sets `process.exitCode` and returns; a real drift invocation preserves failure status and releases the lock. Updated the maintainer runbook and 0.19.0 ledger; package behavior and check coverage are unchanged.

## 2026-10-18 Post-release documentation closeout

Reviewed the committed range `1c36178..84d18f1`, rather than treating a clean worktree as evidence that no documentation review was needed. The helper received every changed path in that range, directly selected the maintained documentation set through overlapping script/architecture/package domains, and reported no propagated candidates. Disposition: 78 direct candidates, 0 propagated; 2 audit/release records updated, 76 retained after responsibility review; metadata errors: 0. The earlier pre-release review above remains a record of that stage; delivery is now complete in [0.19.0](releases/0.19.0.md).

Rechecked the implemented boundaries against Architecture, Visual Systems, the project overview, nine-language README/tutorials and Template Acceptance: standalone SVG background, owned window styles/slots, single-session music mount, optional initialization/cleanup isolation and article resource disposal remain consistent. No configuration, adapter, CLI, route or SEO changes require further user-guide edits. Historical releases, agent entrypoints, metadata specification, contribution/submission material and packaging contracts retain their existing responsibilities and facts.

Rechecked `scripts/release-npm.mjs`, the maintainer entry and `tsconfig.json` against AI Workflow, Maintainer Workflow and Package Release. Routine publication now uses one formal release invocation with all default gates; dry-run remains optional diagnostics. The drift-check exit still returns failure while releasing its session lock. Ignored audit copies are excluded from main source discovery, while the maintainer guidance keeps scratch projects out of starter source checks. These are descriptions of existing code; this review does not alter runtime or checks.

Completed the 0.19.0 ledger with the final documentation SHA, successful Workers Build and post-final-push live evidence. Existing release acceptance results are reused as historical evidence, not presented as newly rerun tests. This pass validates documentation metadata, formatting, links and diff hygiene; the unchanged pre-push hook independently runs its required full main check. Only internal audit/release documentation changes, so no npm publication, version bump or starter sync is required. Local evidence stays ignored, and no private identity values are copied into the documentation.
