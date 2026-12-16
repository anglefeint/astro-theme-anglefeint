---
doc_id: code_doc_audit
doc_role: reference
doc_purpose: Dated evidence and dispositions for code-first documentation audits and subsequent feature changes.
doc_scope: [docs, architecture, config, routing, visual-system, validation]
update_triggers:
  [doc-process-change, architecture-change, config-change, routing-change, script-change]
source_of_truth: false
audience: [agent, maintainer]
depends_on: [docs/DOC_SYNC_WORKFLOW.md, docs/ARCHITECTURE.md, docs/VISUAL_SYSTEMS.md, anglefeint.md]
---

# 代码与文档核对记录：2026-09-14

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

本次核对以本地代码和模板清单为准，区分新建站点、旧站升级与主动导入。核对范围包括九种语言的入口说明、配置索引和 About 教程，保留历史发布记录。文档检查覆盖元数据、示例解析、内部链接、模板来源与格式。前一轮的打包、构建和本地浏览器结果属于实现验证，本次没有执行线上验收。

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

本次以 HEAD 后全部未提交改动为范围，初始 108 个路径／目录输入，命中 92 份直接与 33 份传播文档，共 125 份。核对八份负责参考，纠正首页每页三条、Blog 仍挂载光柱、旧 showSpotlight 属性和总览只读构建等过时说明；同步九语言三份教程／配置参考及对应 starter 模板共 54 文件。其余 117 份中，86 份历史发布／索引不改历史，31 份安装、升级、流程、根 README 翻译、投稿、变更日志和头像素材说明不受影响。沿用内联中英技术说明及现有九语言内容结构，不另建翻译树；不改包默认每页 10，不改用户个人内容。本轮仅文档检查，沿用并标注此前证据，无浏览器／构建／发布，分页视觉仍待用户验收。

## 2026-12-08 Searchlights moved to About; static rain-city archive

User requested removing Blog searchlights, preserving the effect as a default-off About sidebar action and iterating the archive atmosphere. CyberShell no longer imports/mounts beams (the temporary showSpotlight prop is removed); reusable geometry/PNG assets remain. About uses an inert image-mode template, a nine-locale toggle and a separate demand-only adapter. Close cancels animations, removes the root and active visibility listener; page disposal removes the click binding and bfcache remount resets off. Browser caches may retain downloaded assets, but no active beam DOM or scheduler remains. Cards gain static street-terminal panels, real ordinals and metadata dividers through one scoped stylesheet. Existing rain, List geometry, article styles and configurable 12-entry demo pagination stay intact.

Selected validation: demand/open/visibility/close/reopen/idempotent-dispose unit test and isolated Blog/Tags/article/About output build, including inert default markup and base-prefixed deployed PNG URLs. Both tests passed. No browser/visual/GPU or online inspection was run; user visual acceptance remains pending. No push or release.

用户要求光柱移出 Blog，保留到 About 右侧默认关闭的“城市探照灯”。独立开关按需克隆模板，关闭取消动画、移除节点与开启期监听，导航清理及缓存恢复关闭；不声称清空浏览器缓存。Blog Cards 仅新增独立静态城市终端样式、真实编号与分隔线，保留雨、List、正文及每页 12 条配置。针对性单元与静态构建两项通过，不执行浏览器／GPU／视觉验收，不推送发布。

## 2026-12-08 Default-cover source-strip repair

At the user’s request, Blog’s spotlight now uses procedurally generated transparent PNGs plus the unchanged CSS rotation. The maintenance generator reads the current CSS stops/palette, reuses beam-geometry.js and bakes the finite polygon into alpha. Two 2048/4096 long-axis densities are package-owned; image mode skips the additional runtime clip, while the reusable component’s default gradient mode retains palette customization. No browser image generation, Canvas loop or new observer is added. Selected geometry/texture and isolated archive build/export checks passed six tests; the build confirms all four asset URLs exist under a non-root base, tags retain no beam, and article images remain separate.

Authorized Firefox 161.0.1 comparison (1440×800, DPR2, 60Hz scheduling) retained 16 valid same-page ABBA samples with no page errors and unchanged source hashes. GPU ms/s gradient→image: Cards idle 71.25→66.39 (−6.8%); Cards scroll 77.85→74.78 (−4.0%, overlapping sample ranges, no stable reduction established); List idle 70.46→62.02 (−12.0%); List scroll 70.22→62.59 (−10.9%). These compare the full image path including baked clipping, not gradient cost alone. They are process GPU time, not device utilization/power, and must not be added to earlier-session savings. Evidence: /tmp/anglefeint-firefox-probe/beam-textures/{gpu,summary}.json. Offscreen Firefox CSS/foreignObject comparisons covered 24 viewport/DPR/phase cases including portrait, fractional DPR, 1080p high DPI and 4K; 23 have lit reference pixels and one phase is effectively outside the portrait view. Whole-frame p99 channel difference ≤2/255; lit-pixel p99 ≤12, maximum edge difference 118, and at most 0.0665% of frame pixels differ by >8. This is approximate rasterization, not presented-frame identity or user visual acceptance. PNG is retained: a trial lossless-WebP encode did not preserve decoded RGBA exactly.

用户授权尝试透明图片光柱，现已在 Blog 接入程序生成的长条 PNG，保留原旋转和生命周期；两档分辨率由 CSS image-set 选择，裁剪烘焙进 alpha，通用组件仍默认支持原渐变。六项相关测试通过。Firefox 同页往返显示卡片静止约降 7%，List 静止／滚动约降 12%／11%；卡片滚动约低 4%但范围重叠，不认定稳定改善。24 组离屏对照主体接近，但边缘存在差异，不宣称逐像素一致；页面外观仍由用户验收。保留无损 PNG，未采用解码 RGBA 有差异的 WebP 试验，未发布。

Both Tags routes now pass the internal showSpotlight=false composition prop to CyberShell, omitting the two-light root entirely; Blog keeps the default light component. CyberAtmosphere no longer carries unused Tags beam palette/opacity/duration overrides. The selected archive-output build test confirms Blog has a spotlight root while the tag directory/results have none. No public configuration switch or rain/card behavior change was added.

User-authorized local Firefox 161.0.1 GPU checks used 1440×800, DPR2 and 60Hz scheduling, measuring owned Firefox process-tree AGX GPU time per wall second. Final evidence at /tmp/anglefeint-firefox-probe/tags-no-beams/{results,summary}.json contains 28 valid samples and no page errors. Same-page Tags ABBA means (with→without beams, GPU ms/s): cards idle 112.6→99.4 (−11.7%), scroll 133.3→112.8 (−15.4%); List idle 119.0→98.8 (−17.0%), scroll 126.6→101.8 (−19.6%). Directory idle 126.8→127.4 has overlapping ranges and no demonstrated reduction; it has no scrollable range at this viewport. Native Blog reference means are cards 131.2/142.9 and List 112.0/115.2 for idle/scroll. These are short matched-phase samples, not whole-device utilization, power or proof of cross-page causal differences. Different page content and session timing limit cross-page comparison. An initial Tags baseline restored the beam after main at equal stacking order and was excluded; corrected samples insert it before the original rain root. The valid native Blog card samples from the earlier Firefox session were retained, while corrected Tags and Blog List ran in the later session. Source fingerprints were unchanged during the corrected run.

标签目录与结果页通过内部 showSpotlight=false 完全不挂载双光柱，Blog 默认保留；清理标签专用光柱覆盖，雨滴和卡片交互不变。构建输出测试确认路由差异。经用户明确授权，本地 Firefox GPU 时间对照保留 28 个有效样本：标签卡片静止／滚动约降 12%／15%，标签 List 约降 17%／20%；目录页范围重叠，没有证实收益，该视口没有可滚动范围。初次标签基线的层叠顺序不准，已排除并校正重测；原样 Blog 卡片有效参考数据保留于前一个 Firefox 会话。跨页内容及采样会话不同，只作参考，不能解释为整机 GPU 占用或功耗下降。

The user requested restoring the compact Cyberpunk-inspired List after noticing increased spacing. Git tracing identified `b393d8a` (2026-12-07): minimum row height changed 64→100px, vertical padding 0.6→1.05rem, row gap 0→0.65rem, and the continuous archive became independent cut-corner rows. The local restoration reuses the historical continuous panel/separators and compact rhythm inside the current `blog-list-rows.css` module. Current touch/focus highlighting, tag-link hit areas, hidden ordinal policy, responsive dates and Cards/List storage remain intact; this is not a wholesale checkout of old runtime code. Card design research remains a proposal, with no additional card redesign in this step.

用户要求找回紧凑的赛博风格 List。历史追溯确认 b393d8a 在 2026-12-07 将行高下限 64 改为 100px、上下内边距 0.6 改为 1.05rem、行间距 0 改为 0.65rem，并改成独立切角行。此次在现有独立样式模块恢复连续底板、细分隔与紧凑节奏，保留后续触摸／焦点高亮、标签链接、隐藏序号、移动日期与视图记忆；不整份回退旧运行代码。卡片进一步重设计仅作研究建议，本步骤不实施。

A subsequent review of all sixteen default covers identified original right-edge discontinuities in cyber-01 and matrix-03. The user authorized repair using the same deterministic approach accepted for ai-01: retain the left 1830×1000 pixels and stretch horizontally to the original 2000×1000 canvas. Both project and packaged defaults are synchronized; ten responsive variants were regenerated through the existing cover pipeline. Untouched backups, transform parameters and SHA256 records are retained in `design/covers/cyber-matrix-strip-repair-v1/`. No scene generation, runtime or layout change was added. These two defaults currently have no article references but remain starter-distributed assets.

逐张检查十六张默认封面后，确认 cyber-01 与 matrix-03 原图也有右侧画面断层。经用户授权，沿用 ai-01 已认可的确定性修复：保留左侧 1830×1000 有效区域，横向拉伸回原始 2000×1000 画布。同步项目与主题包默认素材，通过既有流水线重新生成十张响应式派生；原图备份、参数与 SHA256 保存在 design/covers/cyber-matrix-strip-repair-v1/。不生成新场景，不修改运行逻辑或布局。这两张目前没有文章引用，但仍属于 starter 分发素材。

The next user review accepted the regenerated green workstation but preferred the original blue interface mood. ai-01 therefore returns to its original artwork: remove the foreign right strip at x=1830, then horizontally stretch the valid 1830×1000 scene to 2000×1000 with Sharp. This deterministic asset-only operation retains the original panel artwork, soft light and texture instead of generating a new interpretation. Parameters, hash and previous asset are retained in `design/covers/interface-original-restoration-v1/`. The accepted green workstation and city cover remain unchanged.

用户随后认可绿色工作室，但更喜欢最初蓝色界面的氛围。因此 ai-01 回到原始画面，仅从 x=1830 去掉右侧混入的窄条，将有效的 1830×1000 区域用 Sharp 横向拉伸为 2000×1000；保留原有窗口、柔光与纹理，不再生成新解释。参数、哈希与上一版保存在 design/covers/interface-original-restoration-v1/，不改已认可的绿色图、城市图或布局。

The user rejected the repaired green workstation and blue interface artwork. Both were subsequently regenerated as complete compositions using the original images as mood references, rather than patching the edge: a tactile green-lit workspace and layered cyan glass interfaces. Selected 1774×887 masters, previous versions, prompts and hashes are retained in `design/covers/workstation-interface-regeneration-v1/`; project/package inputs and responsive derivatives are synchronized. The city artwork and all CSS/layout/runtime logic remain unchanged in this iteration.

用户不认可修补后的绿色终端与蓝色界面图，因此以原图氛围为参考重新生成完整构图，分别采用绿色灯光工作室与分层青蓝玻璃界面。1774×887 母版、上一版、提示词和哈希保存在 design/covers/workstation-interface-regeneration-v1/，同步项目／包内输入及响应式派生；本轮不改城市图、CSS、布局或运行逻辑。

Additional source inspection identified right-edge scene discontinuities in hacker-01 and cyber-03. At the user's request, separate built-in image_gen edits reconstructed coherent workstation and waterfront scenery, retaining their green terminal / blue-purple neon atmospheres rather than padding with color. Both 1774×887 masters are encoded as WebP and replace project/package defaults; the existing cover pipeline refreshes responsive outputs. Original backups, masters, exact prompts and hashes are in `design/covers/workstation-city-repair-v1/`. This follow-up changes no CSS, layout or runtime logic and does not claim pixel-identical preservation. Local cover preparation validation passed; no browser acceptance or publication was performed.

继续检查发现 hacker-01 与 cyber-03 原图右侧也有场景衔接问题。经用户授权，分别用内置 image_gen 重建连贯的终端机房与滨水城市，保留绿色终端／蓝紫霓虹氛围，不用纯色补齐。1774×887 母版编码为 WebP，同步替换项目与包内默认素材，由既有流水线更新响应式派生。原图、母版、完整提示词与哈希保存在 design/covers/workstation-city-repair-v1/；不修改 CSS、布局或运行逻辑，不宣称逐像素保留。素材准备校验通过，未执行浏览器验收或发布。

User feedback on the first generated interface repair identified a density discontinuity: the right side lacked the windows covering the rest. A second built-in edit populated that region with layered holographic panels, followed by a material/depth refinement to avoid an overly crisp diagram-like extension. Only ai-01 project/package inputs and their ordinary derived files changed; ai-03 retains its previous repaired SHA256. Versioned prior image, intermediate/final PNGs, prompts and hashes are kept under `design/covers/right-edge-repair-v2/`. No CSS, renderer or layout change accompanies this follow-up.

用户指出第一张修复图右侧窗口密度断层，随后补充同风格的分层全息窗口，并进一步统一透视、柔焦与透明材质。只更新 ai-01 项目／包素材及其派生，ai-03 修复版哈希不变；上一版、PNG 中间稿／母版及提示词留存在 right-edge-repair-v2，不改 CSS、渲染或布局。

Inspection of the actual `ai-01.webp` and `ai-03.webp` source files, then their prepared card images, confirmed the visible right-side foreign artwork strips were already encoded in the originals. Git blobs matched 0.41.0; their only original import was `627ac5b77915a1dc72cfa296e7389a901f3cf77e` on 2026-02-24. That commit records no generation prompt/contact-sheet splitting process, so a bad montage crop is a hypothesis, not an established cause. The earlier CSS diagnosis did not explain these strips.

The user subsequently authorized regenerating both images while retaining their visual style. Built-in image_gen edited them separately with their originals as references: navy/cyan holographic panels for ai-01 and a teal point-and-line wave for ai-03. The selected repairs are 1774×887 (2:1), not pixel-identical restorations. WebP encoding at quality 90/effort 6 replaces the project and packaged default inputs under their existing names; it adds no display-time image processing. Both raw PNG repair masters, untouched old WebPs, exact prompts and hash/provenance metadata are retained in `design/covers/right-edge-repair-v1/`. Existing article references intentionally show the corrected artwork too; no article layout or renderer change is made.

The running dev integration regenerated only the two affected persistent source records and their responsive variants through its ordinary hash invalidation path. Read-only `prepare-covers --check` passed (0 generated / 92 reused), project/package originals match and only the expected two manifest source records differ. Browser screenshots/GPU measurements and publication were not run for this asset repair. Current frame/stretch and reflection work remains a separate uncommitted change.

直接检查原图与派生图，确认右侧拼接带已存在于最初素材中；与 0.41.0 的文件相同，最早导入提交未记录生成或分割过程，拼图裁切失误只能推测。此前 CSS 排查方向错误。用户随后授权保留风格重新生成两图，分别使用原图进行内置 image_gen 修复，保留青蓝界面／点线波浪的风格与构图，并以 WebP 替换项目和包内同名默认素材；既有文章也显示修复后的素材，但不修改文章布局。修复为生成式结果，不是逐像素恢复，尺寸 1774×887、比例 2:1。旧图备份、PNG 母版、完整提示词和哈希记录保留在 design/covers/right-edge-repair-v1/；现有开发集成刷新两个素材的清单与响应式派生，校验通过，未发布或运行浏览器验收。

## 2026-12-08 Uniform archive covers and bounded reflection

Final clarification: the user also requests complete stretching for the leading card. The shared archive-cover image rule now includes it, applying fill to both normal/hover layers while leaving the leading frame at 4:1 desktop / 2.4:1 mobile and ordinary frames at 2:1. Article styles remain unchanged; the earlier leading-image fitting exception below is superseded.

最终补充：用户明确首图也允许失真，现由同一封面图片规则完整拉伸常态／悬停两层；首图框仍保持桌面 4:1／移动端 2.4:1，普通框仍为 2:1，文章样式不变。下方此前首图填充方式不变的约束已被此决定替代。

Follow-up: the user explicitly permits distortion and requests complete source visibility. Historical 0.41.0/0.41.1 ordinary covers used width 100% / height auto without an explicit object-fit; the recent fixed-frame change introduced cover cropping. The final candidate uses `object-fit: fill` for both ordinary-card image layers, intentionally stretching the whole image into 2:1. Leading-card and article rules stay unchanged. The initial cropping experiment below is superseded, not shipped.

用户随后明确允许失真并要求参考旧实现；历史普通图没有显式 object-fit，最近固定框才引入 cover 裁剪。最终候选改用 fill，将常态／悬停整图完整拉伸到 2:1，不裁切，首张大图及文章规则不变。下方初始裁剪实验已被此决定替代。

After 0.41.5 delivery, user reported unequal ordinary cover heights and an intrusive pink lower-right tint. `styles/blog-cover.css`, already imported by BlogCover, now owns the ordinary (non-leading) archive cover's 2:1 frame. Normal and hover images are absolutely fitted with centred `object-fit: cover`, avoiding intrinsic image ratios changing row heights and keeping no-JavaScript images in the same frame. Different source proportions intentionally crop at the edges. Leading cover ratios remain 4:1 desktop / 2.4:1 mobile in unchanged archive composition CSS. The reflection pseudo-element moved from generic card styling to scoped archive-cover styling, reduced to a 12px bottom strip with restrained blue/pink stops, the retained lower border and a small local inset highlight. Full-image tinted inset shadows are removed; hover/focus opacity and reduced-motion behavior remain. No JS, image-generation, article-hero, Fragments or asset-loading change is included.

The existing Blog/Tag/article static-output test passed on a fresh isolated build. Remaining checks for this edit are formatting, documentation metadata and diff hygiene; no browser/visual/GPU test or publication is performed. Current visual/reuse references retain English and inline Chinese counterparts. This is an uncommitted follow-up, not a claim that npm 0.41.5 already contains it.

用户确认统一普通卡片封面并收敛粉色反光。普通图在独立封面样式中采用 2:1 框，常态／悬停及无脚本图片共用居中裁剪；原图比例不同时会裁掉边缘，首张大图桌面 4:1／移动端 2.4:1 保持。反光从通用卡片样式移入封面组件样式，仅占底部 12px，删除整图染色内阴影，保留底边和悬停／聚焦提亮。未改 JS、文章头图、图片生成或加载；已有 Blog／标签／文章静态构建用例通过，不执行浏览器／视觉／GPU 测量，未提交或发布。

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

本轮输入为当前 19 个工作区文件，含未跟踪光柱模块／测试；建议器命中 31 份直接、93 份传播文档。维护五份负责文档，其余 119 份保留原职责，其中 85 份发布记录／索引不改历史。修正前后章节冲突的三层环境、动态雾、旧扫线尺寸／周期、卡片闪烁和入口轮换描述，纠正尘埃未挂载及已删除闪光的项目总览说明，保持代码→模块→测试→文档的对应关系。英文参考同步内联中文，沿用现有文档结构；配置、路由、升级、starter 和用户操作未变，无需改九语言 README 或新增迁移教程。复用上一轮已获授权的 20 次 Firefox 结果并保留限制，本次只做文档检查，不重新跑浏览器／构建，也不推送或发布。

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

用户另行授权后的本地 Firefox 往返对照完成 20 个有效样本；首次被中断的运行无有效采样，不计入。四项一起比较，Blog 静止／悬停／滚动 GPU 工作时间约降 7.5%／30.5%／6.9%；标签目录约 1.4% 且范围重叠，无明确收益；标签结果约 10.1%，但基线漂移较大，幅度仍有不确定性。该指标不是整机占用率，也不能拆算各项独立贡献或推断输入延迟。确认新版入口零轮换、选中光晕静态、源文件未变，无页面错误、截图、视觉测量或线上操作；保留四项修改，不新增运行时改动或发布。

## 2026-12-08 Cyber low-value motion simplified

User authorized four targeted changes after the prior audit. Main fog gradients are merged into the existing base at neutral translation and midpoint group opacity 0.85, baked into the three non-overlapping tint stop alphas (0.119/0.051/0.051). The fog node, 20s drift and obsolete scene/reduced-motion selectors are removed; environment SSR and DOM now own only two static layers, with the public controller methods and owned-node cleanup retained. Card hover/focus keeps peak glow without the 0.45s opacity clock. Tags shortcut chooses its initial accent once per mount, retaining idempotence, cached-page state and teardown restoration while removing interval/observer/motion/hover clock machinery and the 1.5s color transition. Image-level hover outer shadows clipped by the wrapper are removed; wrapper tint/inset light, prepared cover crossfade, one-shot scan, cut corners, rain and sweeping lights remain. Existing effect modules own these changes; no new config, dependency, route coupling or runtime loop is introduced.

Selected validation covers shortcut restoration/cache lifetime, card feedback and atmosphere lifetime units, isolated Blog/Tags/container build/output, changed JS lint, documentation and formatting. Standalone browser expectations were updated to two static layers; no new browser/GPU/pixel test was run for this task. Earlier fog-hidden measurements are diagnostic and do not quantify this merged-static implementation's GPU benefit. No push or release is included.

用户批准精简四处低价值效果：主要雾光固定在中间透明度 0.85、位移归零，三团不重叠渐变以预乘透明度直接绘入底色，删除独立节点及 20 秒时钟，环境变为底色／暗角两层；控制器及节点清理接口不变。卡片悬停／聚焦改为峰值常亮；标签入口只在挂载时选色，删除循环及其观察／监听，保留缓存恢复、幂等和清理还原；删除被图片容器裁切的外阴影。雨、光柱、封面变色和一次扫线、切角及容器内发光保留。实现仍由现有独立模块负责，不新增配置、依赖或循环。同步针对性测试和文档；本轮不新增浏览器／GPU／像素测量，旧隐藏雾层数据不能作为本次合并后的收益，未推送或发布。

## 2026-12-08 Additional beam crop rejected; main fog diagnostic

With explicit local Firefox GPU/offscreen-pixel consent, compared the existing centre-aligned beam crop with a further edge-aligned crop (about 6% smaller backing rectangles). Same-page ABBA measurements used Firefox 161.0.1 on the local M4, 1440×800, DPR 2 and 60Hz scheduling. Twenty-eight valid samples covered Blog cards idle/scroll and both tag routes idle, followed by separate fog on/off diagnostics. Owned Firefox process-tree AGX accumulated GPU time per wall second was the metric, not whole-device utilization, power, displayed FPS or input latency. Giscus was blocked; no screenshots, production mutations or deployment checks were performed.

The extra beam crop changed mean GPU time by −0.23% on Blog idle, +0.15% on Blog scroll, −2.49% on Tags index and −2.48% on tag results. Blog ranges overlap; the tag samples suggest only modest local savings. Thirty-two offscreen raster comparisons used SVG foreignObject containing Firefox-resolved CSS at four animation times, desktop DPR 1/1.5/2 and portrait DPR 2. Full-frame max-channel P99 differences reached 3/255 on desktop and 10/255 on portrait; sparse pixels reached 193/255 overall, and the worst portrait frame had 1.28% of pixels differing by more than 8/255. This method is not actual screen-compositor pixel identity. Given limited benefit and local raster differences, the additional edge-aligned crop and its gradient-angle compensation were reverted. The earlier centre-aligned crop, prepared Tags palette and deleted weak layers remain.

Temporarily hiding the retained main fog with the edge-aligned beams fixed reduced idle GPU time by 7.66% on Blog cards, 3.69% on Tags index and 7.68% on tag results; on/off sample ranges separated. These numbers isolate the visible fog's cost in those short windows, not a preserving-visuals optimization, not a static-fog comparison, and not the final centre-aligned candidate's exact marginal cost. Main fog remains unchanged. Recorded RAF P95 was at most 16.82ms with no intervals over 25ms; this does not establish presented-frame or scrolling-latency performance. Local numeric evidence: `/tmp/anglefeint-firefox-probe/edge-fog/` (`results.json`, `summary.json`, `pixels.json`); scratch artifacts are not shipped. No new runtime/configuration survives this experiment.

经用户明确许可完成本地 Firefox GPU／离屏像素对照，共 28 个有效样本；采用同页 ABBA、1440×800、DPR 2、60Hz，统计 Firefox 自身进程树的 GPU 累计工作时间，不是整机占用率。进一步沿边裁剪虽再缩小约 6% 的承载矩形，Blog 静止／滚动基本无收益，两个标签页仅约 2.5%。32 组离屏对照在手机比例视口出现更大的局部像素差异；方法为 Firefox 解析样式后的 SVG foreignObject 离屏栅格化，不等于屏幕合成器逐像素验收。综合收益与风险，撤回本次追加裁剪及渐变角补偿，保留此前中心对齐的裁剪、预调色和已删除的弱效果。

单独临时隐藏主雾层，三个页面静止 GPU 时间约下降 3.7%–7.7%；这是关闭视觉效果的诊断，并非保持效果的优化，也没有测试静态雾层。该实验固定的是追加裁剪光柱，不能把百分比直接当成最终保留版本的精确边际成本。正式主雾层未修改；无截图、线上操作或发布。未新增最终运行时／配置；证据仅保存于本地临时目录。

## 2026-12-08 Final haze/flicker removal decision

Following the earlier light/overlay experiments below, the user explicitly requested complete removal of `cyber-haze` and `cyber-flicker`. The final working-tree candidate removes both entries from the shared environment list, their gradients/keyframes, Tags palette overrides, mobile timing and reduced-motion selectors. Environment SSR/DOM output is now only base, fog and vignette. Existing standalone browser-test expectations were updated to three layers, retaining fog pause/resume and ownership cleanup checks; the browser suite was not run for this deletion. Main fog, 48-drop rain, two lights and card-local hover/cover feedback remain independent. Historical measurements below precede these final removals; they are not evidence of the new GPU reduction. Current architecture/visual/reuse references describe the three-layer implementation. No configuration, dependency or release change accompanies this edit.

用户在此前实验之后明确要求完整删除淡薄雾和背景闪动光晕，最终清理两层节点声明、渐变／关键帧、标签配色、移动周期和减少动画规则。环境 SSR／DOM 仅输出底色、主要雾光和暗角三层；现有浏览器用例同步预期并用保留的雾光验证暂停／恢复与清理，本次不运行浏览器套件。雨、双光柱及卡片自身交互效果独立保留。以下历史数据均早于最终删除，不代表删除后的 GPU 收益；现行参考已同步为三层，不新增配置、依赖或发布操作。

## 2026-12-08 Cyber light bounds and weak-overlay audit

Baseline: `e91aa386fdb05f1f2e4f3c322cf42627b97fc462` (0.41.4 source), compared with this uncommitted candidate. User authorized local Firefox GPU/pixel comparisons and overlay peak on/off screenshots. No production mutation, release or deployment inspection was performed.

`effects/cyber-spotlight/beam-geometry.js` owns build-time finite-sector geometry, `spotlight.css` owns generic paint/motion and `CyberSpotlight.astro` composes them. Reoriented beam rectangles retain roughly 52% of the original square area, preserving original pivots, finite far edges, outer clipping surface and sweep timing. This is geometry, not measured GPU allocation. `CyberAtmosphere.astro` retains route palette/timing/group-opacity ownership and supplies prepared RGB stops instead of Tags' whole-root hue/saturation filter. The initial quiet-overlay experiment was superseded by the user-requested full removal: the overlay layer, stylesheet/import, keyframes and Tags/reduced-motion overrides are deleted; shared environment/lifecycle orchestration remains independent. No configuration, dependency, runtime scheduler or starter-managed implementation is added. Current contracts are recorded in [reusable effects](REUSABLE_EFFECTS.md#cyber-spotlight), [visual behavior](VISUAL_SYSTEMS.md#cyber-light-bounds-and-removed-overlay) and [architecture](ARCHITECTURE.md).

The local Firefox 161.0.1/M4 check used 1440×800, DPR 2 and 60Hz scheduling. Same-page old CSS/markup restoration versus the actual candidate used before/after/after/before samples, resetting selected animation clocks to matching phases. Idle GPU ms/s averaged Blog 191.6→188.1 (about 2%, within variability), Tags directory 188.8→163.9 (about 13%) and Tag results 201.6→177.3 (about 12%). With prepared palette fixed, a separate geometry comparison averaged 170.4→164.7 (about 3%). Single-mode probes do not establish additive per-effect savings. These are short local idle windows, not complete long-period sweeps, scrolling/production gains, hardware utilization or presented FPS.

Thirty-two fixed-time actual CSS-compositor comparisons covered desktop DPR 1/1.5/2 and portrait DPR 2. Touched-pixel P99 max-channel differences were at most 7/255 for Blog and 3/255 for Tags; sparse high-contrast clipping/antialiasing edges reached 155/255 and 65/255 respectively. Appearance is close, not pixel-identical. Twenty overlay phase samples across Blog/Tags durations retained original opacity/transform; zero-alpha phases were hidden and nonzero phases visible. Peak on/off captures show a subtle purple/blue color lift rather than displaced page content. The visibility gate has no demonstrated isolated GPU gain.

After reviewing the peak screenshots, the user found the tint unnecessary and explicitly requested deletion. The final candidate contains no glitch runtime code or layer; environment DOM/SSR output is five layers, and the existing browser test expectations were updated from six to five without running a browser suite for this removal. All GPU/pixel/phase observations above precede deletion and do not quantify its isolated benefit. Current references supersede the earlier quiet-phase treatment.

A browser-only prototype bounded the three local flicker glows while retaining group alpha/timing; averaged changes were only 0.3% Blog/0.5% Tags. It was discarded. Fog, haze, flicker and rain implementation remain unchanged; they were not replaced by a static image or new canvas. Nine focused geometry/lifecycle/card/chrome tests passed; type diagnostics reported no errors or warnings. Additional validation is limited to isolated static build/output, selected lint, docs, formatting and source/link review. Candidate docs preserve inline English/Chinese counterparts; user setup, README translations, upgrade/tutorial surfaces and historical release entries do not need changes for this delta.

本轮以 0.41.4 源提交后的工作区差异为范围，经用户明确许可才运行本地 Firefox 性能、像素和闪光开关截图。独立构建几何保留有限扇形、转轴与时序，紧凑矩形约为旧面积的 52%，不等于 GPU 内存按此下降；通用光柱不引入路由，标签适配器仍负责预调色、组透明度与周期。故障静默阶段实验随后被用户完整删除覆盖层的决定取代；最终移除节点、文件／导入、关键帧和标签／减少动画覆盖，环境输出五层，原生命周期不变，不增加配置、依赖或时钟。

同页匹配起始相位的本地往返对照观察到：标签目录／结果页约下降 13%／12%，Blog 约 2% 属波动范围；固定配色的几何单项约 3%。数据不是完整长周期、滚动、线上占用率或帧率。32 帧 CSS 合成像素对照整体接近但边缘不一致，不宣称逐像素相同；20 个闪光阶段保留原透明度和位移，峰值表现为淡紫蓝提亮，静默门控没有测得独立收益。局部光晕原型不足 1% 的变化不值得新增图元，未合入，雾／薄雾／光晕和雨保持原实现。九项定向测试、类型检查通过；同步负责文档及内联中文，安装／配置／升级约定未变，不改 README 翻译、教程和历史发布记录。用户审阅截图后认为此偏色无保留必要，已完整删除，相关浏览器测试预期同步为五层但本次未执行浏览器套件；上述性能及阶段检查均发生于删除前，不能用于宣称删除后的 GPU 收益。正式发布仍是独立工作流。

## 2026-12-08 Unreleased static accents and network palette audit

Scope: the working-tree delta after `408f805d3295639b11168519b913985ad8ca90f3` (0.41.3 source preparation). This does not assert npm publication, starter delivery or demo deployment. Code, callers and focused tests were reviewed before reconciling documentation; the documentation helper reported no metadata errors.

| Source and observed boundary                                                                                                                                                                                                                             | Current reference                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `effects/ai-background/ai-network-palette.js` computes four fixed sRGB tones once; `ai-network.js` uses them without changing graph geometry, alpha, signals, timing or lifecycle. `ai-background.css` removes only the Canvas color filter.             | [Reusable AI background](REUSABLE_EFFECTS.md#article-ai-background), [architecture](ARCHITECTURE.md)                                              |
| `styles/about/{panel,palette}.css` paints the existing 3px divider statically; `scripts/about/decorations.js` observes only the directory. Removed title pseudo-element/keyframes require no replacement animation manager.                              | [About decoration ownership](VISUAL_SYSTEMS.md#about-decorative-paint-and-pause-ownership)                                                        |
| `components/decoder/DecoderReadings.astro` keeps static corner glow and hover/focus emphasis; `scripts/decoder/page.js` no longer mounts the deleted pulse-only readings adapter. Decoder control, history and independent SVG network remain unchanged. | [Decoder resources](VISUAL_SYSTEMS.md#decoder-reading-resources), [shared Decoder boundary](ARCHITECTURE.md#shared-decoder-optimization-boundary) |

Runtime paths above are relative to `packages/theme/src`. English and inline Chinese current references were synchronized in ARCHITECTURE, VISUAL_SYSTEMS and REUSABLE_EFFECTS. This repository's established inline bilingual structure is retained. Setup, configuration, commands, routing, i18n, SEO and consumer upgrade contracts did not change; README translations, tutorial/template surfaces and workflow guides need no edits for this delta. Broad helper propagation is not evidence that those contracts changed. Historical release/design entries below remain historical.

此前源码准备之后的三组工作区修改尚未在本记录中宣称发布：文章网络用一次性配色替代整画布滤镜，About 标题线改为静态，Decoder 阅读卡片边角保留静态亮光及悬停／聚焦反馈并删除仅服务脉动的观察器。上表对应源码、调用边界和现行文档；技术参考沿用内联中英双语。安装、配置、命令、路由、多语言、SEO 与升级约定未变，不修改 README 翻译、教程／模板及工作流规则；依赖传播命中不等于这些事实发生变化，旧记录仍作为历史保留。

Reused implementation evidence (not rerun by this docs-only pass): 11 focused tests in `ai-network-resize.unit.test.mjs` and `animation-visibility.unit.test.mjs`, selected lint and one isolated build passed. The separately authorized local Firefox 161.0.1 / Apple M4 comparison used 1440×800 CSS pixels, DPR 2, a 60Hz scheduling setting and before/after/after/before first-screen idle samples. Article GPU execution time averaged 302.5→238.5 ms/s (about 21% lower); About averaged 117.5→46.0 ms/s (about 61% lower). These process-tree GPU-time observations are not hardware utilization, scrolling results, real high-refresh-device acceptance or universal gains. The About change intentionally removes motion while retaining a bright divider.

The authorized offscreen color check used DPR 1/1.5/2 and seven times (21 frames), comparing the new palette with the old renderer through a same-parameter Canvas2D filter surrogate. It did not capture the CSS compositor's output or screenshots. Across touched-pixel observations, 99% had at most 1/255 visible channel difference; alpha matched, but localized overlap differences reached 20/255. This supports a close approximation, not pixel identity. Exact final CSS composition, other devices and the reporting user's Firefox scrolling remain unverified.

复用此前已完成的 11 项定向测试、lint、隔离构建及获准的本地 Firefox 对照，本次文档轮不重跑。上述 GPU 数据为首屏静置下的进程树执行时间，不是硬件占用率、滚动测试或普适收益；About 静态分隔线确实取消了移动。离屏颜色对照以同参数 Canvas2D 滤镜作为参考，未捕获 CSS 合成器输出，也未截图；21 帧有效图形像素中 99% 色差不超过 1/255，透明度一致，少量交叉处最大差异 20/255，不能宣称逐像素相同。其他设备及反馈者的实际滚动体验仍待验证。本轮只选文档元数据、格式、链接和差异检查，不运行浏览器、构建或发布流程。

## 2026-12-07 Unreleased rain, preview and terminal refinement audit

Baseline: published 0.41.1, source `fe687cd38e70917937771d3f003855e2b583b693`, compared with the current working tree, including untracked phase-planning and renderer-test files. These refinements remain unreleased; the historical 0.41.1 records below do not describe their delivery. The documentation helper initially selected 16 changed inputs, 31 direct candidates and 90 propagated candidates, with no metadata errors. Candidate selection is broad; source/callers/tests determine which descriptions change.

| Observed implementation and checks                                                                                                                                                                                                                                           | Responsible current documentation                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `effects/matrix-rain/{glyph-phases,head-glyph-atlas,head-glyph-cache,matrix-rain}.js`: exact quarter-step phases, bounded demand batches, native fallback and independent lifetime; `tests/matrix-rain-head-cache.test.mjs`, `tests/matrix-rain-render-equivalence.test.mjs` | [Reusable cache contract](REUSABLE_EFFECTS.md#matrix-rain), [architecture](ARCHITECTURE.md), [visual decision history](VISUAL_SYSTEMS.md#fractional-dpr-head-cache-2026-12-07) |
| `styles/fragment-signal.css`, shared initial/paged preview markup: fixed entry/window heights, bounded intact thumbnail frame, whole-record green emphasis and one-shot CSS signals; existing fragment preview/page tests                                                    | [Homepage preview behavior](VISUAL_SYSTEMS.md)                                                                                                                                 |
| `scripts/blogpost/hero-intro.js`: current reduced sample only, invalidated by real base preparation; final composition and timing unchanged; `tests/hero-image.unit.test.mjs`                                                                                                | [Cover assets](BLOG_COVER_ASSETS.md#article-edge-derivatives), [architecture](ARCHITECTURE.md)                                                                                 |
| `scripts/terminal/{controller,renderer}.js`: focused/scrollable/visible transcript wheel interception; unchanged DOM writes skipped, one measurement reused within normal transcript draws; `tests/terminal.test.mjs`, `tests/terminal-renderer.unit.test.mjs`               | [Terminal lifecycle](VISUAL_SYSTEMS.md#reusable-terminal-and-about-lifecycle)                                                                                                  |

Runtime paths in this table are relative to `packages/theme/src/`; test paths are repository-relative. Corrected two stale current-reference claims that the About terminal still used Canvas and the project overview’s natural-size hero description. Technical references retain inline Chinese counterparts. Reader footer measurements remain live and can add reads; there is no cross-frame layout cache or incremental history rewrite. The hero still draws at its existing scheduling rate. Blur, mirror, article/Decoder networks, particle counts, audio transport, routes, SEO, configuration and public interfaces are unchanged.

核对范围为已发布 0.41.1 之后的工作区差异，不把尚未发布的优化写成已交付。源码／调用者／测试对应上表四组：精确相位的分批列头缓存、固定高度的首页碎片预览、仅当前档位的封面缩图复用、按需滚轮监听及 DOM 重复写入／同次测量复用。修正两处仍称 About 终端为 Canvas 的现行说明，以及项目总览仍称头图按自然尺寸绘制的描述，并保持技术参考的内联中文同步。阅读模式页脚仍实时测量，不增加跨帧布局缓存、历史增量算法或封面帧率上限；不改模糊、镜面、网络背景、音频、路由、SEO 或公开配置。

Earlier implementation validation is reused as evidence, not rerun or expanded by this documentation task: 25 focused rain tests, 24 hero/terminal tests, selected lint and a successful 1089-page build. Authorized local Firefox rain comparisons found reduced callback cost at fractional DPR; 33 glyph/phase groups differed by at most 5/255 per channel, with an oversized layer intentionally using native drawing. These are local observations, not pixel identity, presented-FPS measurements or a universal speedup. The final three hero/terminal changes have operation-count/unit coverage, without a new browser regression; current preview styling was iterated through user feedback, without an agent screenshot check. This documentation pass selects metadata, formatting, local-link and diff checks only.

复用此前已完成的定向测试、lint、构建与获准的代码雨 Firefox 证据，不冒充本轮重跑。代码雨像素对照最大通道差 5/255，非逐像素相同；帧回调数据不代表完成显示的帧率或所有设备收益。最后三项封面／终端优化仅有工作量及单元验证，未追加浏览器回归；预览样式由用户反馈迭代，未自行截图。本文档轮只选元数据、格式、本地链接及差异检查。

Candidate dispositions: update architecture, reusable-effects, visual-system, cover-asset and project-overview references plus this dated audit. Leave agent/workflow/schema/release-tool guides unchanged because permissions, commands and process are unchanged. Leave README translations, upgrade/setup/config guides and tutorial/template surfaces unchanged because no user action, label, install or configuration contract changes; no demo traversal or tutorial-wide comparison was performed. Preserve historical release/design ledgers and unrelated feature references; a propagated dependency alone does not change their claims. No version bump, changelog release entry, publish or push belongs to this pass.

候选处理：更新上述负责文档及本核对记录；流程／代理／元数据规则无变化，不重写；安装、升级、配置、标签及用户操作无变化，不改 README 翻译和教程／模板，也未遍历 demo 或全面教程比对。历史发布／设计记录及无关特效文档保持原样；依赖传播命中不等于事实变化。本轮不升版本、不追加发布条目、不发布或 push。

## 2026-12-07 0.41.1 cover, media, Decoder and menu reconciliation

Review the uncommitted delta after 0.41.0 against current source/callers/tests. The shipped candidate uses nonuniform complete cover fill, no backdrop derivative, optional-edge pixel reveal, pause-excluded intro time, one directly joined 4.2s Red Queen film without boot warmup/window-load dependency, per-play shared Decoder glyph caching, lazy history, card visibility binding and a Fragments-only static material skin. Reconcile English/Chinese current references and upgrade guidance; preserve historical release ledgers, setup READMEs and nine-language tutorial/template copies because no configuration/label/command contract changes. Package file ownership includes the added runtime modules/assets, so no new copied starter implementation path is added. The final MP4 receives offline timestamp/decode/faststart verification; release results and exact identities remain local evidence/GitHub Release, not fresh browser or demo claims.

核对 0.41.0 后未提交差异，以源码／调用者／测试为准：头图整图非等比例拉伸且没有双层派生背景；边缘缺失仍重组、暂停不计时；红皇后单条 4.2 秒直接衔接，无椭圆预热及整页加载依赖；Decoder 共享图集、按需历史及卡片可见性管理；Fragments 专属静态材质菜单。同步现行中英文参考和升级说明，保留历史账本及无配置／标签／命令变化的 README、九语教程和模板。新增运行文件由包现有文件范围交付，不复制到 starter；媒体进行离线逐帧／时间戳／faststart 检查，不扩展为浏览器或 demo 验收结论。

## 2026-12-07 Authorized local Firefox native-media/text comparison

User explicitly requested local Firefox before/after performance, visual and interaction checks. Firefox 161.0.1 ran headed at 1440×1000 against the task-start snapshot and current source, in ABBA order, with two samples per version. Across 120 input events per version, synchronous terminal input work averaged 4.09ms → 0.34ms; input-to-next-rAF averaged 5.19ms → 3.59ms. Whole-page mean frame intervals were 3.94ms → 3.68ms for About and 3.82ms → 3.67ms during Red Queen replay. These are local development observations with instrumented APIs and coarse timers, not production CPU/decoder measurements, paint-completion latency, statistical significance or 100× claims. Red Queen Canvas calls during each nine-second replay window fell from 2197–2213 to zero; native media decoding remains browser work. First-sequence source bodies were 2278495 → 935038 bytes; dev-server replay re-requested MP4s, so those bytes must not be described as a measured repeat-play cache saving.

用户明确授权本地 Firefox 前后性能、视觉及交互检查，以任务开始快照和当前代码做 ABBA 两轮。每版 120 次输入的同步处理均值为 4.09→0.34ms，输入到下一次 rAF 为 5.19→3.59ms；About 整页平均帧间隔 3.94→3.68ms，红皇后重播期间 3.82→3.67ms。数据来自带 API 采样、计时精度有限的开发环境，不是生产 CPU／解码耗时、完成绘制延迟、统计显著性或百倍结论。红皇后每次九秒窗口的 Canvas 调用从 2197–2213 次变为零，但原生解码仍有开销；开发服务器重播会重新请求 MP4，不宣称重播缓存收益。

Real background clicks and keyboard input verified command/reader activation, PageDown at 390×600, :q/Enter and Escape. Red Queen played both 2.1s clips, collapsed/replayed, paused with stable currentTime while its actual tab was hidden, resumed on return, removed media at 390px and re-mounted on desktop. Scoped screenshots were inspected for both versions. No page errors were observed in the ABBA samples. This is desktop Firefox narrow-viewport coverage, not an iOS/touch-device or public-demo acceptance.

Browser checks found a native-reader footer defect: viewport whitespace inflated short-document row totals, and resizing did not refresh the footer until scrolling. The renderer now measures a bounded reader-content child, updates/clamps footer state on resize, and clears that text on exit/disposal. A focused regression test covers content totals, resize and scroll clamping; Firefox recheck confirmed 1–15/15 on desktop and immediate 1–18/28 on narrow layout. Evidence and diagnostic scripts remain ignored under `acceptance-results/native-refactor/`; the user's current local server stays running on port 4321.

真实鼠标与键盘验证进入阅读、窄屏翻页及两种退出方式；红皇后两段播放、收起重播、真实标签隐藏暂停／恢复、窄屏释放媒体及桌面重新挂载均通过。检查发现阅读器短文行数包含空白、缩放后提示延迟更新，已在呈现模块修复并增加回归测试，退出／销毁清空文本；Firefox 复测桌面 1–15/15、窄屏即时 1–18/28。证据保留在忽略目录，本地 4321 服务继续运行。这不替代 iOS 真机触控和线上验收。

## 2026-12-07 Native media/text refactor

User authorized implementing native Red Queen video, native DOM terminal presentation, cover edge preprocessing, CSS ownership cleanup, bundled music delivery, resource-scope consolidation and asset compression. Before edits, a task-start snapshot was stored at `/tmp/anglefeint-before-native-refactor.tgz`; it includes earlier uncommitted work, so Git reset is not an appropriate rollback for this task. No publication/push or browser acceptance was requested.

用户授权执行原生视频、DOM 终端、构建边缘图、CSS 归属清理、音乐打包、资源工具收敛与素材压缩。改动前保存本轮快照，回退必须保留前面未提交的优化，不能用 Git reset 覆盖整个工作区。本轮未授权发布／push 或浏览器验收。

Red Queen removes its manual ImageDecoder pool, Canvas frame loop and hidden polling. Core plus pool shrinks from 758 to 181 physical JS lines. Original sources remain available, while default MP4 delivery is 935038 bytes versus 2278495 bytes for the original pair (about 59% less). Offline decode verifies 30/42 frames and 2.10s each. The native image fallback preserves source-string compatibility but only offers the existing 1400ms fallback window, not exact timing for arbitrary GIFs. Native codecs and CSS overlays are not pixel-identical claims.

红皇后删除手写解帧池、逐帧 Canvas 和隐藏轮询，核心连同池从 758 行变为 181 行；页面默认素材从 2278495 字节减为 935038 字节，约减 59%，离线解码核对 30／42 帧与各 2.10 秒。原素材保留，图片回退不承诺任意 GIF 的精确时序；原生编码和 CSS 叠层不宣称像素完全一致。

Terminal controller/view/cursor code shrinks from 620 to 490 JS lines. Command parsing, filesystem, session, bounded document loading, history/completion and host window commands remain separate; browser layout/scrolling and a CSS cursor replace custom wrapping/backing/patch work. Older canvas mounting hosts receive an adjacent DOM surface without context acquisition. Native layout does not itself prove faster frames or identical wrapping. Music source modules remain separate but Vite now owns delivery; the optional Matrix visual remains lazy. About lifetime delegates resource cleanup only, not route/window state. Cyber shell loses card ownership; base card rules move into the list stylesheet, removing overridden glow/glitch definitions rather than deleting the current shared feedback effect.

终端控制／呈现／光标代码从 620 行变为 490 行，命令、文件系统、会话、文档上限、历史补全与窗口命令不合并；排版、滚动和光标由 DOM／CSS 承担。旧 Canvas 宿主以同级 DOM 适配，不创建上下文，不承诺排版像素一致或实测更快。音乐源码仍独立，构建器负责交付，Matrix 特效仍延迟加载；lifetime 只复用资源清理，不集中页面状态。Cyber 外壳移除卡片归属，删除被现有反馈覆盖的阴影／故障定义，保留当前发光层。

Cover edges reuse the existing responsive variants, static namespace and export checks; a disposable cache stores per-variant Sobel output. Client preparation now has no pixel readback and only three backing buffers. Exactly one matching edge is requested lazily/at low priority; this adds a request and does not guarantee lower total load time. No generated edge cache or original image bytes need changing in consumer source. Idle avatar WebP uses lossless encoding and retains 65 frames/8660ms at 764690 versus 886544 bytes. An unreferenced left-facing prototype was kept outside the runtime package. FFmpeg is a temporary maintainer tool; consumer builds acquire no dependency. Original assets retained for compatibility mean npm archive size is not claimed to shrink with page payload.

边缘图复用原封面派生和静态导出，客户端无像素回读、只剩三张 Canvas；按当前源低优先级请求一张边缘图，增加请求、不承诺总加载时间降低。无需修改用户原图或提交边缘缓存。待机 WebP 保留 65 帧／8660ms，从 886544 减至 764690 字节；未引用左向样稿不进入包。FFmpeg 仅是临时维护工具，不进普通构建依赖；包内保留原素材，因此页面体积节省不等于 npm 包缩小。

Focused tests cover native playback/error/visibility/teardown, terminal commands and safe reader DOM, legacy mounting, cover cache integrity/path boundaries, responsive image framing, Blob audio/session behavior and About/shared lifecycle. Existing browser terminal coverage was adapted but not executed. Native media and DOM appearance/performance require user-owned local/demo acceptance; no 100× or measured FPS gain is asserted. The source-tree comparison excludes AppleDouble archive metadata, tests, documentation and binary assets.

定向检查覆盖播放／错误／隐藏／销毁、命令和安全文本、旧宿主、封面缓存及路径边界、响应式构图、Blob 音频会话和 About 生命周期；已有浏览器用例已适配但未执行。原生视频与 DOM 的观感及性能仍需用户本地／demo 验收，不宣称百倍或实测帧率；源码行数比较排除归档元数据、测试、文档和二进制素材。

## 2026-12-07 About Contact command and decorative paint

User approved replacing the two crossing Contact lines with the terminal-command proposal and optimizing CRT/title/directory work, preserving other effects and excluding Decoder network changes. Contact is now a small standalone presentation component with the unchanged localized native anchor, decorative aria-hidden prompt/brackets and shared BlinkCursor; no text noise or connection-state claim is added. About's decoration adapter observes stable containers, not the orbiting runner, and does not duplicate the shared cursor binding. CRT fixed-alpha/opacity and title-beam transform mappings retain original numerical endpoints, periods and easing.

用户明确批准替换 Contact 两条穿字线并优化 CRT、标题扫光和目录装饰，要求保留其他效果且排除 Decoder 网络。独立呈现组件保留本地化原生链接，提示符／括号／复用光标对辅助技术隐藏，不增加文字乱码或连接状态暗示。About 适配器观察固定容器，不追踪移动光点，也不重复绑定共享光标。CRT 的固定色透明度及标题平移保留原数值端点、周期和缓动。

Selected non-browser checks cover stable-target visibility/pause/disposal, sampled alpha equivalence, sweep positions over multiple widths and existing About startup/shared lifecycle behavior. Built HTML is inspected for native links, localized accessible labels and decorative aria-hidden semantics. Browser visual acceptance and actual speedup remain unmeasured; no screenshot or browser regression is run by default.

所选非浏览器检查覆盖稳定目标可见性／暂停／销毁、透明度采样等价、多宽度扫光位置及原 About 启动／共享生命周期；构建 HTML 核对原生链接、本地化可访问名称和装饰隐藏语义。未默认运行浏览器或截图，视觉验收及真实提速没有实测。

## 2026-12-07 Shared clocks and resize ownership

User authorized the remaining reviewed candidates and the two boundary cleanups, preserving visuals and excluding Decoder network rendering. Terminal queued size notifications now share one frame; unchanged values retain resources, and changed padding invalidates only the cursor capture/layout as needed without reallocating its buffer. The explicit resize path remains synchronous. Home is the sole document/media lifecycle owner for the border; local visibility observes intersections only. ThemeFrame selects shared decorative cursors and music LEDs without importing audio. Tag links own disposable controllers; chrome measurement is source/target driven and restores prior inline properties. No new effect clock, user configuration, external dependency or Decoder network modification is introduced.

用户授权剩余候选项及两个边界整理，要求保留视觉并排除 Decoder 网络。终端尺寸通知按帧合并，不变时保留资源，仅必要时失效局部缓存，不重复分配光标缓冲，显式尺寸更新仍同步。首页独占边框页面／媒体生命周期，本地模块仅观察交集；ThemeFrame 选择共享光标和音乐指示灯，不导入音频；标签链接独立拥有可销毁控制器，导航测量按传入源／目标执行并还原样式。不增加效果时钟、用户配置、外部依赖，也不修改 Decoder 网络。

Non-browser focused coverage includes unchanged sizing, padding/DPR changes, burst coalescing, queued-work cancellation, original CSS restoration, per-link timer deduplication/teardown, shared decorative freeze/resume, and zero duplicate border document subscriptions. Article composition coverage was updated for the independently mounted decorations and verifies motion changes do not remount them. This is technical lifecycle/command evidence, not visual acceptance or measured FPS gains.

非浏览器定向检查覆盖相同尺寸、内边距／DPR 改变、通知合并、待执行任务取消、原 CSS 还原、单链接定时器与清理、共享装饰冻结／恢复、边框无重复页面订阅；文章组合测试补入独立装饰挂载，验证动画偏好变化不重挂装饰。以上是生命周期与命令层证据，不等同视觉验收或帧率实测。

## 2026-12-07 Remaining local-effect work

User authorized the remaining small-effect optimizations except Decoder network changes. Terminal cursor work uses a tiny DPR-aligned pixel patch rather than another full-terminal surface; numeric reveal hoists constant drawing state without a glyph atlas. Local CSS visibility ownership serves article decorations and Home border pause/resume. The border's active conic painting is retained: a diagonal-sized rotating texture could trade painting for substantially more surface memory, so this change does not claim an active-scan speedup. Progress-modal delay is retained while collapsed/hidden and released on teardown. Existing close/switch cleanup was already present; it was not a previously unbounded closed-modal loop.

用户授权处理剩余小特效，排除 Decoder 网络。终端使用 DPR 对齐的小块像素缓存，不引入整屏缓冲；数字解码只整理固定状态，不增加字形图集。独立可见性模块管理文章装饰及首页边框暂停。边框可见时仍按原锥形渐变绘制，避免旋转大纹理增加资源占用，因此不宣称可见扫光提速。进度弹窗补充折叠／隐藏暂停并保留剩余等待，原有关闭／切换清理本已存在，不把它描述为关闭后无限运行的旧缺陷。

Focused tests compare seeded numeric paint commands against a frozen pre-change fixture, test cursor restoration on a small software surface and through the controller, and cover visibility, BFCache-style freeze/resume, reduced motion, modal completion and stale callbacks. These are non-browser technical checks; they do not establish real font pixel equivalence or a measured frame-rate gain. Browser/visual acceptance remains user-owned under the validation policy.

定向测试对比固定随机种子的数字绘制命令，使用小型软件表面及控制器测试光标恢复，并覆盖可见性、页面冻结／恢复、减少动画、弹窗完成及过期回调。这些非浏览器检查不等于真实字体像素对比或帧率实测，视觉验收仍按验证策略由用户负责。

## 2026-12-07 White rabbit demand initialization and replay reuse

User asked to prioritize unused first entry, ordinary page repaint, replay without refresh and bounded retained resources, aiming for a 100× improvement without changing the effect. WhiteRabbit now starts with a zero-sized Canvas and creates its context only on an eligible trigger; JS imports, event binding and SVG remain eager as before. Inactive mount/resume/pause/reset does no Canvas acquisition, path sampling, geometry read or animation scheduling. This removes unused native Canvas preparation, not JavaScript loading.

用户明确关注首次进入但未展示、页面重绘、同页重复使用与缓存，目标为百倍优化。白兔 Canvas 初始 backing 为零，只在有效触发时创建上下文；脚本、事件绑定和 SVG 仍按原流程加载。未激活的挂载／恢复／暂停／reset 不创建上下文、不采样、不读尺寸、不排帧，消除的是无用 Canvas 准备，不是 JS 下载。

`effects/white-rabbit/rabbit-silhouette.js` owns native SVG-space sampling, with one save/identity-transform/restore scope and the unchanged 56-point grid. The controller retains only current-path normalized points/particle objects, updates original random values and scales positions at every trigger, and rewrites backing dimensions only when changed. Path changes replace that one shape; CSS size/DPR changes reuse it. Completion/leave/pause clears dirty pixels once and returns to SVG; ordinary repaint does not rerun preparation. Dispose releases backing/context/particles/listeners/frames; stale callbacks remain inert. There is no global/historical bitmap cache, extra frame loop or new site configuration.

独立采样模块只处理 SVG 空间的原 56 点网格。控制器按需保留当前 path 的归一化点／粒子对象，每次触发按原顺序刷新随机值并按尺寸缩放；尺寸不变不重设 backing。path 变更替换当前数据，CSS 尺寸与 DPR 变化无需重采样。完成、离开与暂停只清一次脏像素并返回 SVG，普通重绘不重播；退出释放 backing、上下文引用、粒子、监听和帧。没有历史／全局图片缓存、新循环或配置。

Four original modes, 1s duration, 30fps throttle, DPR cap, trajectories, glyph/color/glow and responsive placement remain. Reusing sine results and moving fixed font/alignment/shadow-color setup out of the draw loop preserves effective paint commands. Valid markup returns a controller before checking Canvas support; missing 2D on first use leaves SVG and avoids repeated acquisition, instead of returning undefined eagerly. The declaration and reference document this lazy fallback contract. The homepage adapter still owns grouped pause/resume and one resize listener; rain, mirror and avatar effects are unchanged.

四种模式、1 秒时长、30fps 节流、DPR 上限、轨迹、文字／颜色／发光及响应式位置保持。复用正弦计算、将固定画笔状态移到准备阶段后，有效绘制指令不变。合法结构先返回控制器，首次使用缺少 2D 时保留 SVG 并避免重复请求上下文，不再在挂载时提前返回 undefined；类型注释及参考文档已说明这一按需后备契约。首页适配器仍统一管理暂停／恢复与单一 resize 监听，代码雨、镜面及头像特效不变。

`tests/white-rabbit.unit.test.mjs` compares seeded paints against the frozen previous implementation through four modes, replay, resize/DPR and path changes. It covers idle nine-rabbit mounts, 100 replays, keyboard/pointer/touch, reduced motion, hidden/zero-sized hosts, unavailable Canvas, pause and final disposal, late callbacks and sampler restoration. The 100-replay case reduces hit tests from 5,600 to 56 and backing writes from 200 to 2, preserving random calls; this is a 100× reduction in those repeated operations, not a whole-effect timing claim.

针对性测试对照冻结原实现，覆盖四种模式、重复触发、resize／DPR、path 变化，以及九个未用实例、100 次重播、键盘／指针／触摸、减少动态、隐藏／零尺寸、上下文不可用、暂停／退出、迟到回调与采样状态恢复。100 次重播命中检测从 5,600 次降到 56 次，backing 写入从 200 次降到 2 次，随机调用不变。这是两项重复操作的百倍减少，不是整个特效或首页百倍提速。

User explicitly approved local Firefox checks without screenshots. Firefox 161.0.1 headless, viewport 1440×815/DPR 1, ran ABBA on the same complete Home through a local proxy. Each mode ran a real one-second animation and then a 500-trigger preparation batch. White-rabbit startup context requests were 9 before vs 0 after, with nominal initial backing dimensions 405,000 vs 0 pixels; these are dimensions, not measured resident memory. Across both samples per variant, 4,000 repeated preparations took 144ms before vs 38ms after (about 3.79× for that batch). After four rabbits were used, unused canvases retained zero dimensions and only those four had contexts. First-trigger and per-frame measurements were near the browser's 1ms timer granularity, so no reliable speedup is claimed for either; all four modes produced animation samples and no page errors. No screenshot, pixel-equality or whole-page-FPS claim is added.

此次 Firefox 检查有用户单独明确确认，不截图。使用 Firefox 161.0.1 无头模式、1440×815／DPR 1，通过本地代理按 ABBA 顺序访问同一完整首页。每种模式先运行真实一秒动画，再做 500 次触发准备批次。首次进入白兔上下文请求从 9 降至 0，初始名义 backing 尺寸从 405,000 像素降至 0，并非进程常驻内存测量。两次样本合计 4,000 次重复准备从 144ms 降至 38ms，批次约快 3.79 倍；仅实际用过的四只创建上下文，其余 backing 仍为零。首次触发与逐帧计时接近 1ms 时钟粒度，不据此声称提速倍数；四种模式均有动画样本且无页面错误，不添加截图、像素一致或整页帧率结论。

Raw observations and the isolated runner are kept locally under ignored `acceptance-results/rabbit-performance/2026-12-07-firefox.json` and `firefox-abba.mjs`. A preliminary native-focus probe had no animation callbacks and is not used for animation conclusions; final measurements used the component's pointer event entry and explicit equivalent reveal opacity. The existing dev server was retained; only the benchmark browser/proxy were closed. ARCHITECTURE, REUSABLE_EFFECTS, VISUAL_SYSTEMS and Unreleased changelog describe current behavior; user setup, starter manifest and historical release records require no change. Source/type/doc/static-output checks are separate from npm/starter publication.

原始数据及独立运行器保存在忽略的 acceptance-results/rabbit-performance。本次初步原生焦点探针没有动画回调，未用于动画结论；最终通过组件指针事件入口并显式施加等效展示透明度取样。保留原开发服务，仅关闭测试浏览器与代理。责任文档及 Unreleased changelog 已同步；用户安装、starter 清单及历史发布记录无相关修改，源码／类型／文档／静态产物检查不代表 npm／starter 已发布。

## 2026-12-07 Matrix rain offscreen work and Firefox comparison

User requested a 100× rain-performance improvement while the existing visible-effect contract remains in force. Source baseline is `f6a2f56`. A per-column tail-strip experiment was implemented and tested, then discarded: its local Firefox ABBA paint mean fell from 5.117ms to 4.506ms (11.95%), but added 162 canvases / 1,356,481 backing pixels and one 79ms steady-sample callback. This did not justify the added raster cache and lifecycle complexity. It is not the shipped/current implementation.

用户提出百倍优化目标；先前密度、速度、发光及镜面约束继续保留。基准源码为 f6a2f56。曾实现整列尾迹缓存并做对照，但平均绘制仅改善约 12%，增加 162 张画布及 1,356,481 像素 backing，稳定采样还出现一次 79ms 回调；收益不足以保留额外缓存和生命周期复杂度，已撤回实现与对应测试，不作为当前能力。

The retained change is the independent `effects/matrix-rain/glyph-bounds.js` metric helper and its renderer adapter. It measures every character once per font epoch, preserves ink/glow at edges and skips only fully offscreen paint calls. Column simulation, random ordering, visible glyph styles, head-atlas behavior, FPS configuration and mirror code/subscriptions are retained. Missing/unready font metrics use the existing native path. No new image buffer, feature switch or starter-managed implementation is added.

最终保留的是独立字符范围模块与代码雨适配：按字体失效周期复用度量，保留边缘墨迹／发光，只跳过完全不可见的绘制。运动、随机顺序、可见字符样式、列头图集、FPS 配置及镜面代码／订阅均保留；字体未就绪或度量不支持时回退原路径。不新增图片缓存、配置开关或 starter 受管运行时文件。

The user explicitly approved a local Firefox timing/frame-interval comparison without screenshots. Installed Firefox 161.0.1 ran headlessly with a fresh temporary profile and a local proxy over the existing dev server. Both variants used the full same Home page, a seeded rain RNG and unchanged mirror source. ABBA order used 6 seconds of warmup and 10 seconds of sampling per run, at actual viewport 1440×815 / DPR 1. Instrumentation measures synchronous rain paint work before shared subscribers; it does not wait for GPU completion. Weighted mean paint time was 5.435ms before and 4.876ms after (10.28% lower, about 1.11× throughput for that callback). Mean painted-frame interval was 25.349ms vs 25.062ms, essentially unchanged; active offscreen buffer count/backing pixels stayed at 4 / 2,038,800. These results do not demonstrate 100× acceleration, broad FPS gains or mobile behavior. The existing user dev server was retained; only the benchmark's own browser/proxy were closed.

此次浏览器检查有用户明确确认，使用已安装 Firefox 161.0.1、独立临时配置和本地代理，不截图、不改原镜面。实际视口 1440×815／DPR 1，按 ABBA 顺序每轮预热 6 秒、采样 10 秒；固定代码雨随机种子，保留完整首页。同步绘制回调均值从 5.435ms 降至 4.876ms，减少约 10.28%，并非百倍；采样不等待 GPU 完成，不能作为总 GPU 开销结论。帧间隔约 25.349ms／25.062ms，基本不变；活动离屏画布数及像素量保持 4 张／2,038,800，不推断移动端收益。保留用户已有开发服务，只关闭本次独立浏览器与代理。

Local raw observations and the isolated runner are retained under ignored `acceptance-results/rain-performance/2026-12-07-{offscreen,tail-strips}.json` and `firefox-abba.mjs`. They are local evidence, not a release gate or publication record. Targeted metric/renderer/head-cache tests cover geometry, visible ordering, random state, resize and lifecycle; ARCHITECTURE, REUSABLE_EFFECTS, VISUAL_SYSTEMS and Unreleased changelog describe only the retained change. Consumer setup and configuration are unchanged; npm/starter and visual screenshot acceptance are not implied.

原始数据与独立运行器保存在忽略的 acceptance-results/rain-performance 中，作为本地证据而非发布凭证。度量／绘制／列头针对性测试覆盖范围、可见顺序、随机状态、resize 及生命周期；责任文档只描述最终保留方案。用户安装与配置无变更，不声称 npm／starter 发布或截图视觉验收。

## 2026-12-06 Page performance, mobile reading and cover sampling documentation

Reviewed source range: `fd40097..f6a2f56` (the three source commits after 0.40.0). The explicit committed file list, rather than the clean worktree, was supplied to `suggest:docs`. Broad metadata matches include historical releases and maintenance guides; they are review candidates, not instructions to rewrite every document. No propagated-only documents were reported. This audit changes documentation only and does not claim npm/starter publication, browser acceptance or a measured performance gain.

核对范围为 0.40.0 之后三次源码提交 `fd40097..f6a2f56`，以显式提交差异调用建议器，不因工作区干净而遗漏已提交变更。按配置／路由、视图／样式、脚本／资源及测试入口逐项核对，广域命中的历史发布及维护文档只按职责审阅，不批量重写；建议器未报告仅传播命中的文档。本轮只修改文档，不改变运行时，不声称 npm／starter 交付、浏览器验收或实测性能提升。

| Area / 范围                                                          | Code and documentation disposition / 代码与文档处置                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home performance and retired navigation passage / 首页性能及移除转场 | Existing ARCHITECTURE, VISUAL_SYSTEMS, REUSABLE_EFFECTS and Unreleased upgrade notes retain rain atlas ownership, resize reuse, mirror shared frames, pointer-wake removal, avatar eligibility and direct navigation. The removed enableHomePassage field is absent from current public references/templates; Home previews and About Oracle retain their separate interaction-loaded player. 已有说明保留上述边界，不将移除首页跳转转场误写为删除全部播放器。                                                                                                                                 |
| Blog/Tag presentation and loading / 列表、标签与封面加载             | Correct ARCHITECTURE's stale claim that BlogCards was unchanged: it now supplies one shared highlight surface. Preserve the documented shared List rows and tag-only page chrome. Update all nine config-blog-list articles and matching templates: saved List leaves templates inactive; Cards activates covers and retains loaded images. 修正共用组件与实际加载方式，保留已有视图存储及无 JavaScript 后备说明。                                                                                                                                                                             |
| Independent Fragments / 独立片段场景                                 | StarCraftShell, its scene styles and pagination remain independent of Cyber effects; neutral pagination model/jump behavior is shared. Correct nine config-fragments articles/templates: only window/jump settings apply, style.* does not; feed dates/copy/share use detail URLs while old hash lookup remains supported; homepage preview uses three-entry pages with a separate archive link. Correct the outdated Chinese stable-link description in ARCHITECTURE. 保留 ID、讨论及旧哈希兼容，不再将八个赛博分页字段统称为片段有效配置；修正仍把首页分页器写成已显示条数归档链接的旧说明。 |
| Mobile article reading / 手机文章阅读                                | Existing article-tables helper/CSS and header-height observer explain static table wrappers, column widths and header-relative toast placement. Extend UPGRADING with these compatible changes and custom-CSS considerations. No scroll-chunk loading or background-blur change is claimed. 文章正文仍完整输出，不把表格修复等同于已确认解决手机空白。                                                                                                                                                                                                                                         |
| Cover intro / 封面入场                                               | Trace responsive candidates through BlogPost, hero-canvas and hero-intro. Correct BLOG_COVER_ASSETS to describe whole-image five-argument destination scaling, density-safe aspect ratio use and intro-only refresh; remove obsolete natural-pixel cropping wording. Existing hero tests check geometry/lifecycle through mocked calls, not real-device pixels. 保留 1.8 秒扫描／2.5 秒显现、缓存释放及图片请求边界。                                                                                                                                                                          |
| Controls and reusable network / 控件与网络模块                       | VISUAL_SYSTEMS records bundled All posts artwork and Fragment body-only button styling; correct its nine/eleven-palette inconsistency. REUSABLE_EFFECTS describes cached untransformed canvas client sizing instead of the stale viewport-only description. 图标不读取 Contact 配置，正文按钮样式不覆盖共用操作按钮。                                                                                                                                                                                                                                                                          |

Responsible references updated: [Architecture](ARCHITECTURE.md), [Visual systems](VISUAL_SYSTEMS.md), [Image assets](BLOG_COVER_ASSETS.md), [Reusable effects](REUSABLE_EFFECTS.md), and [Upgrading](../UPGRADING.md). CHANGELOG already records the three source changes and stays Unreleased. Root/package READMEs need no setup change; existing user configuration, manifest ownership and dependency/public API contracts are unchanged. Historical release ledgers remain historical. Existing tutorial templates are already manifest-owned, so no manifest extension is needed; generated starter delivery remains pending.

责任文档按上表更新；CHANGELOG 已覆盖三次源码改动且仍为 Unreleased。README／主题包说明无新增安装步骤，不塞入 Canvas 取样实现细节；维护流程、配置 schema、依赖接口及历史版本不受本轮文档修正影响。九语 demo 字典与 starter 源模板同步，不写入已发布 starter 分支，也不覆盖个人教程。仓库没有独立的 translations/ARCHITECTURE、VISUAL_SYSTEMS 等中文镜像；本轮延续已有文内中英并列说明及九语用户文档，未声称存在完整独立中文镜像。

Validation for this documentation-only audit is limited to metadata, changed-document formatting, demo/template equality and changed local source/document references. Runtime test/build results belong to the earlier source changes; browser, visual, Cloudflare and full-suite checks are not run as part of this audit.

本轮仅选择文档元数据、改动文档格式、demo／模板一致性及相关本地路径核对；不因文档修改重复执行构建、运行时测试或浏览器检查。校验通过不等于代码／文档语义自动一致，以上处置来自实现核对。

## 2026-11-14 Default installation, automatic build images and localized examples

按用户确认修正三类契约。九语 README 与安装教程恢复创建向导默认安装，只在读者主动跳过时补装；不改变默认语言、CLI 参数语义或预览图。图片 integration 的 dev/build 与 CLI doctor（含 CI）共用既有准备器，复用有效资源、补齐缺失/过期/损坏的衍生文件；显式 prepare-covers --check 和配置同步保留只读校验。原图丢失/非法、路径越界、清单非法和输出冲突仍阻断，不引入新配置或平台缓存依赖。

八篇教程与十四篇字典按语言逐篇修正通用配置、frontmatter、正文、注释、alt 和表格示例。明确演示 locales.zh、中文语言切换和中英真实默认值的内容保留，并用对应语言解释；配置路径、命令、URL、显式锚点和默认流程保持原语义。九语模板与 demo 源文同步，README 链接对应语言。PACKAGING_WORKFLOW 增加此翻译边界，防止把代码块整体排除在翻译审查之外。

责任说明同步 BLOG_COVER_ASSETS、ARCHITECTURE、TEMPLATE_ACCEPTANCE、MAINTAINER_WORKFLOW、主题包 README、UPGRADING 与 Unreleased changelog。自动 build/CI 补图明确标为尚未发布，不回写 0.36.1 或历史发布事实。选择图片准备/CLI、示例语法和安装流程、starter 一致性与静态分发检查，另做类型检查和一次主工程构建。没有浏览器/截图、全量套件或线上验收，不提交、推送、改版本或发布。

最终 19 项选定测试通过，文案收尾后重新验证其中 6 项教程/starter 测试。九语 198 篇教程/字典与模板一致，576 个 TypeScript 示例可解析，207 份文档中的 6,126 个本地文章链接（含锚点）有效，九份 README 预览图数量不变。starter 静态检查覆盖 273 个分发文件；111 份维护文档元数据、定点 ESLint、全仓格式与 diff 空白检查通过。类型检查 0 errors/0 warnings、2 条既有 hints；一次主工程构建生成 471 页。文档建议器 metadata errors 0，广域命中按上述职责处理，不改写无关视觉系统或历史记录。

## 2026-11-14 Release preparation, early static checks and isolated starter worktrees

按 0.36.1 阶段日志定位瓶颈后，仅调整维护工具。`release:flow prepare` 集中检查本地版本/lock/changelog/版本说明、收集含重命名的 NUL 分隔改动范围、运行虚拟 starter 静态检查和文档建议，并输出忽略目录中的 scope/message/结构化计划；不改版本、暂存、联网发布或授予批准。source 在耗时检查前再次执行新鲜的静态分发检查，同一调用显式选择该项不会重复执行。

`scripts/git-snapshot.mjs` 固定提交后批量读取 tree/blob，二进制与空文件保持原样，缺文件和 Git/解码错误分开。starter 静态视图以清单覆盖和保留的目标树为准，扣除废弃路径及不分发的旧文章，再复用 README 链接、消费者指引和元数据检查；主仓库存在但 starter 缺失的链接不再漏过。

starter 生成/安装/审计/doctor/build/正常提交/可选推送移到系统临时目录中的独立 worktree，main 分支、依赖、开发服务与构建目录不切换或恢复。成功只移除本仓库注册且路径受限的干净工作树；失败保留现场，不 force 清理。源引用漂移、钩子改变已测内容或非受管暂存内容阻断提交/推送；失败后的分支占用与人工检查/清理方式同步到维护指南。

责任文档：RELEASE_TOOLS、AI_WORKFLOW、MAINTAINER_WORKFLOW、VALIDATION_POLICY、PACKAGE_RELEASE、DOC_SYNC_WORKFLOW、AGENTS 与本记录。消费者 README、九语教程/字典、视觉系统、运行时代码及历史发布证据不受本次维护契约影响，不额外改写；维护脚本不加入 starter 清单。选择批量读取、静态失效链接、准备范围、隔离目录、失败阻断和真实 Git 钩子的针对性测试，以及 lint、文档元数据和临时夹具清理后的格式检查。不执行真实发布、浏览器或部署检查；不升级 npm 版本。

## 2026-11-14 Publishing guides, design articles and 0.36.1 preparation

以 main `91877fe` 之后的当前工作区为核对范围。运行时七项修复沿配置入口、图片集成/CLI、文章路径/分享图和效果生命周期追踪，责任说明落在 ARCHITECTURE、BLOG_COVER_ASSETS、REUSABLE_EFFECTS、VISUAL_SYSTEMS。九语 README 保留首次安装、默认 CLI、写作、部署、升级和预览图；八篇教程与十四篇配置字典说明实际代码，不要求读者回 README 查细节，分发模板按 manifest 保持一致。

旧文章每语言保留十篇，各自保持职责和 slug；欢迎文章改为八篇教程与字典入口，保留独立架构/路由/五篇页面工具设计短文。删除三篇重复或过时文章：升级模型、Hello World、社区长欢迎词；不清理素材，不改变个人博客文章。旧文手填的 wordCount/tokenCount 和已不展示的 latency/confidence 示例值移除，恢复自动统计。欢迎文章是 starter 的直接源，不新增重复模板；其他设计文章不进入 starter。

本次准备 0.36.1：将相关字典/图片教程的未发布提示收敛到明确的 0.36.1 与 0.36.0 边界，更新 CHANGELOG、UPGRADING 和版本索引。默认流程、公开配置字段与消费者文件所有权不变。维护/发布政策、agent 入口和历史发布记录无需重写；历史审计中的旧命令只作为当时记录保留，不是当前操作入口。

选定检查与交付范围见 [0.36.1 源码记录](releases/0.36.1.md)。本节记录文档处置，不预先声称技术检查或发布成功；新执行结果、源码/npm/starter/公告身份及阶段计时保存在会话证据与最终 GitHub Release。demo 验收仍由用户负责。

## 2026-11-14 Article motion preferences and build-scoped content index

继续修复已核实的第六、七项。文章脚本将复制、章节链接、图片预览、阅读进度保留在页面作用域；独立 motion 模块监听系统偏好，只销毁并重建封面、网络、Red Queen 和依赖偏好的交互组。旧 idle/load/timer 工作取消，pageshow 复核缓存页面期间可能错过的设置变化；最终退出移除监听。Red Queen 的减弱动画隐藏状态在销毁时恢复，保证恢复正常偏好后能重新显示。没有改素材、CSS、正常启动延迟或公开配置。

标准文章路由通过纯函数 article-paths 在一次数据准备中建立语言分组、ID 集合和 slug 译文映射；每组只排序一次，用最新四篇候选排除自身后保留原有三篇推荐。菜单缺译文仍回目标语言列表，SEO 只列实际存在的已启用译文。两个链接策略分别保留；路由直接给 BlogPost 传入现有 menu/SEO 属性，避免渲染阶段再扫描集合。独立/自定义 BlogPost 的自动发现及显式空映射规则不变。没有全局内容缓存，后续调用随内容或语言变化重新建立数据。

文档定点更新 ARCHITECTURE、REUSABLE_EFFECTS、VISUAL_SYSTEMS 与 Unreleased changelog；九语文章字典说明实时偏好行为，并逐字同步 starter 模板。总入口、其他字典、CLI/README、维护流程和历史发布记录无相关契约变化，不作重复改写。运行时新模块随主题包目录分发，不复制到个人 starter；包文件检查补齐必需路径。

28 项选定测试通过，覆盖偏好双向切换、迟到回调取消、idle/load 两种启动方式、缓存恢复、失败隔离、Red Queen 可见性恢复、推荐顺序/同日稳定排序、嵌套 Unicode slug、缺失译文、菜单与 SEO 差异、内容更新及 starter 一致性。3,000 篇模拟集合只遍历输入一次，slug 与译文路径计算次数随输入/唯一 slug 线性增长；这不是实际构建耗时基准。类型检查 0 errors/0 warnings、2 条既有 hints；定点 ESLint 和包文件检查通过。一次主工程构建成功生成 498 页。未运行浏览器/截图、全量套件或线上验收，未改版本、提交、推送或发布。

## 2026-11-14 Reliability fixes: metadata, optional images and media teardown

按用户确认，仅修复五项已核实问题：文章页与分享图端点共用作者归一化；关闭 Fragments 后图片扫描、dev 更新、build 校验和 CLI 准备遵守同一开关；Red Queen 独立管理解码器与迟到帧并限制失败重试；博客每页数量在配置入口与运行时适配器验证为正的安全整数；首页走廊预览清除失败模块缓存并忽略过期激活的失败。没有更换素材、CSS 或正常播放参数，也没有新增配置字段、改变默认语言/CLI 用法。动态减弱动画监听和文章构建遍历优化不在本轮范围。

模块边界落在 utils/article-author、utils/blog-pagination、covers/project 和 effects/red-queen/decoder-pool。图片 collector 不自行加载项目配置；根 integration 只传已有开关，不接管图片状态。正常分享图、默认分页 10、原图/旧派生文件保留和成功模块复用均保留。Red Queen 的资源释放断言来自模拟解码器测试，不冒充浏览器内存测量或视觉验收。

文档同步 ARCHITECTURE、BLOG_COVER_ASSETS、REUSABLE_EFFECTS、VISUAL_SYSTEMS 和 Unreleased changelog；九语 config-blog-list、config-fragments 与图片教程共 27 篇定点更新，并逐字同步 starter 模板。README 的命令、首次流程与预览图保持原样；历史发布记录、维护政策和素材归档不回写。新增模块由包目录自动分发，打包检查补充其必需路径，不复制到个人项目。

33 项选定测试通过，涵盖实际分享图端点、非法分页、关闭/重开 Fragments、真实 CLI 的只读图片检查、解码失败/超时/迟到帧、预览失败重试、已有配置及 starter 模板一致性。类型检查 0 errors/0 warnings、2 条既有 hints；定点 ESLint、包文件检查和文档元数据检查通过。仅运行一次主工程构建，498 页成功。未运行全量单元套件、浏览器/截图、线上服务或部署检查；没有版本升级、提交、推送或发布。

## 2026-11-13 Release handoff, announcement orchestration and timing

以已发布 0.36.0 的 main `903f2a2182adc3586d20e35376e5e050e857c4c0` 为基线，仅调整维护工具和流程。新增 release:flow 的 source/announce 两个默认计划入口：source 在共享 session/lock 内执行选定检查和既有 npm 前置机制，接正常提交钩子、提交树核对、结构化 starter 预检、推送核对及单次上传/下载验证；announce 从已审阅的 notes/receipt 重新核对身份后接精确源 tag、Release 和原完整回读。没有嵌套调用持锁 CLI，没有缓存历史通过结果；上传已接受后仍只读恢复，不能重跑 source 上传。原 prepare/verify 保持只读，starter 的安装审计/doctor/build 未削减。

maintainer-timing 以时间区间并集统计阶段覆盖，区分 session wall、operation、session.run 子命令、实际 verifier 退避等待、evidence、阶段间及锁等待。命令/等待是 operation 子集，不重复相加；子进程网络耗时不冒充 CPU 或 npm 传播。进程之外的 agent/tool 往返需单列，旧 summary 缺字段展示 not recorded。保留原重试次数、间隔、请求超时与错误分类。

文档按职责同步 RELEASE_TOOLS、AI_WORKFLOW、MAINTAINER_WORKFLOW、VALIDATION_POLICY、PACKAGE_RELEASE、DOC_SYNC_WORKFLOW、CHANGELOG 与本记录。README、消费者教程、架构/视觉/图片规范和薄 agent 入口无交付契约变化，不复制维护命令；starter manifest/模板和包版本保持不变。针对性单元覆盖顺序、检查/钩子/源漂移/推送失败阻断、公告部分恢复、旧/新计时及共享锁；隔离 Git 用真实提交钩子，npm 上传与远程推送均为替身。未执行真实发布入口、提交/推送、tag/Release、浏览器或部署检查，不发布新的 npm 版本。

本轮 62 项针对性测试通过；Windows 沙箱首次阻止 junction 与 Git 钩子 shell，随后在沙箱外对同一组隔离临时测试重跑通过，未跳过相关用例。lint、110 份文档元数据、全仓格式与 diff 空白检查通过。文档建议器核对 24 条路径，direct-hit 103、propagated 2、metadata errors 0；按上列职责处置，未将广域命中等同于全部改写。未运行全量测试、主工程构建或 demo 回归。

## 2026-11-13 Retrospective documentation workflow and engineering notes

审阅边界：基线 `3d88682f2da8d4a6a5468867288bc77940f18a7c` 与其后的当前工作区，覆盖持久图片、About 首屏/工具加载、文章封面/数学样式、Fragments 图片/分页及模块拆分。没有把已提交的维护发布优化重复当成待发布主题功能。`suggest:docs -- --json` 初次输入 81 条变更路径，文档补齐后为 101 条；direct-hit 109、额外 propagated 0、metadata errors 0。广域 scope 已命中全部候选，不能据此要求重写每份文档；按职责作以下处置。

| 文档职责/发布面                                                         | 本轮处置                                                                                                                                                         |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BLOG_COVER_ASSETS                                                       | 沉淀持久化/哈希/候选尺寸/DOM Canvas 复用/稳定标记等选择理由与限制；增加排错表及 Fragment/Home 源码—测试映射；更正 custom srcDir/publicDir/base 与标准 CLI 的边界 |
| VISUAL_SYSTEMS                                                          | 增加报告解读与证据边界、About 启动/样式/字体/取消激活机制及源码职责；修正 About 配置来源指向包内适配器，而非根诊断 fixture                                       |
| anglefeint 中文总览                                                     | 补当前未发布改动的中文技术导览与规范文档链接；纠正 0.27.0 仍未发布及默认远程模板验收的过时当前态描述，不据此声称新的 registry/部署结果                           |
| CHANGELOG                                                               | 将未发布主题条目移到顶部，和仓库中已可用但不需 npm 的维护工具分开；删除错指 0.34.0 的待发布说明；既有版本发布事实不改写                                          |
| 九语 Guide 5 demo/template                                              | 定点补本地/public/相对图片、原图保留、准备命令、派生文件提交、部署只读校验和格式/懒加载边界，并标注未包含于 0.35.0                                               |
| 九语 Guide 2 demo/template                                              | 补文章详情及 Fragments 共用同一图片流程，并链接当前语言 Guide 5；不新增第二套操作或配置                                                                          |
| ARCHITECTURE / UPGRADING / MAINTAINER_WORKFLOW / 九语 README/npm README | 复核本工作区已有的所有权、升级准备、打包及用户步骤描述；当前轮次以规范细节/教程补齐为主，不重复拷贝机制正文                                                      |
| REUSABLE_EFFECTS、配置/策略/薄 agent 入口与其他教程                     | 现有视觉 API、配置字段、验证授权与发布原则没有新增变动；scripts/effects 的样式 loader 是运行时辅助，不误列为新的视觉组件                                         |
| 历史 releases、素材归档与营销说明                                       | 保留各自历史/产品职责；不以新的本地实现回写旧发布记录，不把技术整理宣传成已上线性能成绩                                                                          |

实现对照沿原始输入/配置 → 准备与集成 → 页面/脚本/样式 → 既有测试契约核对。优先复用既有规范文档，未新建平行的性能实现手册。About 明确说明 `?url`/样式就绪、字体栅格化顺序、成功样式复用与失败重试，且销毁守卫取消的是激活结果，不承诺已取消网络请求。图片文档明确质量 80 为有损目标、1200px 上限/DPR 取舍、远程/矢量/动画/自定义布局回退，以及旧 dev 进程与新清单竞争的排错方式。

本轮新执行：49 项新增本地链接/锚点、源码元数据依赖及定点教程目的地检查通过；包 CLI 的 `prepare-covers --help` 用法与示例一致；元数据/格式及 diff 空白检查作为文档收尾。上述最近技术轮次的测试、类型与构建证据保留在各节，不冒充本轮重新执行。未跑全量教程正文比对、demo 遍历、浏览器/截图、真实评论或线上/部署/registry 检查；没有改运行时代码、升版本、提交、推送或发布。

## 2026-11-13 Module-boundary review of pending performance changes

按用户要求检查这几轮未提交改动，确认两处跨层耦合及一处重复规则：原 fragment-images 同时承担源扫描/路径、Satteri 编译和最终 HTML；总 integration 用 onUpdate/可变变量转接图片模块内部状态；封面和碎片分别拼装 fallback/srcset。将其拆成 fragment-sources、fragment-markdown、fragment-render 三个职责模块，页面只引用 renderer；公共 responsive.mjs 和 types.d.ts 定义图片选择规则/清单形状；blog-cover 保留集合 filePath 适配。删除未发布的旧混合模块，不保留无调用的转发壳。

图片 integration 内部管理准备状态、缓存清单快照、虚拟模块与 Markdown 配置，根 integration 只传现有数学开关。快照仅在准备/更新后重算，不对每份 Markdown 重建整个清单，也不增加全局状态或第二套编码器。编码、文件名、派生图片、公开命令/配置与页面视觉行为不变。依赖闭包检查确认 fragment-render 仅引入 responsive 与 node-html-parser，不含文件系统、Markdown 源解析或 Satteri；fragment-sources 不含编译器/页面渲染依赖；根入口无图片状态中转。

同时复核 About：窗口控制、正文交互、工具控制器、按需样式 loader 已各有明确生命周期；DecoderForm 为共享表单，DecoderWorkbench 为独立页样式/背景包装，未将不相同的 Oracle/decoder 状态机强行合并。延迟初始化的关闭/切换/销毁守卫保留，7 项既有 About 启动单元回归通过。图片相关 9 项单元与两项真实静态构建通过，覆盖 dev 更新、持久数据、Blog/详情、Fragments/Home、base 和 Markdown/MDX/数学样式。主工程 291 页构建通过（26.96s），随后快照缓存调整由同一组图片单元/两项隔离构建再验证；Astro 455 文件零错误/警告、1 个既有 e2e 类型提示。打包文件清单与 lint 通过，文档/格式按本轮收尾。

更新 ARCHITECTURE、BLOG_COVER_ASSETS 的模块图谱与本记录；源码文件重命名同步调用方、单元导入及打包断言。README/教程/配置/升级/发布政策和视觉说明不受此结构重构影响，不追加用户步骤。此前工作完整保留；没有浏览器、截图、线上/部署检查、提交、推送或发布。

## 2026-11-13 Fragment responsive images and per-page math (local preparation)

按用户确认将本地碎片图片纳入原持久派生链：prepare-covers 收集 Markdown 图片、引用式图片和 HTML img，解析 public 根路径/相对路径，忽略 frontmatter/代码/远程及 data URL；源文件与原链接保留，动画/SVG 不转成静态图。复用现有质量/宽度规则、哈希校验、原子写入、路径/链接边界、dev/local doctor 准备与 build/config sync/CI doctor 只读验证。引用仅来自碎片的派生文件也纳入静态复制与 starter 清单枚举，不增加复制式消费者实现或站点配置项。存储目录沿用 src/assets/blog/covers，不新建第二套图片缓存。

通过公开 Satteri MDAST 插件 API 将支持的碎片图片编译为稳定源标记；Feed/Home 从当前虚拟清单解析最终 URL 并移除标记，避免只改图不改 Markdown 时沿用编译缓存中的旧哈希 URL。输出 srcset/sizes、async 解码与缺失宽高；已有尺寸保留，单边尺寸按源比例补另一边。每页首图 eager/high，其他图及首页缩略图 lazy，首页只传递受限的同源派生候选。相对 SVG/动画仍交给原 Astro 路径处理。Feed 以容器一次渲染每张卡片并复用 HTML，仅当当前页有实际公式且数学开关启用才引入 math.css；评论、分页、锚点与正文代码保留。

本地准备从原 16 源/80 派生扩展到 20 源/87 派生，新增 7 个文件，原图未修改。首次主构建发现旧 dev 进程将清单覆盖回旧库存，停止该进程并重新准备/只读校验后通过；没有绕过构建校验或更改部署行为。22 项相关单元测试、3 项隔离静态构建测试通过，覆盖原封面复用/修复/边界、碎片 Markdown/HTML/引用、动画/SVG、尺寸、源变更但不重新编译、带 base 的分页及首页共享、数学按页加载、既有九语分页/开关/评论标记。主工程 291 页构建通过（32.37s）；Astro 451 文件零错误/警告、1 个既有 e2e 类型提示；打包 CLI、相关 lint 通过。没有浏览器/截图/视觉测量、真实评论、线上 PageSpeed 或 Cloudflare/demo 检查，不宣称具体 LCP/CLS/分数改善。

按源码职责同步 BLOG_COVER_ASSETS、ARCHITECTURE、VISUAL_SYSTEMS、UPGRADING、CHANGELOG、九语 README/npm README 与打包必需文件断言。教程中的发布/准备操作和配置结构未变，历史记录、发布工作流与薄 agent 入口不变；上轮 Blog/About 工作完整保留。文档元数据与全仓格式按本轮收尾，没有提交、推送或发布。

## 2026-11-13 Article responsive cover and conditional mathematics (local preparation)

按用户确认优化可控资源，沿用现有持久封面清单/宽度配方，不更改原图或部署流程。文章路由将公开 post.filePath 交给 BlogPost，主封面使用原生 srcset/sizes、原尺寸占位和 eager/high 优先级；自定义调用缺 filePath 仍回退原 URL。hero Canvas 等待/复用该 DOM 图片，以 naturalWidth/naturalHeight 保持源图裁剪，覆盖已缓存、后续加载和响应式候选切换；删除独立 new Image 原图路径。扫描/像素化/背景与光带保留，正文图片和相关推荐维持原处理。

BlogPost 通过公开 Astro.slots.render 一次渲染正文，复用 HTML，构建时用现有 node-html-parser 识别实际 anglefeint-math/katex 元素，数学开关开启且有公式才输出 math.css。不从 Markdown 的美元符号猜测，不引入客户端发现/加载层；Fragments 全局开关控制样式的既有规则不变。无配置项、依赖、图片配方或生成资产变化。红皇后和第三方统计本轮不变，不将晚启动请求链解释为正文阻塞。

技术证据：14 项相关单元测试通过，包含图片缓存/加载/切换/销毁与自然尺寸、数学/MDX/注释/代码/价格检测及持久封面生命周期；一次隔离 Astro 静态构建通过，在带 base 的 Blog/Tag 与详情页核对持久 srcset、eager/high、无独立 Canvas 源、普通/公式/MDX/no-cover 正文及数学 CSS 条件，原封面文件逐字节复制且清单未被构建修改。主工程一次构建 291 页（28.23s），Astro 447 文件零错误/警告、1 个既有 e2e 类型提示。相关 lint、文档元数据和全仓格式按本轮检查收尾；没有浏览器、截图/视觉测量或线上 PageSpeed 复测，不宣称具体分数/CLS/SI 改善。

同步 ARCHITECTURE、VISUAL_SYSTEMS、BLOG_COVER_ASSETS、CHANGELOG、九语 README 和 npm README 的当前未发布范围。Guide 2 的原图路径、准备/提交/部署操作未变，其他教程、配置/升级/发布政策、agent 入口及历史证据不变；上轮封面及 About 改动完整保留。没有提交、推送或发布。

## 2026-11-13 About immediate reading and tool loading (local preparation)

按用户确认删除 About 正文段落/引用/manifest 的 opacity/translate 入场与对应 observer；窗口栏 SSR 即占位，按钮绑定后启用、销毁时禁用，不再切换整条栏的 hidden。分节标题保留完整的流内文本占位和可访问文本，仅在 aria-hidden 绝对定位层打字，完成/销毁恢复全文，减少长标题换行导致的布局变化。终端背景、光带和已有工具视觉保留。

Oracle → 动态 oracle-player → 按需 passage/font CSS → 字体就绪 → 播放；pointer/focus 可预热，未交互不启动请求。About 弹窗 → 动态 decoder-tool → 样式就绪 → 共享 DecoderForm/控制器，关闭/切换/销毁用 revision 守卫阻止过期启动，错误显示现有本地化提示、重开可重试。独立 DecoderWorkbench 作为带样式/背景的薄包装保留。首次构建发现 Astro 会将普通动态模块 CSS 提前加入页头，后改为公开 `?url` 资源和小型共享 stylesheet 加载器，并重建核对；没有改上游源码。样式成功后保留复用、失败移除链接并允许重试。

本地证据：24 项相关 About 启动/竞态/样式加载与现有解码单元测试通过；最终构建 291 页（27.28s）。直接读取九语静态 About 产物，确认窗口栏无 hidden、按钮初始 disabled、无正文 reveal 规则，Oracle/解码器核心 CSS 不在初始 stylesheet 链接中、字体资源路径有效，独立 Decoder 初始样式保留；About-runtime 配置校验九页通过。新工具依赖为动态导入，独立 decoder clock 产物仅 244 字节；共享光标等基础 CSS 仍可由初始公共 chunk 引入，不宣称全部工具相关样式都已后移。代码/文档格式、lint、类型和元数据结果随本轮检查记录，不将静态产物检查视作视觉/CLS 实测。

同步 ARCHITECTURE、VISUAL_SYSTEMS 和 CHANGELOG 的未发布行为说明。复核 REUSABLE_EFFECTS：新增 loader 是 scripts/effects 下的运行时辅助，不是 packages/theme/src/effects 下新增视觉 API，原视觉 API/适配器契约未变，无需新增视觉条目。README/教程/配置/升级/发布政策及历史记录不受本轮 About 行为影响，不额外改写；保留上轮尚未提交的封面工作。没有浏览器、截图/视觉测量、Cloudflare/demo/Giscus 或新 PageSpeed 检查，没有提交、推送或发布。

## 2026-11-13 Persistent Blog List covers (local preparation)

以 `3d88682f2da8d4a6a5468867288bc77940f18a7c` 为基线，按用户确认执行独立于部署缓存的封面派生方案。`covers/prepare.mjs` 扫描现有默认封面池、新 originals 池与文章 heroImage 本地引用，原路径/原图不变，原比例 WebP 80 派生宽度及源/规则/输出哈希保存在项目 `src/assets/blog/covers/`。当前 16 张封面生成 80 份持久文件；重复准备 0 编码、80 复用，坏/缺单份仅补该份。SVG/多帧保留原始格式，EXIF 自动转正，小源不放大。原型错误来自 Windows 短路径别名与测试直接打开图片留下的原生文件句柄，已规范路径、用内存读取测试图片并重跑通过；没有修改上游实现。

链路：package CLI/dev/local doctor 准备 → manifest 与生成文件提交 → build/config sync/CI doctor 只读核验 → Vite 私有虚拟清单以公开 content filePath 关联文章 → BlogCards 原生 img/srcset → build 原字节复制至 `_blog-covers`。不通过 Astro Image 二次转换，不需部署缓存/图片服务器，不改详情页图片、头像 GIF 或视觉样式。前两个实际封面 eager/high、其他 lazy/auto，List 隐藏模式可能仍下载这两个候选的原生行为已说明，不以新客户端发现层掩盖该取舍。

包文件列表增加 src/covers，原 starter 十一个脚本和依赖更新器不变；local doctor 在原检查前准备，CI doctor 只验，兼容本地旧版本 upgrade 后调用新 doctor。starter manifest 管理空 originals 占位，并通过 starterCoverFiles 显式列出自己 doctor 生成的清单/文件进行暂存；不复制 demo 清单或覆盖消费者原图。独立安装工具先准备后执行默认构建，包内 CLI 清单加入新运行时文件。

文档职责同步：新增 BLOG_COVER_ASSETS 源码/生命周期/测试映射，更新架构、视觉、维护、升级、CHANGELOG、九语 README/npm README 和九对 Guide 2 demo/template，均说明未包含在已发布的 0.35.0。工作流/验证/元数据/薄 agent 入口、其他教程和历史发布记录没有执行政策或消费者说明变动，保持不变。建议工具按新增运行时/CLI/manifest 和文档输入路由核对；初次新文档 scope 使用不支持的 assets 值，已修正为 visual-system，元数据检查通过。没有升版本、提交、推送或发布，也没有浏览器、截图/视觉测量、线上 Pagespeed/demo/Giscus/Cloudflare 检查。

本地证据：29 项相关单元/CLI/doctor/starter 回归及 1 项真实隔离静态构建通过；后者无预存 Astro 缓存，验证带 base 的 Blog/Tag 原生 srcset、两张 eager/high、其余 lazy，以及部署文件与持久源逐字节一致。主工程一次构建 291 页（28.81s），导出 162 文章/165 碎片/9 About；Astro 440 文件零错误/警告、1 个既有 e2e 类型提示。独立打包安装/审计/CLI/默认构建通过，审计零已知漏洞。九对 Guide 2 正文与本地文档引用通过。改动文件 lint、109 文档元数据及全仓格式检查通过。现有主工程产物另核对 10 张列表封面、2 张 eager，以及 50 份实际被文章引用的派生文件逐字节复制；全部 80 份本地池派生文件只读检查有效，没有要求未引用的池图片也部署。不以这些结果宣称 PageSpeed 分数或人工视觉验收。

## 2026-11-13 Batched release administration (maintainer-only)

基线 `37d81f30a096c5dd91b33521b8e847ad4ed21fa1`。按用户要求，减少零散身份查询、临时公告脚本和重复收尾提交，保留必要技术检查与提交钩子。新增根维护脚本 `scripts/release-closeout.mjs`、npm `release:closeout` 和工具目录入口：prepare 批量读取当前 Git/npm/starter 身份并生成忽略目录中的公告/观察凭证；verify 重新读取身份并核对远程源码标签、已公开稳定 Release 及完整公告正文。只读查询可并行，CLI 复用现有维护锁；它不上传/安装/提交/推送/创建标签或 Release，不运行测试/构建/浏览器，也不下载 npm 包来重复既有下载核验。既有发布、恢复、starter doctor/审计和 pre-commit 保持原实现。

链路映射：`package.json`/`release-tool-plan.mjs` 独立能力 → `release-closeout.mjs` 参数与身份断言 → `maintainer-session.mjs` 原锁/阶段记录 → 版本正文/显式指定 summary → 忽略目录的新 notes/receipt → GitHub Release 只读读回。`tests/release-closeout-tool.unit.test.mjs` 覆盖参数、正文链接、成功往返、脏/未推送工作区、源码/标签/锁/registry 漂移、草稿/错误正文、路径越界及公告被改写；原发布规划测试补工具目录和保留钩子断言。凭证只表示观察到的身份，不能作为技术检查通过缓存；历史会话中的失败仍保留，不复制原始日志/环境/命令参数到公开公告。

同步 RELEASE_TOOLS、PACKAGE_RELEASE、MAINTAINER_WORKFLOW、AI_WORKFLOW、VALIDATION_POLICY、DOC_SYNC_WORKFLOW、CHANGELOG 与本记录：发布前准备 changes/兼容/检查计划，动态 refs/耗时集中进入公告与本地凭证；只有实质纠正或明确维护的账本事实需要一批收尾文档提交，仅受管输入改变才重新同步 starter。不自动降低安装/构建等级，也不取消 hook 的重复检查。

建议工具已按新脚本/目录/npm 命令及责任文档路由核对。AGENTS/CLAUDE/Cursor 入口已有指向现行工具/流程的委派，无需复制新命令细节；架构/视觉、九语 README、npm README、demo/starter 教程、用户配置与历史版本记录没有消费者行为变化，保持不变。元数据协议未改变。没有包内运行时、依赖、starter manifest/脚本改动，不升版本、不发布 npm，也不因这项维护改动同步 starter。

本地验证通过：31 项新旧针对性测试，包含真实临时目录/junction 防越界与本地 CLI 子进程；改动脚本/测试 lint、108 文档元数据、全仓格式、八份责任文档的本地链接、CLI 帮助及 diff 空白检查。只读查询已发布 0.35.0 的官方 npm 完整元数据，确认新适配器使用的 latest/source/integrity 字段结构，未安装或修改发布。成功收尾与失败场景通过注入的 Git/npm/GitHub 响应核对，未对现有 GitHub Release 重写/重新公告，未运行真实新版本发布来测量省时。未提交/推送，原有 hook 与发布/恢复/同步实现保持未修改。

## 2026-11-13 0.35.0 authorized delivery

用户在上述文档核对完成后，授权必要技术检查并发布 npm/starter。源码 `3a63a6c588d2e335f57fc23ada927d4668ab0d12` 完成 32 项针对性测试、workspace、类型、lint、291 页构建与元数据/格式/局部静态输出核对；独立打包安装/审计/CLI/默认构建通过。npm 0.35.0 仅上传一次，初次及两次只读核验因 registry `TAG_PENDING` 超时，第三次只读恢复匹配 latest、源码、SHA1 与下载完整性。随后交付 starter `b93d5b6e53084f8ea774141b73abb520ea4d7dd2`，依赖范围/锁分别为 `^0.35.0`/`0.35.0`，安装审计、doctor/build、推送与 main 环境恢复通过；三处阻断审计均零已知漏洞。没有浏览器、线上 demo/Cloudflare/Giscus 或完整矩阵验收。实际 refs、耗时与公告入口集中在 [0.35.0 发布账本](releases/0.35.0.md)，本次只补维护记录，不再次发布 npm 或同步未改变的 starter 受管内容。

## 2026-11-13 Homepage Fragments, avatar archives and article presentation (local)

### Review boundary and routing

按用户要求完整执行文档工作流。源码基线为 `b6c303a`，审查 `b6c303a..81c3764` 四次素材归档提交，以及本次工作区全部已跟踪和未跟踪改动。初始输入共 224 个路径，不以最后一个提交或空暂存区代替完整范围。未把忽略的生成草稿和验收日志当作维护文档。

`suggest:docs` 首次经 npm 传入全部路径触发 Windows 命令行长度限制，未成功完成。随后每批 35 个路径直接调用同一个 `scripts/suggest-doc-updates.mjs`，七批全部成功；JSON 结果合并后直接候选 107 份，传播后没有额外的独有候选，元数据错误为零。宽泛 package/visual/docs 域命中了历史发布记录，不代表这些记录应重写。初始输入、各批输出及候选合并结果保存在忽略的 `acceptance-results/doc-sync-1113-*`；它们是本地过程证据，不是发布凭证。

### Code-first findings and document dispositions

| 核对链路                                                                                 | 当前代码事实                                                                                                                                  | 文档处理                                                                                                                       |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Article schema → metrics → article route → BlogPost → prose CSS                          | 字数/tokens 独立覆盖；旧阅读时长/latency/confidence 字段仍接受，标准页面不显示；正文、标题和面板不再透明度入场或呼吸缩放                      | 同步九语 README、npm README、九语 Guide 2 demo/template；架构说明兼容边界，视觉说明背景网络/标题光带仍保留                     |
| fragments switch → locale sort → latest three → Astro render/container → preview utility | 沿用既有开关；关闭或当前语言为空时无入口；构建时只渲染三条；提取文本/首张有效图片/首个代码块，保留代码缩进并限长                              | 补九语 README 与九语 Guide 5 demo/template 的未发布说明；架构增加源码/测试映射；完整 feed 与首页裁切明确区分                   |
| FragmentSignal → disclosure/controller → CSS                                             | 原生 details/summary；展开层自然覆盖入口；无顶部标题/描述/假信号条/每卡箭头；数量和归档箭头共用单个链接；关闭、焦点、头部边界与播放器状态独立 | 更新视觉事实和架构职责，记录等高预览、整卡反馈、对角 L 边框及关闭按钮位置；未给截图外观作验收结论                              |
| Avatar assets → eager decode → reversible Web Animation → cleanup                        | 默认原朝向 GIF；预加载 PNG strip，正向停在眼笑，退出从当前帧倒放，再恢复敲键盘；快速重入续播；减少动效使用静态图                              | 修正 hover 归档 README 中“每次从头播放、离开直接恢复”的过时描述；原图、镜像、正反 GIF 与帧完整保留；分清归档导出和运行时 strip |
| Package files/exports → starter manifest → guide overrides                               | 新运行时组件/脚本/样式/素材落在现有包文件模式内；Guide 2/5 已受 manifest 管理；素材源归档和新 demo 碎片不进入消费者 starter                   | 不扩展 manifest、不复制包实现；UPGRADING 和架构写明无配置/内容迁移、个人教程不被升级覆盖                                       |
| Demo content → manifest → localized feed                                                 | 中英各新增 24 条，分别共 37 条，默认 20+17 分页；其他语言未新增；本地图像与代码等边界样例                                                     | 维护 FRAGMENT_DEMO_CASES 清单/JSON，明确是人工验看素材，不是已完成浏览器验收                                                   |
| Full feed route CSS / home list selector scope                                           | 相邻 feed 卡间隔为 1.3rem；完整正文自然高度；首页终端列表箭头只作用于 main，不再泄漏到音乐目录                                                | VISUAL_SYSTEMS 同步局部布局事实，无新增播放器逻辑或配置                                                                        |

同步 CHANGELOG 的 Unreleased 与 UPGRADING 的 Pending，明确本轮运行时尚未包含在已发布的 0.34.0 中；四次素材提交不等同于 npm 发布或 starter 交付。本次文档工作不升版本、不提交、不推送、不发布，也不改变运行时代码来迁就说明。

其余候选按职责核对后保持不变：

- `AGENTS.md`、`CLAUDE.md`、`.cursor/rules/00-repo.mdc`、AI/文档/元数据/验证工作流及 CONTRIBUTING：执行规则、命令与同意边界没有变化。
- BRANCH_POLICY、MAINTAINER_WORKFLOW、PACKAGE_RELEASE、PACKAGING_WORKFLOW、RELEASE_TOOLS、TEMPLATE_ACCEPTANCE：分支、打包、升级保护和发布工具协议没有变化；本轮不是交付，不能补造发布结果。
- REUSABLE_EFFECTS：没有新增 `effects/*` API 或迁移原有视觉实现；新独立组件仍属 package components/scripts。
- `anglefeint.md`、ASTRO_THEME_LISTING、THEME_SUBMISSION_CHECKLIST：现有产品定位、投稿和配置说明未与本轮代码冲突，无需重复新组件细节。
- `docs/releases/**`：保持各版本的实际历史事实及索引，未发布改动只记入 Unreleased/Pending。
- 另外三份头像归档 README：素材用途、方向、导出与分发归属仍准确，仅 hover 原归档的现行播放说明需要纠正。其他用户教程/翻译没有配置、命令或路由变化，不做全文 demo 遍历；本次仅同步受影响的 Guide 2/5 源文件与分发来源。

### Validation boundary

本轮只执行文档元数据、格式、受影响的本地链接及 Guide 2/5 来源对应检查。此前功能迭代运行过的针对性单元/静态渲染、Astro 诊断和项目构建保留为此前证据，不冒充本轮重新执行。文档修正不需要再次构建。浏览器、截图/视觉测量、线上 demo/Giscus/Cloudflare、全量单元和安装矩阵均未运行；视觉回归仍由用户负责。

最终检查通过：`check:docs` 扫描 107 份维护文档；全仓 `format:check` 通过（首次发现两份新增表格格式问题，修正后完整重跑通过）；20 份受影响非内容文档的本地引用有效；Guide 2/5 共 18 组 demo/template 正文一致，45 个本地引用可由源码或既有 dist 解析，未请求远程地址。八个代表性运行时文件均命中现有 package files 模式，18 个教程的 manifest 来源映射有效，新 demo/归档排除边界不变。最终再次运行建议工具仍为 107 个直接候选、零额外传播和零元数据错误，`git diff --check` 通过。上述检查证明文档结构和已核对内容一致，不代表视觉或在线服务验收。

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

按本轮用户授权，移除 .husky/pre-push 与其全量检查脚本；提交时的暂存 lint/格式和文档元数据检查保留。维护工具将文档、lint、格式、类型、指定单元文件、workspace／字体／集成／scaffold／包内 CLI、构建和现有 About 输出断言分开，agent 按实际改动选择，不再由 npm-delivery 隐式调用全量 check 或 14 项矩阵。发布机械步骤保留版本／审计／打包／身份／一次上传与下载核验；所有显式选择的检查先于上传执行，避免参数顺序造成先上传后测试。安装工具提供无构建、一次默认构建、完整矩阵三档，同一计划拒绝重复选择。

新增 VALIDATION_POLICY.md，并同步中立入口、AI／维护／npm／工具／贡献／打包／分支／文档工作流及可选验收说明。默认不执行浏览器（含局部）、截图／测量、Cloudflare 账号与部署轮询、demo 全文／教程比对或真实 Giscus 验收；用户负责 demo 回归。agent 若建议例外，必须先解释操作、原因、范围和预计耗时，等待明确确认。全量技术组合与矩阵也需确认；--confirmed 仅记录已获得的授权，不能自行授权。混有浏览器的远程模板及升级脚本已标明需要确认，包完成状态不依赖 demo 状态。旧发布账本保留历史事实，不再作为现行执行门禁。

本次只改维护工具／文档，不更改包运行时、消费者 doctor／upgrade、starter 受管文件或托管配置，不引入历史结果缓存。23 项相关工具、恢复、消费者 doctor 和 starter 同步测试，以及 lint、元数据检查已通过；新增独立安装加一次默认配置构建实际通过（97.93 秒、零漏洞），日志在忽略的 acceptance-results/agent-validation-installed-smoke.log。没有运行浏览器、Cloudflare／demo 验收或完整矩阵；没有提交、推送或发布。

## 2026-11-12 Direct Fragment anchors and release tools (package/starter delivered)

按用户本轮授权，先整理发布工具与工作流的职责边界，并用短链接改动进行真实交付。Fragment 卡片原生 ID、日期链接、复制／手动回退和跨页定位统一为 `#ID`；版本化 JSON 和 `fragment/ID` 评论身份保持不变，不引入旧前缀别名。同步九语 README、npm README、九语 demo／starter Guide 1 和 Guide 5、架构与升级指引；历史发布账本保留原事实。

维护工具拆分为能力目录、依赖规划器和实际 npm operations；原 release:npm 为兼容入口，新 release:tools 支持 list／plan／run。工作流只描述选用能力、必需门禁、交付依赖和完成凭证；同次计划去重，不读历史指纹跳检。维护脚本不进入 npm 包或 starter，消费者十一脚本覆盖／推送钩子／各环境审计及矩阵均保留。元数据与相关文档经 suggest:docs 路由核对；实际发布与验收结果统一在 [0.33.1 账本](releases/0.33.1.md) 补录，准备状态不视为已交付。

正式运行已完成一次 npm 0.33.1 上传、源码／SHA1／完整性下载恢复核验与 starter 48d50d3 同步／推送；184 项完整主工程测试、238 项浏览器回归、14 组独立安装构建、三处零漏洞审计和 npm 57／pnpm 55／真实 0.33.0→0.33.1 升级 57 项远程验收通过，各运行十一公开脚本，升级保护 152 个个人文件。首次推送的 Windows 临时缓存 EPERM 与 registry 默认等待超时均保留原始失败记录，分别以相同源码完整重跑和只读核验恢复，未绕过门禁、修改依赖或重复上传。同次计划的 source-check／installed-check 各执行一次，跨入口完整检查和消费者命令重叠仍保留，不把工具化宣称为已实现历史结果复用。最终文档推送后的公告／线上证据记录在 GitHub Release 与忽略的最终凭证，避免为记录自身部署再触发一次部署。

## 2026-11-12 0.33.0 默认分享图与短 ID（正式交付）

以 4a0b9f03820b4964ebf5a67146f643c5e42b347b 为基线，按用户授权接入批准的 OG 图并执行测试／文档／安全发布。代码链为 site.ogImage 类型／默认值 → BaseHead → 既有 social resolve／publicDir handoff → OG／Twitter／JSON-LD；保留文章指定／生成／hero 优先级。包内新 JPG 与 CLI helper 通过现有 files/exports 交付，不新增 starter 受管实现。Nano ID 5 只在 CLI 生成 8 位字母数字 ID，js-yaml 读取各语言现存 frontmatter，查重重试；按随后用户要求仅接受 8 位字母数字 ID，不保留长 ID 兼容；引号保护纯数字 ID。demo 的 13 组碎片／九语言共 117 条全部重置为共享的短 ID，保留正文、时间和示例覆盖；旧链接／评论不桥接，不操作用户个人博客。

按 suggest:docs 职责同步九语 README、九对 demo／starter Guide 1 与 Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、UPGRADING、CHANGELOG 与发布索引／0.33.0 账本。AGENTS、维护流程与元数据规范没有规则变化，历史发布事实不改写。新增参数不是新的独立图片服务；文章 OG 优先级、基路径／本地缺失文件失败与碎片评论复用沿用既有边界。实际门禁和 registry／starter／线上 refs 统一在 0.33.0 账本随执行补录，不提前声称已发布。

本轮正式执行已完成 npm 0.33.0 的一次上传与只读 registry 恢复核验、starter 70a5ef7 的同步／推送、178 项单元／集成测试、238 项完整浏览器回归、14 组独立安装构建和零漏洞审计，以及 npm 57／pnpm 55／真实 0.32.0→0.33.0 升级 57 项远程验收（各 11 个脚本，真实升级保护 152 个个人文件）。线上九语 162 篇文章／18 个列表页、117 条新 ID 碎片、OG 图原始字节及 Guide 1／5 的正文与代码全部匹配 main，真实 Giscus 跨条目复用且未提交评论。默认自动等待 121.8 秒后的原始失败、只读恢复、各 refs／摘要与 Cloudflare 后台权限限制保存在 [0.33.0 账本](releases/0.33.0.md)，不把失败改写为通过。

发现可选配置示例被 Prettier 当作 TS 标签语句补分号后，修正了 46 份文档为完整对象调用，并实际解析验证；修正源 8792ec6 已在 starter／在线教程交付。不可变的 npm 0.33.0 README 保留原片段，按文档策略不因文案单独再次发布；发布说明提供正确示例，后续实际版本带入 npm README 修正。没有改动已发布运行时代码或移动 npm 源码标签。收尾只更新维护账本／升级指引，不改变 starter 受管内容；标签与公告按既有流程完成，最后再次核对构建／线上／远程 refs。

## 2026-11-12 Maintenance delivery (no npm release)

用户授权将此前本地维护流程与 LF 清理改动正式提交并同步 starter，取代此前不提交／发布的限制。完整核对 39 个工作区文件：包外维护工具／测试／文档／换行配置，以及 16 个纯格式文件（其中 14 个在 npm 包内）。根据 MAINTAINER_WORKFLOW 的行为判定门禁，运行时、导出、依赖、schema 和包内 CLI 行为均未改变；不升版本、不执行 npm publish，npm 保持 0.32.0，已有 npm tarball 保持原字节。此次包内源码格式会随未来实际版本发布交付，不声称 npm 已含本次整理。

本次不引入消费者受管文件、不要求现有用户迁移，因此不制造空 npm 版本或 starter 升级公告。九语 README／demo／starter 教程没有行为变化，沿用此前逐项核对结论；此次仅将维护交付说明和状态补入 CHANGELOG／本记录。远程 main／starter 在操作前分别与本地 `75c4879998c652e4c50c0f3b7ebc7abadc703ff5`／`1ecfcd51cde5ec25721cdc5d0b96b180973c674e` 一致。按正式入口提交、预检、推送 main、同步／审计／验证 starter，再核对远程模板和线上完整文章库；实际 refs、检查结果与托管访问限制在完成后补录，准备记录不作为已交付凭证。既有门禁和测试覆盖不变，不复用历史通过结果来跳过检查。

源码已提交并推送为 `310ee325936137c48475289e62b62b8dfb46ee3f`，提交／推送钩子未绕过，完整检查 176 项测试、289 页构建、九语 About 断言通过，main 依赖审计为零漏洞。starter 预检无受管内容漂移；仍按用户授权运行正式 `release:starter`，完成安装、阻断审计、一次 doctor/check（18.22 秒，内含 11.05 秒的 118 页构建和九语 About 断言），没有紧邻的第二次 build。全部索引／环境／产物记录仅观察，不用作跳过门禁的凭证。

starter 的实际新提交为 `2f7e16a8db698a46b1589c6390818fab32d1a3eb`，仅刷新 `package-lock.json`，package.json／配置／用户教程无内容变化，主题范围与实装版本仍为 `^0.32.0`／0.32.0。按既有同步策略执行的 npm update 将 Astro 7.4.10 → 7.4.11、MDX 8.1.4 → 8.1.5 及相关 Astro 子依赖更新到原范围内补丁，审计零漏洞、真实安装与 doctor 已通过。同步后已恢复 main 的 workspace link；推送 starter 时原有完整 main 检查再次通过，未复用之前的通过结果。npm registry 只读核对仍为 0.32.0、gitHead `e452e8fac382be65d264bb83150d670db86403db`、SHA1 `1d016766e784fd3a7b54a4808fa0bdca5cbd57ab`，没有运行 npm 发布或新增版本／标签。

main 对应 Cloudflare 构建 `b798e0ff-0c7a-4932-83ca-8bb68b5e282d` 成功；starter 新提交没有 GitHub check-run。两次分支推送后已对照 main 检查线上九语言 162 篇文章、18 个列表页、全部文章标题／HTTP 响应、旧文章／Markdown／索引／OG／About，以及 117 条碎片、静态分享索引／菜单激活状态和九语教程。真实移动端 Giscus 加载成功，跨两条碎片复用一个 iframe，没有提交评论。Cloudflare CLI 未认证，无法读取后台分支／预览部署配置或活动生产版本元数据；构建成功加内容验收不冒充这项后台权限证明，最终文档推送后仍需再读回构建与线上状态。

远程 npm 模板本轮新验收为 57 项／11 个脚本、43 条命令全部有计时且通过；pnpm 独立新验收为 55 项／11 个脚本、42 条命令全部有计时且通过，保留公开升级命令／不支持的包管理器预期拒绝、浏览器功能与个人文件保护断言。原始证据集中于忽略的 `acceptance-results/maintenance-1112-*`，npm／pnpm 报告分别为 `acceptance-results/template-npm-1794420207257/report.json`／`acceptance-results/template-pnpm-1794420382520/report.json`。全仓格式和 lint 通过；收尾只补维护文档，不改变包或 starter 受管文件，无需再次同步 starter。没有新增可执行改动，未重跑只在包／集成行为发布时要求的 14 组独立安装或全站浏览器矩阵，后续实际版本发布仍遵守原门禁。

## 2026-11-12 LF 统一与独立格式整理（本地未提交）

沿用 `75c4879998c652e4c50c0f3b7ebc7abadc703ff5` 基线，在此前未提交维护流程改动之上执行用户授权的 LF 统一。先将全部 1057 个仓库文件的原始／规范化摘要、19 个未提交文件的原始副本存入忽略目录 `acceptance-results/lf-normalization-before/`。仅处理 Git 跟踪／未忽略的仓库文件，不进入 node_modules、生成目录或诊断报告。613 个含 CRLF 的 UTF-8 文本转换为 LF，二进制／非 UTF-8 文件保持原始字节；只有已诊断的 16 个文件额外调用现有 Prettier 配置整理缩进、折行、引号和尾逗号。转换完成后确认原有 19 个未提交文件全部字节一致，再有意补充文档；其余原有改动继续保留。

新增 `.gitattributes` 的 `text=auto eol=lf`、`.editorconfig` 的 UTF-8／LF 保存规则，Prettier 显式指定 LF，统一 Git／编辑器／检查器约定，不更改全局 Git 设置、不重置／强制检出、不暂存。纯换行转换不产生新的 Git 内容差异。直接同步 CONTRIBUTING、MAINTAINER_WORKFLOW、CHANGELOG 与传播的 AGENTS 入口／本记录。九语言 README、npm README、demo／starter 教程、架构／视觉／元数据规范和历史发布记录核对后无行为性说明需要更新；没有新增消费者受管文件，starter manifest／安装升级协议不变。本轮不升版本、不提交或发布；未来发布仍遵守原门禁。

本轮完整 `npm run check` 通过：176/176 测试、Astro 零错误／警告、289 页构建和九语言 About 断言通过；lint 及全仓格式检查通过，原有 537 个告警已消除。16 个格式文件中，8 个普通源码通过 Prettier `--debug-check`；8 个 Astro 的该检查直接比较位置／frontmatter 原文而报差异，另用公开 Astro 编译器 AST 去除位置／纯缩进节点、TypeScript AST 及内嵌样式空白比较全部通过，不把通用 debug-check 的原始失败当作通过。相关原始结果分别保留在 `acceptance-results/lf-format-debug-check.json`、`lf-astro-structure-check.json` 和 `lf-check.log`。

最终逐文件核对 1057 个原文件：108 个二进制／非 UTF-8 文件字节一致，预期范围外的文本内容无变化、仓库文本不再含 CRLF。原有 19 个未提交文件中 15 个最终仍字节一致，4 个仅有意追加文档；全部 19 个原始行的顺序和内容均完整保留。LF 转换后 Git 旧 stat 大小曾导致纯换行文件状态误报；先逐一验证 595 个相同文件的 blob ID，再仅刷新这些条目，核对所有索引 blob／模式前后完全相同，暂存区仍为空。没有重置、强制检出或改动全局配置。证据为 `acceptance-results/lf-normalization-pass.json`、`lf-final-preservation.json`。本条记录本地结果，不表示发布／starter 同步；不重跑不相关的完整浏览器／安装升级矩阵，未来正式发布门禁保持原要求。

## 2026-11-12 维护流程四项低风险调整（本地未提交）

以 `75c4879998c652e4c50c0f3b7ebc7abadc703ff5` 为基线，核对完整未提交差异与新增文件。代码链：`tools/maintainer/sync-starter.mjs` → 生成的 check 脚本 → `packages/theme/src/cli.mjs` doctor 已含 Astro check／build／启用时的 About 断言，因此只删除紧接 check 的重复 build；安装、审计、失败阻断、提交／推送顺序不变。`scripts/maintainer-session.mjs` → `scripts/maintainer-evidence.mjs` 只记录阶段前后输入／环境／构建产物指纹及采集耗时，不读取历史结果、不跳检查；该指纹不覆盖完整依赖字节和外部服务，不能当复用凭证。`scripts/check-template.mjs` 补每条命令及服务启动／检查／停止的时间，保留全部 11 个消费端脚本。`scripts/verify-release.mjs` → `scripts/verify-published-package.mjs` 新增显式版本的只读 view／pack 恢复入口与可选源／摘要核验，正常发布入口及其默认门禁不变。

按 `suggest:docs` 元数据候选同步直接职责文档 MAINTAINER_WORKFLOW、PACKAGE_RELEASE、TEMPLATE_ACCEPTANCE、CHANGELOG，以及传播的 AI_WORKFLOW／AGENTS 入口和本审计。九语言 README、npm README、九语言 demo／starter 教程、ARCHITECTURE／VISUAL_SYSTEMS、starter manifest 与工具适配入口均已核对：没有消费端配置、安装／升级、路由、视觉、分发所有权变化，故不机械改写；不向用户项目加入维护命令。历史 release／发布索引保留实际已发布事实。本轮无 npm 文件变更，不升版本、不提交或发布。新增测试覆盖重复执行不复用、隐私／指纹变化、构建失败阻断及只读恢复身份／重试边界；实际执行结果如下。

本轮实际验收：初次完整检查受沙箱符号链接权限限制，随后在允许既有夹具链接的环境重跑 `npm run check` 通过（175 项测试、Astro 零错误／警告、289 页构建、九语 About 断言）；补充 Git／批量产物哈希测试后最终完整测试集 176/176 通过。npm 公开模板验收 57 项／11 个脚本通过，43 条命令均有开始时间与耗时。只读恢复入口实际核对已发布 0.32.0 的 tag、gitHead 和 SHA1 成功，未再次发布；成功清理下载目录且释放锁。当前 1257 个产物的摘要在顺序／8 并发采集下相同，本机单次采集约从 5.2 秒降到 0.7 秒，此数值仅为观察，不是性能保证。证据见忽略目录 `acceptance-results/workflow-*`、`acceptance-results/template-npm-1794416745401/` 与 `acceptance-results/maintainer-1794416725666-20604-QTgkIF/`。

文档元数据、lint、全部本轮修改文件的格式和差异空白检查通过。全仓格式扫描先混入执行中的测试产物；待进程结束并清理初次权限失败遗留的临时夹具后重跑，仍报告 537 个本轮未改文件的既有格式告警，抽查为 CRLF 换行，未批量改写。没有运行会提交／切换真实分支的 starter 同步；同步行为由注入测试、真实 doctor 子进程测试和公开消费端验收核对。页面／运行时／升级协议未变化，未重跑全站浏览器与 14 组安装矩阵，正式发布时这些门禁仍按原规定执行。

随后 pnpm 公开模板验收 55 项／11 个脚本通过，证据为 `acceptance-results/template-pnpm-1794416934360/`；逐命令计时字段也完整通过核对。npm／pnpm 均保留独立 build 及原有浏览器功能／个人文件保护／碎片分享索引断言，没有因新增计时而缩减覆盖。最终 HEAD 保持原基线，未暂存、提交、发布或同步真实 starter 分支。

## 2026-11-12 0.32.0 正式交付收尾

按用户授权完成完整文档复核、0.32.0 源码提交／推送、一次正式 npm 上传、只读 registry 处理延迟恢复、starter 同步／推送、公开 npm／pnpm 与真实已发布升级、线上文章库／碎片／索引／评论／SEO／搜索／九语教程验收。166 项单元／集成测试、238 项完整浏览器回归、14 组独立安装构建及零漏洞审计均通过；两个升级层分别保护 104／152 个原有文件，1052 个 main 文件字节保护通过。具体 refs、校验和、原始失败及恢复边界统一见 [0.32.0 发布账本](releases/0.32.0.md)。收尾只更新维护文档与交付事实，不改变 npm 文件或 starter 受管内容；标签固定到实际 npm 源码，最终公告记录 main 收尾 ref。此前本地未发布审计保持当时事实，Cloudflare 后台设置访问限制如实保留。

## 2026-11-11 0.32.0 发布前文档复核

用户授权先执行文档工作流，再按正式安全发布流程提交／发布 npm／同步 starter／线上验收，取代此前仅本地评审的限制。以 d41e151b136ef80e2ce3e4d418749e78cf361183 为基线，对完整工作区差异及未跟踪源码逐项核对：共享分页排序／版本化 JSON → 路由注入／sitemap → 分享客户端生命周期／异常与一次跳转保护 → 日期／复制／评论控件和共享分页 → 安装／升级／公开模板及浏览器验收。正式主站仍每页默认 20 条、九语共 117 条示例，demo 评论开启；临时每页 5 条评审文件保持忽略且不分发。

沿元数据职责同步九语 README、九对 demo／starter Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、UPGRADING、CHANGELOG、发布索引及 0.32.0 账本，明确 0.32.0 版本边界、保留 ID、JS／缓存／404 限制、共享 theme.pagination 和独立 pageSize。纠正多轮视觉迭代后的按钮双切角与标题间距描述；历史 release／审计保留当时事实。Guide 1–4、AGENTS／工具适配入口、工作流／元数据规范及 manifest 所有权没有变化，不机械改写。公开模板验收补实际两页碎片、静态 JSON、根链接跨页定位和共享分页导航，个人文件保护断言保留。仅补测试边界和文档，不为文案变更产品代码。

实际门禁、registry／starter refs、远程安装／升级、线上结果和托管限制统一记入 [0.32.0 发布账本](releases/0.32.0.md)。发布前不提前声称 npm／远程 starter 已交付；没有额外自主外观截图验收。

## 2026-11-11 Fragments 评论按钮简化（本地未提交）

随后按用户反馈补上对称的 5px 右下切角：沿用同一青灰／亮青描边，不恢复彩色角标或渐变。仅调整 clip-path 与装饰伪元素，共享对角描边声明；VISUAL_SYSTEMS 和 Unreleased 同步为双切角。此项小型 CSS 迭代不重跑评论逻辑／安装升级验收，继续由用户查看本地外观，未提交／发布。

用户评审后采用近透明背景、细青灰边框和单个 5px 左上切角，hover／键盘聚焦时亮青，保留内侧可见聚焦环。移除上一版小按钮对大卡片双角标样式的绑定、紫色渐变和无用尺寸变量；卡片本身仍使用原共享边框。保留按钮尺寸／位置／文字和全部评论行为，无新增脚本、依赖或重复动画。VISUAL_SYSTEMS 与 Unreleased 按当前代码同步；此前双角按钮的审计保留当时事实。此轮由用户查看本地外观，没有另做自主截图；未提交或发布。

本轮 289 页构建、23/23 Fragments 浏览器回归（15.9 秒）、lint、格式及文档元数据／31 份文档链接／45 对教程／117 个教程路由链接检查通过，证据见 `acceptance-results/fragment-button-simple-*`。没有新增测试或重跑全站／安装／升级／远程验收。

## 2026-11-11 Fragments 评论按钮氛围适配（本地未提交）

评论按钮接入既有共享切角边框规则，通过 CSS 变量缩小为 16px 角标／10px 高度／4px 切角；深蓝灰至暗紫背景、冷色文字在 hover／键盘聚焦时提亮，内侧青色聚焦环避免被裁切。保持原有位置、尺寸、文案和评论事件；按钮不新增重复动画或脚本。同步 VISUAL_SYSTEMS、Unreleased 与本记录，用户配置／教程／分发接口均未变化，不机械改写九语 README／教程。继续保持本地评审、未提交／发布。

最终 289 页构建、23/23 Fragments 浏览器回归（15 秒）、lint、格式、95 份文档元数据与 31 份维护文档／45 对教程／117 个教程路由链接检查通过，证据为 `acceptance-results/fragment-button-*`。未增加外观截图或额外测试代码，未重跑全站浏览器、完整单元、安装／升级或远程交付。

## 2026-11-11 Fragments 共享卡片边框与日期高亮（本地未提交）

按用户视觉迭代要求，将 Fragments 接入 blog-list.css 既有 Blog 卡片模式的青／粉对角切角边框、悬停／聚焦辉光与闪烁规则，保留 Blog 首卡的大角标及列表模式行为。没有复制边框 CSS；Fragment 路由只保留定位、布局和背景，去掉旧圆角整圈边框／阴影。日期不再悬停下划线，改为青色文字／微光并保留键盘聚焦环；time 继承链接颜色。卡片间距、分享／分页／索引／评论逻辑未改，静止状态无新增动画，减少动态效果时关闭边框闪烁。

同步 VISUAL_SYSTEMS、Unreleased 与本记录；用户配置、CLI、安装／升级步骤和九语 README／教程没有新增事实变化，保留此前同步内容。此轮仅由用户查看本地外观，没有执行额外自主截图／外观测量。继续保持未提交、未发布。

本轮构建 289 页、lint、格式及原有 Blog 卡片／列表与 Fragments 浏览器回归 29/29 通过；文档元数据 95 份、31 份维护文档链接及 45 对教程／117 个路由链接复核通过。第一次文档检查与 e2e:prepare 临时夹具生成重叠，误扫其临时 Markdown；等待夹具正常清理后按原规则复跑通过，未修改校验器或临时内容。证据见 `acceptance-results/fragment-frame-*`，此轮未重新运行完整单元／全站浏览器、安装／升级或远程交付。

## 2026-11-11 Fragments 复用 Blog 分页（本地未提交）

沿现有 CyberPagination／buildPaginationModel → Blog／标签调用 → Fragments 路由 → 共享样式／跳页脚本核对，将 Fragments 的独立分页 HTML／CSS 替换为同一组件，传入碎片根路径、既有九语通用分页文案和 THEME.PAGINATION 配置。每页碎片数量仍独立；稳定分享、ID→页码 JSON、评论及卡片／标题布局未改。没有新配置、依赖、分发文件或 manifest 所有权变更；保留组件既有 blogRoot 参数，不扩展无关 API 重命名。

按完整工作区运行文档发现，同步九语 README、九对 demo／starter Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、Unreleased 与本记录。说明共享 theme.pagination、独立 theme.fragments.pageSize 和待发布状态；既有分享说明继续适用。历史 release／此前审计、工作流／元数据／AGENTS 与 Guide 1–4 没有事实变化，不机械改写。验证证据记录在 `acceptance-results/fragment-pagination-*`；未提交、推送、发布或同步远程 starter，也未执行自主外观截图验收。

本轮实际验证：完整 check 166/166、Astro 零错误／警告、289 页构建及九语 About 校验通过；lint、格式、95 份文档元数据、31 份维护文档链接与 45 对教程／117 个路由链接检查通过。首轮浏览器为原有 21 项通过、新增两项因精确正则没有匹配模板空白而超时；修正为按可访问名称选择页码后，完整 Fragments 专项 23/23 通过（15 秒，无重试、未放宽断言／时限）。九语静态 HTML 验证共享组件、当前页语义、正确碎片路径与单页不渲染分页。真实本地每页 5 条的评审服务完成页码点击及根分享链接跨到第三页的功能检查，索引仍为原映射。此次未重新运行全站浏览器、独立安装／升级或远程交付验收；上一轮对应结果保留为历史，不冒称本轮新跑。

## 2026-11-11 Fragments 稳定列表定位链接（本地未提交）

以 `d41e151b136ef80e2ce3e4d418749e78cf361183` 为基线，按工作区运行 suggest:docs，沿列表排序／pageSize → 共享构建索引 → 条件注入 JSON 路由 → 日期／复制入口 → 客户端按需定位／失败／生命周期 → 静态与浏览器验收核对。分享统一使用语言根列表加 `#fragment-ID`，当前页存在时不请求索引；跨页时仅加载本语言的版本化 ID→页码元数据。数字分页地址可纠正仍存在页面的旧 hash，已不存在的页码仍走普通 404。未引入详情页、额外配置或依赖，评论仍使用原 ID。索引生成与分页用同一函数，防止规则漂移；一次跳转标记立即清除，防缓存不一致循环；复制回退显示可选中链接。

同步九语 README、九对 demo／starter User Guide 5、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE 与 Unreleased changelog，明确待发布、JS 需求、重建／保留 ID 和旧页码 404 边界。README 传播的投稿／列表资料、工作流入口与历史 release 无事实变更，保留原文。新路由／脚本／工具均为 package-owned，现有 manifest 的包分发边界不变；教程继续由既有 source override 管理，不复制运行时到 starter。本轮验证以 `acceptance-results/fragment-links-*` 为准，未提交、推送、发布或同步远程 starter；没有执行自主外观截图验收。

本轮最终验证：lint、格式、文档元数据／本地链接及 45 对教程一致性检查通过；完整 check 为 166/166 测试、Astro 零错误／警告、289 页构建与九语 About 运行时校验。独立 tarball 安装的 14 组构建及依赖审计通过（零漏洞），启用碎片后实际读取新 JSON 索引并核对稳定 href。真实 0.31.0 基线经隔离 registry 的 npm exec/npx 升级到本地 0.33.0 测试夹具，6 类场景、104 个原有文件保护及启用后的索引／链接断言通过；0.33.0 仅为升级夹具，仓库版本与锁文件未变。

浏览器初跑及首次复跑均为 227/228，英文 reading-width 用例在 30 秒总时限内未完成导航；保留原始日志和首轮 trace。追踪发现它重复加载真实 Giscus，首轮共有 175 个站外请求；将该布局专项的远端脚本替换为空响应，保留所有九语／十种宽度／正文几何断言，评论协议继续由原有专项验证。同步修正验收文档中首页 720px／文章 780px 的既有宽度描述。随后完整套件 228/228 通过（原 6 workers、无重试、未放宽时限），其中全部 21 项碎片用例通过；这项修正只隔离测试网络，没有修改产品评论接入。最终证据见 `fragment-links-browser-isolated-final.log`，不以单例重跑替代全量通过。

本地评审使用忽略目录中的配置临时设置每页 5 条，正式默认仍为 20；HTTP／功能浏览器验证中文 13 条内容共 3 页，根列表分享链接自动定位第三页，日期 href 仍为不含页码的分享地址。首次 dev 启动被历史 HTML 证据扫描拖慢，重启时仅在临时评审配置排除这些入口；正常启动及功能检查日志分别为 `fragment-links-local-restart.log`、`fragment-links-local-check.log`。未改正式站点配置，也未宣称重新执行线上、远程 starter 或其他平台验收。

## 2026-11-11 0.31.0 正式交付收尾

按用户授权完成文档复核、主仓库提交／推送、默认全部门禁及一次 npm 上传；registry 处理超时后只读重试至下载／来源／完整性核验通过，再同步并推送 starter。164 项测试、218 项完整浏览器用例、14 组独立安装构建／审计、公开 npm／pnpm 与真实 0.30.0→0.31.0 升级、最终 starter 推送后的线上验收均通过；具体 refs、文件保护、命令行为、原始日志与托管设置限制统一见 [0.31.0 发布账本](releases/0.31.0.md)。九语 README、45 对教程及升级／架构／验收说明与代码一致，95 份文档元数据通过。收尾只记录交付事实，不再改变 npm 文件、starter 受管文档或依赖范围；先前“本地未发布”的审计保留为当时事实。

## 2026-11-11 0.31.0 发布前文档复核

用户授权在完成文档工作流后正式提交、发布 npm、同步 starter 并线上验收。基线仍为 `cad02c83ecb83b566d489825c053320dea3dc5b6`，完整复核当前未提交 CLI、共享解析器、语言选择／配置加载／文件写入及安装／升级／公开模板验收，沿九语 README → 九对 demo／starter User Guide 5 → npm README／ARCHITECTURE／TEMPLATE_ACCEPTANCE／UPGRADING／CHANGELOG 与发布索引核对。将待发布说明改为“需要 0.31.0，0.29–0.30 显式指定语言”的准确边界，旧 release 与本地未发布阶段的审计保留历史。代码仍为事实来源，不为匹配文档改变运行逻辑。README 传播的投稿／列表文档和视觉／路由规范无事实变化，保持原文；没有新增分发路径，manifest 所有权不变。实际发布、远程安装／升级及线上证据统一记入 [0.31.0 账本](releases/0.31.0.md)。

## 2026-11-11 new-fragment 与 new-post 统一（本地未发布）

以 `cad02c83ecb83b566d489825c053320dea3dc5b6` 为基线，按当前工作区执行 suggest:docs，沿主 CLI → new-fragment／new-post → 共享 resolveLocales → 项目配置语言归一化 → 排他写入生成文件 → 单元／打包安装／升级验收核对。默认改为全部启用语言，同次生成共用 UUID 和 ISO 时间；优先级、空白／大小写／去重／语法校验及显式覆盖跳过配置与 new-post 一致。new-post 原导出路径保留，现有行为不变。碎片不自动翻译，不改站点语言开关、原有内容或讨论映射。

本轮实际验证：lint、94 份维护文档元数据、31 份文档链接及 45 对教程／117 个教程路由链接通过；完整 check 164 项测试、Astro 零错误／警告、289 页构建和九语 About 运行时校验通过。独立 tarball 安装验证九语言骨架逐字一致、显式选择及原文件保护；真实 0.30.0 基线到隔离未来版本夹具的六场景升级保留 104 个用户文件，并验证默认跳过禁用中文。未运行发布用的完整 14 构建矩阵或远程模板／线上验收。首次完整检查发现旧教程测试笼统禁止全文出现“尚未发布”，现限定为已发布集成的升级引言，允许后续小节准确标注新 CLI 待发布；保留其他教程断言，重跑全部检查通过。原始失败和最终日志分别保留为 `fragment-cli-check-first-doc-assertion.log`、`fragment-cli-check.log`、`fragment-cli-installed.log`、`fragment-cli-upgrade.log`。README 传播候选 ASTRO_THEME_LISTING／THEME_SUBMISSION_CHECKLIST 的产品描述与投稿流程未变，无须改写。

同步九语言 README、九对 demo／starter User Guide 5、npm README、ARCHITECTURE、TEMPLATE_ACCEPTANCE 与 Unreleased changelog，明确新 CLI 默认行为尚未发布，已发布 0.29–0.30 仍默认单一语言。教程继续说明显式语言、共享 ID／时间与后补翻译。直接命中但职责未变的视觉／路由／配置／发布流程文档及 CLAUDE／Cursor 入口不重复改写，历史 release 和旧审计保留历史事实。语言目录仍由用户持有，未新增 starter 文件或分发所有权，因此无需新增 manifest 条目。不提交、发布、推送或同步远程 starter；本轮实际验证结果见本地 `acceptance-results/fragment-cli-*`，不复用先前发布结果冒充本轮验收。

## 2026-11-11 0.30.0 正式交付收尾

完成文档工作流后按正式流程发布一次 npm 0.30.0，读回 registry 并验证准备包完整性，再同步／推送 starter。九语 README、教程、升级说明、架构／视觉／组件参考与实现一致；45 对教程及文档链接核对通过。源码、包和个人文件保护、Windows／Linux 完整验收、真实公开升级及线上文章库／评论／搜索结果统一见 [发布账本](releases/0.30.0.md)。后续维护提交只修正真实动效的验收观测和记录交付事实，包文件未变，无须重复 npm 发布或再次更新 starter 依赖。历史失败、网络传播恢复与直接核验不了的托管设置均在账本保留，不将其改写为从未失败。

## 2026-11-11 特效组件与 Fragments 发布前文档核对

正式交付阶段的证据记录在 [0.30.0 发布账本](releases/0.30.0.md)。Linux 验收发现的动态减弱动效状态标记观测，经本地诊断证实画面仍会停止／恢复；维护用例改为直接检查所有节点、边和信号坐标冻结、实际恢复和 pagehide 清理，未修改 npm 动效或依赖实现。内部标记通知差异的根因未确定，不声称修复；完整跨平台复验结论以账本实际记录为准。

以 `b1564bc24835ab39da4aa31b54c918e24249617e` 为基线，核对当前全部未提交变更，执行 suggest:docs，并沿页面配置、包默认值、标准路由、组件／脚本／样式、导出与打包清单、starter manifest、生成结果和测试逐项追踪。负责的架构／视觉／验收参考及新增 REUSABLE_EFFECTS 记录十四组组件的 DOM 绑定、文字配置、生命周期、场景适配与验证路径；镜面和走廊保留原实现。

直接命中文档包括 AGENTS、九语 README、npm README、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE、REUSABLE_EFFECTS、CHANGELOG、UPGRADING 和发布账本。发现器宽泛匹配的历史 release、旧审计段落保留当时事实；CLAUDE／Cursor 继续指向中立入口，工作流和元数据规范没有改变，不重复改写。传播候选为空。九语 demo／starter 的五篇用户教程共 45 对继续核对；没有新用户配置或 CLI，原启用／升级教程仍适用，新增升级说明明确 demo 数据不覆盖个人内容。

demo 当前主动开启文章／碎片评论，取代先前临时开启后恢复关闭的要求；包／starter 默认保持关闭。九语言各十二条示例是展示内容，保留跨语言 ID，不进入 starter 管理清单。Astro 7 原已使用，本轮只澄清 README；JSON 日志与后台服务只是讨论内容，没有实现，不能作为新增功能宣传。正式门禁、来源版本与交付状态统一记录在 [0.30.0 发布账本](releases/0.30.0.md)，不提前宣称已发布。

## 2026-11-11 0.29.0 正式交付

用户随后授权正式发布，取代前期“先不提交／发布”的约束。恢复 demo 碎片评论为关闭，保留列表开启；包／starter 的默认列表与评论继续关闭。代码、教程及分发准备提交后，按正式门禁发布一次 npm 并核实下载，同步并推送 starter。具体 refs、检查结果、原始失败及恢复边界统一记录在 [0.29.0 发布账本](releases/0.29.0.md)，旧本地审计保持当时事实。

发布收尾发现并修正两处维护验收假设：远程脚本补齐新 fragment CLI 与文件保护／feed 检查；全新 CI 显式创建证据目录，独立 dev／preview 使用系统分配端口而非共享固定端口。保留所有旧断言及每个消费端命令必须执行的要求。上述改动均不在 npm files 范围内，没有修改依赖源码、主题视觉或另发同一 npm 版本。按已提交范围复核文档，更新负责的验收参考、发布索引及新版本账本；用户教程与配置接口没有再变化，45 对源／模板继续一致。最终线上及跨平台结果以发布账本和实际本轮证据为准。

## 2026-11-11 完整本地验收与间接依赖修复（未提交／未发布）

用户要求重跑当前全部未提交实现的完整检查、浏览器、独立安装及升级验收；基线 HEAD 仍为 `2fbb9201d9b3d96cafd165250de847dec74d9b2c`。首次受限环境检查在临时目录链接处出现 EPERM，保留失败日志后在正常权限环境重跑，未改测试断言或第三方源码。完整检查首次正常运行通过，但独立的主仓库依赖审计发现 RSS 间接依赖 fast-xml-parser 5.11.2 的一项低危问题；依据[上游公告 GHSA-474x-hrwr-fgx4](https://github.com/advisories/GHSA-474x-hrwr-fgx4)，通过包管理器更新到现有声明范围内的 5.12.0，同时更新它要求的 is-unsafe 2.0.3、strnum 2.5.1。仅变更根 package-lock.json，未添加直接依赖、override、Giscus npm 包或厂商补丁。修复后重新执行完整检查，再继续其他验收。

本轮最终状态的实际结果：

- lint、完整 check 通过：161/161 测试，Astro 零错误／警告，构建 289 页面、162 篇文章搜索／Markdown 导出及九语 About runtime 校验通过。主仓库依赖审计为 0 漏洞。
- 使用上述构建产物，先单独运行 e2e:prepare，再运行全部 Playwright 用例；194/194 通过，原 6 workers、无重试，耗时约 166 秒。没有削弱超时／断言、降低并发或用单例重跑替代全量通过。
- check:installed -- --build --audit 通过：实际 tarball 无 workspace 链接安装，CLI／配置／用户文件保护及 14 组语言／首页前缀／关闭功能／音乐与碎片构建通过，独立项目审计为 0 漏洞，约 265 秒。
- check:upgrade -- --baseline 0.28.0 通过：下载真实已发布基线，经本地 registry 用真实 npm exec/npx 升至隔离 0.30.0 测试夹具，6 类场景和 104 个原有文件逐字节保护通过，约 105 秒。覆盖旧项目不加 scripts 使用 new-fragment、显式启用后显示原有碎片，以及新路由冲突报错并保留原文件。0.30.0 仅为夹具，没有发布或修改仓库版本。
- 独立音乐浏览器专项的 10 类检查通过，涵盖不支持 Range 的播放与真实进度拖动、会话恢复、手动暂停、语言导航、移动端存储拒绝及四种真实 shell 样式。
- 恢复本地 dev 后，用未拦截的真实 Giscus 官方 client.js／iframe 只读复验：就绪状态 ready，关闭再开仍是同一实例；未登录授权、未提交评论、未合并／删除讨论。这项真实远程加载检查与完整套件中的协议模拟分别记录。

按文档工作流复核新增锁文件变化；suggest:docs 对单独 package-lock.json 没有推断候选，仍人工追踪 RSS 依赖链和上游公告，不以工具漏命中为跳过依据。现有配置、教程操作和发布流程均未改变，只在此记录实际修复与最终验收，不把测试结果写进旧发布账本，也不改变此前尚未交付功能的状态。九语教程源／模板与本地链接继续通过检查。

证据保留于忽略目录：full-validation-check.log（权限失败）、full-validation-check-unrestricted.log（修复前通过）、full-validation-check-final.log（修复后通过）、full-validation-lint.log、full-validation-audit-details.json（修复前报告）、full-validation-audit.log（修复后）、full-validation-{browser,installed,upgrade,music,live}.log、full-validation-stages.json、full-validation-live-giscus.json；升级的文件哈希与场景见 upgrade-1794370164215/report.json。此轮验证平台为本机 Windows／Chromium，不冒称新跑 Linux、Firefox、Safari 或托管平台验收。未提交、push、发布、同步远程 starter 或部署，临时评审开关保持不变，本地开发服务已恢复。

## 2026-11-11 全部未提交改动的代码优先文档复核

基线为当前 HEAD `2fbb9201d9b3d96cafd165250de847dec74d9b2c`，范围取完整 `git status`／工作区差异及未跟踪源码，而非仅本轮编辑文件。默认运行 suggest:docs，配置／路由／脚本／分发／验证等域广泛命中全部维护文档，没有额外传播项。逐项以实现核对文档；没有为了匹配说明修改运行时。未跟踪的 `.fragments-fixture-JFauK2/` 是测试骨架残留，不属于产品或 starter 分发输入，保留未动。

| 核对链路                         | 实际代码与分发来源                                                                                                   | 文档处置                                                                                                                                                                |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 默认开关、分页、语言和菜单       | package schema/defaults → project/config/theme、诊断 adapter → integration 路由 → CommonHeader、fragments 路由／标签 | ARCHITECTURE、VISUAL_SYSTEMS、九语 README／Guide 5 按默认关闭、条件路由、独立菜单开关和本地评审配置区分说明                                                             |
| Markdown、排序与讨论 ID          | content-schema、utils/fragments、九语示例 Markdown                                                                   | 九语 demo／starter Guide 5 补访问路径、pageSize 1–100、仅 .md 和无草稿／未来日期过滤；保留稳定 ID、UTC、翻译共用 ID、重复 ID 报错及文章导出隔离的正确说明               |
| 文章／碎片评论复用及弹窗生命周期 | BlogPost → Giscus.astro／comments.ts；FragmentComments → fragment-comments.js                                        | 修正九语 Guide 5 与 npm README 的“关闭卸载”；说明首次点击加载同一官方 client.js、关闭保留实例、切换更新 term，无 Giscus npm 包。保留错误／15 秒超时／重试说明           |
| CLI、升级、starter 所有权        | new-fragment、cli／cli-new-page、starter manifest/package、installed／upgrade 验收                                   | 核对默认语言、显式已启用语言、UUID、排他写入、旧脚本无需修改和用户文件保护；验收文档修正当前 11 项命令及可选 baseline，保留真实包／远程交付的门禁边界                   |
| 测试与文档发现工具               | comments／fragments render、e2e fragments／home-status／tags、build-e2e-smoke-config、suggest／validate              | TEMPLATE_ACCEPTANCE 改为如实描述拦截 client.js 和 iframe 的协议模拟，不冒称执行真实 Giscus；现有缓存隔离、标签计数、首页 CSS padding 断言及内容元数据排除说明与代码一致 |

九语 README 补明确“尚待发布、已有博客须先升级到含此功能版本”，UPGRADING 改为本地教程源码链接及远程交付条件，避免把尚未发布的教程当成已上线。保留本地评论临时开启供用户评审的实际配置，并在架构／视觉／验收说明中记录交付前恢复关闭；不将它误写成包默认值，也不在此次文档核对中关掉用户正在检查的功能。

复核 Guide 1–4 与 Guide 2 新增导航，安装／文章写作／普通及共享评论接口未变化，现有说明继续有效。45 对九语五篇教程在归一化 LF／CRLF 后全文一致，117 个教程站内链接和封面路径通过，30 份当前维护文档本地链接通过。README／教程描述面向使用者，不新增维护发布步骤。

跳过改写：CLAUDE／Cursor 已委托中立入口；AGENTS、AI_WORKFLOW、DOC_METADATA_SPEC、DOC_SYNC_WORKFLOW、MAINTAINER_WORKFLOW、PACKAGING_WORKFLOW 的现有未提交同步与实际职责一致；分支／发布流程、贡献规范、主题宣传／提交清单无需因可选功能机械扩写。CHANGELOG 仍放 Unreleased，包版本不变；docs/releases 与旧审计保留当时事实，不把本地未发布功能回填到历史交付。完整文件清单和结构校验报告见忽略目录 `acceptance-results/current-doc-review.json`。

本轮新验证：11 项评论／碎片／starter 单元测试及两项真实消费端 HTML 构建测试通过；主站构建通过，生成 289 页面、162 篇文章的搜索和 Markdown 导出；91 份维护文档元数据及 git diff --check 通过。未重新运行完整浏览器、独立安装／升级、远程 Giscus、npm／远程 starter 或线上验收，不沿用旧记录冒称本次验证。没有提交、push、发布、同步远程 starter 或部署。

## 2026-11-11 Giscus 依赖与旧实现残留复核

核对当前工作区的根／主题 package.json、package-lock.json、node_modules、文章与碎片组件及客户端：没有 giscus、@giscus/react、@giscus/vue 或 lit 安装依赖，也没有 Giscus web-component 导入。两处评论均复用 Giscus.astro、utils/comments.ts#giscusConfig 和官方 client.js；碎片仅增加原生弹窗及讨论切换层。同一列表页首次点击加载一个客户端／iframe，关闭保留实例，切换通过 setConfig 更新 term。此前审计中官方 web component 的描述属于早期实现，不能作为当前行为依据。

发现 ARCHITECTURE 的当前说明仍描述 npm web component、关闭销毁和异步 import，已按现有代码修正。现有超时、来源／当前 iframe 校验、旧讨论响应隔离、重试与焦点／滚动恢复都有实际职责，未为简化而删除。文档发现工具以 ARCHITECTURE、CODE_DOC_AUDIT 和主题 package.json 为输入；包依赖本身无需变更。用户配置、教程操作、视觉样式、发布工作流与历史 release 均未变化，传播候选不机械改写；旧审计保留阶段事实。本轮仅修正文档。新执行的 6 项评论／碎片单元测试和 91 份文档元数据检查通过；未重跑构建、浏览器或真实远程评论验证，不沿用旧验收数冒称新跑。

## 2026-11-11 碎片评论空白与复用修正（本地待审）

针对本地预览做实际网络／DOM 诊断：Giscus widget 和资源返回 200，无失败请求；新讨论尚无内容时的 discussion-not-found 不属于加载失败。确认两个本地缺陷：弹窗的 header 被 Cyber 全站 header 规则固定到面板外，标题／关闭控件脱离弹窗；客户端仅等本地模块 import 完成便清空提示，未等待远程 iframe 就绪，且没有远程失败或超时反馈。未声称通过修改网络环境修复外部服务。

弹窗标题改为局部 div；文章与碎片现在共用原有 Giscus.astro 和 utils/comments.ts 的配置类型／解析，消除重复仓库参数、语言映射及 term/number 筛选。文章维持官方 client.js 输出和原配置语义，弹窗保留官方组件的挂载清理小层；没有另建评论服务、修改依赖源码或访问私有接口。弹窗等待 iframe load 与可信来源／当前 iframe 的公开就绪消息，15 秒未就绪或显式错误显示九语失败／重试，正常空讨论可就绪。关闭、重试、导航清理计时器和监听；忽略其他来源消息。

完整 check 通过（161 测试、类型零错误／警告、构建及 About 校验）；6 项弹窗专项和原并发完整 Chromium 192 项通过。覆盖慢／静默远程、load 不等于 ready、超时重试、错误／空讨论、关闭初始化中任务、移动端关闭控件边界；原有文章九语及自定义映射的最终 HTML 属性测试继续通过。真实 Giscus 复测状态 ready、iframe 可见，未提交评论或合并／删除讨论。

按工作区差异运行文档工作流，更新架构、视觉、验收参考、npm README 和九语 demo／starter User Guide 5；五篇教程的 45 对源文件保持一致。README 的基本启用步骤、CLI／升级协议未变，历史 release 与旧审计段落保持历史。check:docs、lint 和 git diff --check 通过；原始证据在 acceptance-results/fragments-loading-*。本地 demo 的评论继续临时开启供用户 review，包／starter 默认仍关闭；交付前需恢复临时开关。未提交、发布或 push。

## 2026-11-11 Fragments／碎片（本地待审）

基线 `2fbb9201d9b3d96cafd165250de847dec74d9b2c`，沿 package schema/defaults → 派生配置／诊断 adapter → 内容 loader／条件路由 → 菜单／九语消息 → Markdown 列表 → 原生 dialog／官方 Giscus web component → 主 CLI／starter manifest 核对。命名统一为 fragments／new-fragment／theme.fragments；包与 starter 的列表和评论均默认关闭，demo 仅开启列表。未开启时不读取碎片内容，也不占用用户自定义 fragments 路由。文章评论配置与原有讨论关联不变；不自动合并或删除 GitHub 讨论，不修改第三方实现。

九语 README、新增独立 User Guide 5、Guide 2 入口及 demo／starter 教程源同步。完整五篇教程的 45 对文件逐份一致；指南明确旧用户先升级、默认只创建默认语言文件、补译复制原文件并保留 ID、配置 Giscus 的四个核心字段、静态重建部署，以及升级器不改个人配置／教程。当前架构、视觉参考、维护／打包／验收说明、npm README、AGENTS、UPGRADING、Unreleased changelog 与文档发现规则同步；源码到文档映射见 ARCHITECTURE 的 Fragments 章节。

验证：lint、完整 check（160 项测试、类型零错误／警告、构建及九语 About 校验）、原并发完整 Chromium（188 项）通过。构建保留 162 篇文章的搜索与 Markdown 导出，碎片列表独立；公式沿用全局开关和现有样式。独立 tarball starter 的 14 组构建、CLI、保护与审计通过（0 漏洞）。真实下载 0.28.0，经本地 fixture registry 用 npm exec/npx 升至未发布的 0.30.0 模拟包，104 个原有文件逐字节保留；旧项目未添加 scripts 即可使用 new-fragment，主动开启后显示原有碎片。这个版本号仅为测试夹具，不是本次发布。

测试修正包括：共享 node_modules 的临时项目改用各自 Astro/Vite 缓存；浏览器夹具在启动并行浏览器前构建；标签计数随新增教程更新；首页断言区分实际 CSS 内边距与 sticky-footer 的剩余空间，保留交互前后位置不变检查。未为通过测试修改首页样式、第三方依赖源码或限制并发。

文档工作流以当前工作区运行 suggest:docs，广泛命中的历史 release／旧审计段落保持历史，不写入尚未发布的功能；CLAUDE／Cursor 继续指向中立入口，无须重复规则；分支政策、主题提交清单与已有 npm 发布机制未变。check:docs 通过。原始日志与教程校验记录位于本地 acceptance-results/fragments-*，升级证据见 acceptance-results/upgrade-1794341661653/report.json。所有结果均为本地验收；尚未提交、发布、push、同步远程 starter 或部署线上 demo。

## 2026-11-10 0.28.0 正式交付收尾

本次可选共享评论已发布为 0.28.0，来源 f8a85fe，starter a69a42b。前面的“本地待审／未发布”段落保留为实现阶段的历史记录；实际发布、安装／升级、Linux 与线上验收事实统一见 [0.28.0 发布账本](releases/0.28.0.md)，不另复制一份状态表。

收尾再次按代码与交付事实核对：npm 只接受一次上传，扫描期间只重试读取／下载；源包 308 文件匹配，个人博客真实 0.27.2→0.28.0 升级保留 142 文件，未添加自动合并／删除讨论或改写配置步骤。修正 ARCHITECTURE 残留的 0.27.0“未完成发布”表述，并把 UPGRADING 保留的旧迁移锚点移回 0.27.0 迁移章节，保持既有链接可用。README／demo／starter 教程的内容和默认行为无需再变；收尾只更新主仓库维护／发布文档，无须再次发布 npm。

## 2026-11-10 可选跨语言 Giscus 与独立评论教程（本地未发布）

以 `05d2bb2a40acca9b476bc0cf2115b3d746b82d4a` 为基线，沿 schema/defaults → project/config/theme 与诊断 adapter → 标准文章路由 → BlogPost → Giscus 官方 client script 核对。shareAcrossLocales 默认 false；普通模式映射、严格匹配和语言默认值不变。显式开启时要求 specific、空 term/number 和 strict 1，文章完整的无语言 slug 动态传入；缺失 slug 或配置冲突明确失败。无 GitHub 写入、讨论合并／删除操作，未修改依赖源码。

文档工作流使用当前差异运行 suggest:docs。直接更新九语 README、npm README、ARCHITECTURE、UPGRADING 与 Unreleased changelog；将 User Guide 3 的评论章节独立为九语 User Guide 4，并由 manifest 注册到 starter 分发，原位置保留链接。九语 demo／starter 的全部 36 组教程文字及生成路由链接核对一致，14 份维护文档本地链接通过。配置示例与实际校验一致；迁移说明明确旧讨论不自动迁入，关闭共享并恢复原映射可恢复旧关联。新 starter 不开启共享，也不要求升级器改用户配置。

传播候选中的视觉规范、AGENTS／CLAUDE／Cursor 工作流入口、发布政策、展示清单及历史 release 文档职责事实未变，保持原文；没有把新功能写入已发布 0.27.2。代码与教程为本地待审变更，未发布、未推送，也未更新线上 demo 或远程 starter。

验证：156 项测试（含四种模式、九语、两篇目录 slug 的最终 HTML）；lint、check:no-build、主站 build 与九语 About runtime 校验通过，Astro 零错误／警告。新增第五篇 onboarding 内容使标签浏览器断言从 4 调整为 5。独立打包安装／类型／CLI 与源码保护验收通过（默认模式，未运行完整 --build 矩阵）；首次受限环境依赖解析失败，联网重跑成功。浏览器检查中，两项大循环共享 30 秒预算导致超时，现按语言／视口拆分，保留全部断言、原并发及每用例超时；另一个过渡动画用例改为在浏览器内原子采样瞬时帧，再验证最终清理，避免跨调用时动画已结束。没有改动主题视觉或依赖实现。九语导航同样拆为每视口用例，并单列 320px 搜索／元数据验证。最终全量 Chromium 186/186 通过（原 6 workers、无重试、每用例 30 秒），独立减弱动效复查 3/3 通过；此前减弱动效状态观测曾偶发失败，未修改其运行实现，保留失败日志，不声称已修复该偶发问题。验收范围与测试组织说明同步到 TEMPLATE_ACCEPTANCE。

## 2026-11-10 公开接口边界与用户指引复核（本地文档修订）

基线为发布收尾 `cb0cb1da88129212ce0174eacccbc5c4a4338a20`，并显式回看 `c5f8a2c..HEAD` 的已提交修复与文档变更后运行 suggest:docs，避免干净工作区漏掉历史变化。核对旧 `search.mjs` 的 index.writeFiles 调用、当前 getFiles／Node 写出路径和安装版本 Pagefind 1.5.2 的公开类型声明：writeFiles、getFiles 都是 index 的公开方法。更换公开接口不意味着此前用了私有接口；没有修改第三方实现、patch node_modules、monkey patch 或维护 fork。Pagefind 生成索引和浏览器搜索引擎，主题只负责筛选／配置、文件完成衔接和搜索 UI。公开接口与既有 entry 语言元数据仍是实际依赖，相关假设集中在集成层及回归测试中，不声称零耦合。

直接修正文档：AGENTS 与 AI_WORKFLOW 沉淀优先公开接口、禁止依赖源码修改／私有行为补丁、控制集成层大小的维护边界；DOC_SYNC_WORKFLOW 要求核对前后接口性质；ARCHITECTURE、TEMPLATE_ACCEPTANCE、0.27.2 发布账本与 npm README 明确前后均为公开 API。原版本的代码与验收事实不变。CLAUDE 与 Cursor 入口已指向上述中立入口／工作流，消费端 AGENTS 已禁止修改 node_modules，保留薄适配层，不复制一套维护规则。

用户指引复核范围：九语言 README、demo 三篇配置／写作／可选功能教程的 27 篇文章、manifest 实际选用的 27 份 starter 模板，以及 UPGRADING。沿 integration.mjs → project 配置／语言默认值及归一化 → 内容 schema／new-post／new-page／sitemap → 页面／浏览器脚本逐项核对：域名覆盖由包处理；对象深合并、数组替换；默认语言不能关闭；new-post 不覆盖且封面随机；无草稿／预约过滤；更新时间来自文章字段；doctor 包含构建；搜索在 build／preview 生效、按语言隔离且支持单文／全局关闭；分页 random 在浏览器加载时重选。检查 demo／starter 文本一致性与本地链接，未发现本轮需要改变教程操作步骤的偏移。保持教程正文和 updatedDate 不变，不把内部文件写出机制新增为用户安装步骤。

发现并修正 npm README 两处范围不清的旧指导：旧数学段落笼统称更新包不会接入处理器，现明确只有 pre-0.27 旧骨架需要一次迁移，集成版自动接入；机器可读上下文段落仍要求手动把参数传入构建集成，现按 integration.mjs 的实际自动转发行为，指导集成版用户只编辑 site.config.ts，不重复注册导出集成。九语言 README、教程和 UPGRADING 的对应步骤本身已符合这一行为，无需为同步而改写。其他历史发布、视觉／展示清单和元数据规范未发生职责事实变化，跳过修改。

本轮只改文档。未重跑或冒称新跑 0.27.2 的运行时／浏览器验收；本轮新执行检查通过：90 份维护文档元数据、19 份文档本地链接、九语言 27 篇 demo／27 份 starter 教程文本与链接一致性检查；原站 223 个源码／资源文件哈希保持一致。Git 差异仅含 Markdown，未改运行时和依赖实现。证据为忽略目录 pagefind-boundary-doc-inputs.log（显式提交范围）、pagefind-boundary-doc-suggestions.log 与 pagefind-boundary-doc-review.json。文档复核阶段按当时要求保留在本地；随后用户授权提交并推送此批文档，明确不发布 npm。提交和推送沿用既有检查钩子，不重新运行 npm 发布流程，也不运行会切换／提交 starter 的分发同步。已发布 npm 包内 README 不会随仓库文档推送自动改变。

## 2026-11-10 0.27.2 正式发布交付

用户随后授权正式发布 0.27.2，取代此前“先不发布／push”的约束。修复代码和回归测试保持不变；准备补丁版本、CHANGELOG、npm README 与发布账本，实际交付状态统一记录在 [0.27.2](releases/0.27.2.md)。此前本地调查记录保留当时的状态。九语言 README 与 demo/starter 教程的配置接口未改变，保留仍有效的固定版本选择示例，避免把实现细节变成用户配置步骤。正式流程必须重新执行默认 npm 发布门禁；此前 10 轮单测、400 次并发、14 构建、139 浏览器与升级模拟作为明确标注的已有实现验证，不能替代发布后的远程验收。

正式门禁已按默认流程重新通过。npm 0.27.2 从 7989851ec754f1ab4a04cda2d4607fe456ec8929 上传一次；仓库处理导致自动核验超时，恢复阶段仅重试下载，匹配准备 tarball 的 SHA-512、gitHead 和全部 307 文件。starter 712d63907f1f71bb0714815b6ba2fa63af77e9ed 已同步、审计、构建并推送，最终零漂移。Windows npm/pnpm 新装分别通过 52／50 项检查，真实发布的 0.27.1→0.27.2 npx 升级保留 133 文件；Linux Actions 42665628855 两项均成功。同步后的原站 223 文件与发布包 307 文件逐字节一致；线上九语言正文搜索及 144 篇文章完整库、261 sitemap URL／144 文章日期、终端 JSON noindex、全文导出与字体检查通过。当前用户配置和教程接口未变，因此未改写九语言教程。完整 refs、证据和未直接核验 Cloudflare 后台设置的边界见发布账本。

## 2026-11-10 Pagefind 写出完成竞态调查（发布前验证）

基线 `c5f8a2c651930dde9cc5310a2d5edbd2f3ba507f`，使用已安装 Pagefind 1.5.2 和原生 `writeFiles` API，四个独立进程／独立目录各执行 100 次，交替非空与空文章索引。400 次中 13 次在 await 返回后立即读到 0 字节 entry JSON，随后对同一文件重读均恢复为完整的 171／115 字节 JSON。单进程 100 次未触发不能证明没有问题；并行仅放大概率，不是解决方式。原始报告保留在忽略目录 `pagefind-parallel-probe.log` 与各进程 JSON 中。没有通过重复运行掩盖失败。

代码追踪：主题 `packages/theme/src/search.mjs` 原本 await 原生写出后立刻 readFile/JSON.parse。[官方 v1.5.2 输出模块](https://github.com/Pagefind/pagefind/blob/v1.5.2/pagefind/src/output/mod.rs) 中 common entry 与索引文件均经 Tokio File.write_all，返回前没有显式 flush；[同版本 lib.rs](https://github.com/Pagefind/pagefind/blob/v1.5.2/pagefind/src/lib.rs) 和 service/api.rs 将这一返回传给 Node Promise。[Tokio File 契约](https://docs.rs/tokio/latest/tokio/fs/struct.File.html) 明确说明 drop 时未完成的 IO 可继续，需 flush 等待完成。实测的“返回后空文件、随后完整”与此缺失的完成屏障一致，排除共享输出目录互相覆盖的解释。之前直接断言并发本身是根因并不严谨，降低并发只掩盖竞态。

本地修正使用[官方 getFiles 内存接口](https://pagefind.app/docs/node-api/#indexgetfiles)，从返回字节解析元数据并逐文件 await Node mkdir/writeFile，所有原生文件写完后才写主题语言清单和完成构建钩子。不加 sleep／重试／空索引兜底，不改默认测试并发。Pagefind 生成的文件名、字节、索引筛选、路径和浏览器行为不改；新增临时内存成本仅在构建进程，随索引包大小增长。真实原生错误、丢失或损坏元数据仍中止构建。回归覆盖完整二进制交付边界、原生错误、缺失／空元数据，以及非空／空／禁用站点。

文档路由：直接更新搜索构建架构说明、验收说明、CHANGELOG 的 Unreleased 和本审查记录。用户配置与使用方式未变，九语言 README／教程无需新增设置或迁移说明；历史 0.27.1 发布账本保持历史，不将本地补丁描述成已发布。调查阶段按当时要求未发布或 push，也未运行 starter 分发同步；后续授权交付见上方记录。验证已完成：修正后的同负载四进程 400 次零失败；默认 12 核可用并发环境下完整 153 单测连续 10 轮全部通过，无跳过和并发限制；主库完整检查通过，344 个 Astro 文件零诊断、262 页构建和九语言 About 检查通过。独立实际 tarball 安装的 14 组构建及阻断审计通过（0 已知漏洞），139 项完整 Chromium 功能回归通过（5.1 分钟）。冻结 schema-1 项目执行真实 npm exec 升级至未发布 0.29 测试包的五场景模拟通过，85 个用户文件保持字节一致；这不是远程 npm 升级验收或正式发布。lint、文档元数据及本地链接单独核验。证据为忽略目录 pagefind-race-summary.json、pagefind-suite-1.log 至 -10.log、pagefind-fixed-check.log、pagefind-installed.log、pagefind-e2e.log、pagefind-upgrade.log 和 upgrade-1794243975534/report.json。

## 2026-11-10 配置教程双发布面核对

审查基线为 `d2b85217615bdf06da9f5ffe415894c2b248a852`。此前只同步 starter 教程、保留 demo 教程的处理不满足维护者指导文章的职责；“保护用户内容”适用于消费者项目升级，不能作为公开 demo 教程过时的理由。本轮同时更新主站 `src/content/blog/<locale>/starter-guide-*.md` 与 manifest 实际选用的 27 份模板，九种语言共 54 个文件保留原 URL/pubDate，真实 updatedDate 为 2026-11-10。welcome 入口指向现有教程，未发现需要改动。

代码追踪与修正：`packages/theme/src/integration.mjs` → `project/site-url.mjs` / `project/config/site.ts` 已在包内统一处理域名环境变量，无需本地 URL helper；`project/defaults.ts` / `schema.ts` / `runtime.ts` 定义深合并、数组替换、语言与开关；`cli.mjs` / `scaffold/upgrade.mjs` 定义 schema-1 npm 升级和依赖回滚边界；`content-schema.ts` / `project/i18n/posts.ts` / `sitemap.mjs` 定义文章字段、发布日期排序和真实更新日期；`scaffold/new-post.mjs` 实际随机选封面，德语、俄语、葡语和繁体旧文称固定／稳定选择已修正；`utils/pagination-style.ts` 只是静态回退，`components/pagination/CyberPagination.astro` 与 `scripts/cyber-pagination.js` 在浏览器每次加载时为 random 模式重选颜色，九语言旧说明已修正。数学处理器由 integration 自动接入，只对 pre-0.27 骨架要求一次迁移。所有教程清理“发布后”措辞，补明失败构建产物不得部署及 pnpm 手动更新路径。

文档路由：直接核对配置／写作／功能三篇、九语言 README、UPGRADING 与架构说明；README 同步其发布状态和分页错误，UPGRADING 现有迁移／回滚边界与代码相符，无需改写。传播至 DOC_SYNC_WORKFLOW、PACKAGING_WORKFLOW、ARCHITECTURE：明确教程虽然不强制维护文档元数据，仍必须核对 demo 与 starter 两个发布面。历史版本账本保持历史，不重写发布事实。无主题运行时、视觉、site config、音乐、图片或其他用户文章变更，不发布空 npm 版本。本轮新执行检查通过：89 份文档元数据、lint、151 单测、344 个 Astro 文件零诊断、262 页完整构建和九语言 About 校验；独立内容检查确认 27 篇 demo 与模板相同、生成 HTML 和 sitemap 使用真实更新日期、系列链接与图片存在、其余博客文章无修改。隐私扫描 711 文本与 8 图片无发现。证据保存在忽略目录 tutorials-20261110-{doc-suggestions,lint,check}.log 与 tutorials-20261110-content.json。starter 和线上交付需继续使用正式同步与实际 HTTP 回读，不能由本地构建替代。

交付回读：教程源码提交 `337d3fb3dcf84b147e0cb1f278ce1965b0943a9e` 已推送，官方 starter 提交 `06a05c7fd2dfa4c267dc10695c1d8e31c473d014` 已推送，包版本保持 0.27.1。正式同步及审计通过，最终零漂移；远程分支 27 篇教程和九语言 README 与维护源一致。demo 自动构建成功后，实际 HTTP 回读确认全部 27 篇正文与本地构建一致，页面 modified_time 和 sitemap 日期为 2026-11-10；九语言 144 篇文章、18 页归档和旧文章入口仍完整。未直接登录 Cloudflare 查看生产分支设置，不将构建状态等同于设置核验。同步前后的 223 个 src/public 文件哈希保持一致，只有一次 checkout 引起的纯换行转换被恢复。

pre-push 单测曾出现 Pagefind 空 JSON 读取失败；单独测试及随后完整 151 单测／构建门禁通过，未修改运行时或跳过断言。公开模板首次下载遇到连接超时，保留失败日志并重试，不能把网络失败记为安装成功。重试公开 npm 模板验收最终通过，涵盖全部十个用户脚本、CLI 参数与无覆盖行为、真实 npx 升级、自定义语言／配置、dev 与 preview 检查；临时站点停止并清理。报告为 `template-npm-1794242660125/report.json`。传播候选中的视觉参考、主题展示／提交清单和历史发布账本不因本轮教程事实修正而改写，原因是产品功能、视觉和历史发布事实均未改变。

## 2026-11-09 最终发布验收

npm 0.27.1 已发布并核验全部 307 文件、gitHead 和 SHA-512，0.27.0 保留历史事实且由补丁替代。最终 starter c2e1d046ec4155536a2acc72a108caabad754a20 通过官方同步与零漂移核验，运行依赖严格只有 Astro 和主题包。最终 Linux Actions 42643359441 的 npm / pnpm 两项均成功；主库 151 单测、完整 139 浏览器场景、独立安装 14 构建矩阵及审计通过。Windows 最终公开新装 npm/pnpm 通过，真实已发布 0.27.0→0.27.1 升级保留 133 文件，旧骨架拒绝升级保留 174 文件，未来 Code Lab 跳版本模拟保留 85 文件。原站 204 文件恢复 checkout 引起的纯换行差异后逐字节一致。

九语言线上全文章、归档、About、全文导出、OG、sitemap 真实日期及终端 JSON noindex 均核验通过。未登录 Cloudflare，不能声称直接查看了生产分支设置或部署 SHA；记录的是真实 HTTP 内容与构建状态。详见 [0.27.1 最终交付账本](releases/0.27.1.md)。本轮只更新维护／发布证据文档，九语言 README 与 27 篇 starter 教程无需重复改变已验证行为。

## 2026-11-09 官方 starter 同步一致性修正

最终 sync-starter:check 发现两类维护工具差异：旧 syncStarterRuntimeDeps 在薄 package 工厂之后重新添加主库的五项运行依赖；git show 对缺失的 [lang] 路径可能成功返回空内容，被误判成仍存在的旧路由。公开 starter 实际没有旧标准路由，已通过构建；根依赖则确有冗余。移除旧依赖复制阶段，改用字面 git cat-file blob 读取并新增两组回归测试；公开模板验收额外断言运行依赖只有 Astro 与主题包。工具修正不改变已发布 0.27.1 包，必须重新走官方 starter 同步并通过最终零漂移核验。先前使用旧工具通过的模拟安装不能替代最终真实分发验证。

## 2026-11-09 Linux/pnpm 远程门禁与 0.27.1 修正

0.27.0 真实公开 Windows 新用户／npx 升级通过后，首轮 Linux Actions 在 pnpm 隔离依赖下发现分享图构建错误：Yoga 的 CommonJS glue 被内联到 ESM 后缺少 __dirname；独立 Windows/pnpm 复现还出现 Sharp 无法从生成 chunk 解析。修正只将包自己的纯 Node 渲染器保留在原始模块上下文，未改绘图、字体、压缩、组件或浏览器视觉。独立 pnpm 旧版本失败、安装修复 tarball 后 doctor/build 通过。该变更属于 npm 包运行／构建行为，必须使用新补丁版本 0.27.1，不能覆盖已上传的 0.27.0。

同一 Actions 的 npm 浏览器轮次通过 137/139；近上限解码测到 3518ms，原测试混入 Playwright 点击与轮询往返，现改在浏览器内测 click→done（包括解码计算），仍限制 3500ms；Oracle 整项 30 秒耗尽，允许总时间 60 秒但保持前进／返回各自期限及所有交互断言。CI 串行运行全套，不跳过测试或改变运行时效果。后续实际全套结果与发布状态分别记录在 0.27.0／0.27.1 发布账本，不把首轮失败隐去。

## 2026-11-09 正式交付前的教程分发修正

正式 npm 发布门禁通过后，分发核对发现 27 份教程覆盖文件尚未接入 starterSourcePath，之前的安装矩阵因此使用了旧文章源，而不能作为新教程已分发的证据。本轮明确接入映射，保留 welcome 与主站原文章不变；修复一份繁体中文教程被维护 manifest 文本污染的问题，清理所有教程的未发布措辞及旧分页数值，记录真实教程更新时间。新增单元测试检查 27 份源映射、文章 frontmatter、真实升级命令及无维护脚本文本污染。此前关于教程覆盖已生效的描述以本轮修正和后续新矩阵／远程验收为准。

这是维护端分发／教程修正，不改变已上传 0.27.0 的包文件；源 tag 仍必须对应实际 npm 上传的 76b4f1e2fdb3564599e07940be4c95380e216cc6。不得为 npm 传播延迟重复上传。完整发布与后续门禁的实际结果见 [0.27.0](releases/0.27.0.md)。

## 2026-11-09 二次架构审查与历史 Release 对照

通过 GitHub API 读取最近 20 次实际 Release（v0.26.0 至 v0.11.3），并逐个核对本地 tag 的文件差异；原始响应／路径清单保存在忽略的 `architecture-review-releases.json`、`architecture-review-release-paths.json`。下面判断的是**相同改动放进 schema-1 新架构之后**的交付方式，不声称旧版 skeleton 已能自动升级，也没有把 20 个历史包逐个安装到新结构中。历史发布事实与源码不改。

| 历史版本                                                                            | 实际改动类型                                 | 新架构交付边界                                                   |
| ----------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------- |
| [0.26.0](https://github.com/anglefeint/astro-theme-anglefeint/releases/tag/v0.26.0) | About 窗口和页面组合                         | routes、组件、控制器一起随包升级                                 |
| 0.25.0                                                                              | 文章作者、标题锚点                           | layout、脚本、SEO 随包升级                                       |
| 0.24.1                                                                              | 默认每页十篇                                 | 包内默认值随包升级；用户明确页数不变                             |
| 0.24.0                                                                              | Cards/List、归档总数和首页计数               | routes 与组件调用同步升级；demo 文章不自动复制                   |
| 0.23.0                                                                              | About 目录、Contact 菜单、OG 编码            | routes、菜单、构建逻辑随包升级                                   |
| 0.22.0                                                                              | AI-readable 可选站点上下文                   | integration 自动接线；作者按需填写内容                           |
| 0.21.0                                                                              | Markdown 导出、文章布局、封面和安全 override | 包内功能自动接线；根 package override 需单独审阅，个人封面不覆盖 |
| 0.20.1                                                                              | 默认阅读卡、插图和 Vite 更新                 | 默认卡／包资源可更新；自定义卡列表保持；宿主依赖需兼容审阅       |
| 0.20.0                                                                              | Frontier 菜单和阅读卡                        | 菜单、页面组件、包资源一起升级                                   |
| 0.19.0                                                                              | Decoder／特效生命周期                        | 包内控制器、样式、翻译升级                                       |
| 0.18.2                                                                              | 首页间距、文档预览图                         | 包内 CSS 升级；用户 README／预览图不重写                         |
| 0.18.1                                                                              | 播放器紧凑模式、首页信号                     | 包内组件、样式、脚本升级；个人音乐不覆盖                         |
| 0.18.0                                                                              | Decoder 新页面、终端 JSON                    | integration 注册页面，routes／脚本／类型一同升级                 |
| 0.17.0                                                                              | 终端文案和 Oracle                            | 包内消息适配与脚本升级；用户文案覆盖保留                         |
| 0.16.0                                                                              | 本地化首页标题                               | 包内类型／解析／组件升级；已有全局标题仍有效                     |
| 0.15.0                                                                              | 首页开关、footer 链接、示例音乐              | 可选默认值／解析随包升级；音乐文件与用户配置不覆盖               |
| 0.14.0                                                                              | Matrix 首页、Oracle、新开关                  | routes／组件／默认值一起升级；默认关闭的功能仍需主动开启         |
| 0.13.0                                                                              | Markdown／MDX 数学集成                       | integration 自动接线；Astro/Node 不兼容时停止                    |
| 0.12.0                                                                              | social rel 可选字段                          | 加法型配置与渲染随包升级，无需重写列表                           |
| [0.11.3](https://github.com/anglefeint/astro-theme-anglefeint/releases/tag/v0.11.3) | About 换行样式                               | 包内 CSS 升级，原配置文本保留                                    |

代表性可执行重放在 `scripts/check-package-upgrade.mjs`：从固定 schema-1 接入文件创建独立个人博客、安装真实本地 tarball，再以本地测试 registry 执行真实 npm exec/npx 从 0.27 跳至未发布的 0.29。未来包新增 Code Lab 路由、Frontier 菜单、组件、打包后的客户端模块和兼容默认开关，并改变默认分页。检查用户明确分页／音乐覆盖、八个启用语言的新页面和关闭语言缺页；浏览器实际点击菜单、格式化 JSON、处理无效输入并切到日语。随后测试关闭新功能以及同名用户页面冲突，后者必须明确失败并保留文件。Code Lab 仅是测试包，不加入正式产品。

第二次审查还修复标准路由冲突检查仅识别同名 .astro 的缺口，覆盖 Markdown/MDX、index 别名、具体启用语言目录、改名的动态语言参数和 JSON 端点；新增一组保护测试。另补充两处边界：失败后依赖恢复不代表 dist 已恢复，CLI 明确禁止部署未完成产物、要求重新 doctor；维护政策改为保留固定 schema-1 跨版本验收，取消与新架构冲突的“历史升级不是要求”泛化表述。九语 README 安装位置提示公开 starter 当前仍为 0.26，新命令尚未交付；UPGRADING 增加具体 import 替换、样例与个人文件重名、完整配置数组、依赖备份不含内容、禁止并发操作和失败输出恢复说明。没有 push／发布／远程 starter 改动。

本轮最终复验：147 项单元、262 页构建／九语 About、343 文件 Astro 零诊断、lint、独立安装 14 构建矩阵与 audit（零已知漏洞）、139/139 功能浏览器检查（两 worker，3.0 分钟）通过。Code Lab 真命令重放保护 85 份夹具文件，五类场景与一次预期冲突拒绝通过；204 份原仓库内容／配置／资源哈希仍一致。文档候选／处置保存在 architecture-review-doc-*.json，88 份元数据及 26 份变更 Markdown 的本地链接通过。首轮缺必需布局属性的失败与真实依赖恢复证据单独保存，不掩盖为首轮全通过。平台覆盖仍限本次 Windows／Node 24／npm／Chromium，远程新 starter 验收须待发布后执行。

## 2026-11-09 集成架构与一条命令升级（0.27.0，本地准备）

用户在早期 SEO 方案之后明确授权阻断式架构升级，并要求保留内容／配置／音乐图片、维持功能视觉、完整测试且不 push。本节替代下方同日 starter-only SEO 交付方案；早期记录保留为过程事实，不再代表最终实现或 npm 发布判断。

以 main `90202476c1ad7c23887dd75d5b46832acd143f38` 之上的最终工作区为输入，核对包内 integration → 标准 routes → project 配置／i18n → 原组件样式脚本 → 构建产物；另核对 package tsconfig／类型别名、manifest 中薄 starter／教程源覆盖、升级 bin → npm 元数据／兼容门禁 → 依赖备份／安装／doctor／恢复。根目录现有 site-config 字节不改，旧 helper 转发到包；根适配器／模板只留作维护诊断夹具，不分发到用户项目。包内字体使用原文件字节，视觉参数与页面组成不重设计；既有 LangSwitcher 字号／行高工作区改动保留。204 个原配置、文章、图片、音频等文件哈希一致。

同步九语 README、包说明、UPGRADING、架构、视觉源码归属、工程地图、贡献指南、分支／发布／维护／AI 工作流、验收、CHANGELOG、版本索引和 0.27.0 记录。新 starter 的 27 份教程源覆盖更新升级说明，而不改 demo 中已发布的文章源。元数据校验的 README 升级命令政策同步为真实新 bin 入口。旧项目需一次新目录迁移，新 schema-1 npm 项目以后运行 npx 升级；Node/Astro／未知 schema／非 npm 锁文件／缺 lockfile 明确停止，无自动跨 schema 迁移。公共 tsconfig 随包升级，不要求作者维护 node_modules 内部路径。

最终主库检查通过：146 项单元测试、lint、零 Astro errors/warnings/hints、262 页构建及九语 About 校验。独立安装完整 14 构建矩阵与 audit 通过；公共 tsconfig 迁移后再跑独立安装／类型／scaffold／audit 通过。真实 npm exec/npx 夹具从 0.27 跳至未发布的测试包 0.29，增加真实 Frontier 菜单、按钮和页面，用户文件逐字节不变；失败恢复和只读预检另有单元测试。首轮高并发浏览器 136/139 通过、三例超时；降低至两 worker 的两次完整复验均 139/139 通过，不改运行效果或断言。音乐十组功能检查通过；Workers 本地 HTTP 验证 JSON noindex／原内容、其余 HTML/RSS 不受影响、字体字节和全部 sitemap 路径／文章日期一致。不宣称外观截图审查、远程交付或未测试平台覆盖。

执行 suggest:docs 的最终候选／逐文件处置保存在忽略的 architecture-final-doc-*.json；本地链接及元数据单独核验。CLI／代理入口和文档算法仍指向现有中立指南；通用产品身份和历史版本事实不重写。其余验证证据及平台边界见 [0.27.0](releases/0.27.0.md)。没有提交、push、发布 npm／GitHub Release、同步 starter 或部署。下一次真正交付必须按包行为变更流程发 npm、同步 starter 并做远程验收，不能沿用早期“不需要 npm”的结论。

## 2026-11-09 Starter SEO 与升级通知（早期方案，已被集成升级替代）

以 `90202476c1ad7c23887dd75d5b46832acd143f38` 之上的工作区为输入，按代码优先核对 `astro.config.mjs` → starter-owned `scripts/article-sitemap.mjs` → 渲染文章日期 → XML，以及终端 JSON 路由 → `public/_headers` → Cloudflare 本地静态响应。`scripts/starter-manifest.mjs` 纳入新增辅助脚本和 header 文件；About 校验脚本检查配置中的虚拟路径是否进入 URL 属性。已有 `LangSwitcher.astro` 字号／行高改动和 `output/` 不属于本次 SEO 交付范围，保持原状；若未来将该包内样式改动一并交付，需要另行判断 npm 发布。

`suggest:docs` 的直接命中与传播候选用于责任核对，而非全部重写。更新九语 README、包 README 中过时的封面说明、UPGRADING、架构、CHANGELOG、版本索引和本记录；通知流程同步维护工作流、AI 工作流和 package runbook。升级指南逐文件说明手动合并、现有依赖、验证命令、托管头限制及尚未发布的状态。包 README 的封面修正只是文档更新，旧 npm tarball 不会被原地重写。

发布通知与代码分发分别记录：本次准备 Unreleased 公告；完成 main/starter 交付和远程验收后才创建独立 starter GitHub Release，不伪造 npm 新版本、不声称 `npm update` 或 `sync-adapters` 能安装这些文件。九语 README 给出 Releases 入口和订阅边界。AGENTS／工具入口、元数据规范、视觉系统、产品介绍、历史版本记录不改：配置与视觉行为未变，既有发布事实保持历史。没有为降低 Search Console 数字而移除标签页、禁用终端或增加虚构重定向。

复用本聊天前一步已执行的实现验证：140 项测试、lint、完整 `npm run check`（Astro 零错误／警告、262 页构建、九语 About 校验）通过；261 项 sitemap 中 144 篇文章日期与渲染元数据一致；Wrangler Pages 本地验证九语 JSON 的 200／原内容／noindex，以及 About、归档、RSS 无该 noindex 头。这些不是远程交付证明。本轮文档核对另行运行元数据和本地链接检查；候选与逐文件处置保存于忽略的 `acceptance-results/starter-seo-doc-*.json`。目前未提交、未 push、未同步 starter、未发布 npm／GitHub Release、未部署；源码和分发验证完成后再更新交付状态。

## 2026-11-07 About 窗口与目录

以 `2d7cc4e` 之后的工作区为输入，按代码优先核对 project-owned About 路由 → 包内控制组件、window controller、背景终端桥接、九语言标签和样式 → 本地功能检查与安装／打包检查。最终行为以代码为准：大框全屏而非网页全屏；标题栏不吸顶；红色关闭后用右侧工具栏 About 入口，黄色最小化才用右下角 dock，并保留页面高度和位置；刷新不会自动全屏。早期布局与动效尝试没有作为最终功能写入文档。

更新架构、视觉参考、九语言 README、包说明、升级指南、验收指南、CHANGELOG、版本索引和 0.26.0 版本记录；本节记录处置。项目 About 路由本来已由 manifest 管理，新组件／脚本／样式属于 npm 的现有目录覆盖，打包检查新增必须入包断言，manifest 注释明确此分工。既有 About 开关、配置 schema、adapter、SEO／文章内容链路和发布政策未改变，其余候选和历史记录不重写。公开 README 仅增加一句功能与路由迁移提示，不把本地存储偏好写成自动全屏权限。

本地 21 项浏览器场景、138 项单元测试及 lint／完整检查已通过。正式发布的 14 组隔离构建、npm 下载／264 文件源码核验、starter 同步和公开模板验收均通过；线上九语 144 篇文章及十一项 About 交互也通过。首轮发布检查发现 starter 不带升级指南，九语 README 链接已改为主仓库地址；npm 上传后的暂时下载 404 按恢复流程核验，没有重复上传。实际交付与限制详见 [0.26.0](releases/0.26.0.md)。候选和处置记录保留在忽略的 `acceptance-results/release-0260-doc-*.json`。不因文档描述修改运行代码，也不把旧截图当作最新窗口交互的证据。

## 2026-11-05 作者署名与小节链接

以 `4ceef3fd41099a3d0f4339a1ee465779cad1d5d6` 之上的工作区为输入，按代码优先核对现有作者字段／About 开关 → BlogPost／BaseHead／JSON-LD → 小节链接模块、样式与生命周期 → 本地功能测试和安装矩阵。文档修正不驱动运行代码；原有源字段、路由、adapter、manifest 与默认配置均不新增。

更新架构、视觉参考、验收指南、包说明、升级指南、CHANGELOG、release 索引、新版本记录与本节，共九份文档；其余候选保留：九语 README 的简洁介绍与用户设置没有变化，代理／文档／发布政策不变，历史记录不重写。仅修复 CHANGELOG 中失效的旧升级锚点。元数据候选覆盖 86 份文档，传播项与元数据错误均为零；候选和逐文件处置存于忽略的 `acceptance-results/release-0250-doc-map.json`、`release-0250-doc-dispositions.json`。

实现以实际行为为准：作者名匹配站长且 About 启用时才生成可见链接和结构化作者 URL；不推断社交身份。小节复用既有 ID，复制 canonical URL，成功提示在图标右侧，失败保留手动复制，排除域名浮层。新增模块在既有包目录覆盖范围内，pack 检查要求它实际入包。安装矩阵新增 guest 作者和 About 关闭的断言。没有把这些功能宣传为 GEO 排名或 AI 引用保证。

本地 14 项文章相关浏览器检查通过；源码完整检查、构建和 lint 已执行通过，文档元数据及本地链接核验通过，隐私检查未发现凭据／私人邮箱等模式。没有自动执行外观截图审查。正式发布、安装与远程交付的实际证据和边界记录在 [0.25.0](releases/0.25.0.md)，不将发布前本地测试当作交付证明。

> Commit references in this record follow the cleaned Git history. Published npm metadata retains original commit IDs; historical text normalization may differ from archived npm tarballs.

## 2026-11-04 Home and archive documentation sync

后续交付：本节记录发布前的代码优先审查过程；0.24.0 已通过 npm 下载／源码核验、starter 交付和公开模板验收。实际提交、门禁、失败恢复和验证边界见 [0.24.0 发布记录](releases/0.24.0.md)，不以本节早期“未发布”状态描述当前交付。

本轮按 [文档同步工作流](DOC_SYNC_WORKFLOW.md) 审阅 `main` 基线 `91fef2c41ceaa04f55a1befeaef39a800b6b161d` 之上的完整未提交工作区，涵盖首页、博客／标签归档、About 目录、Decoder 阅读资源、18 篇九语 Demo 文章与新增功能测试。代码定义当前事实，未执行提交、npm 发布、starter 同步或线上部署。

### 工作流与责任处置

执行 `npm run suggest:docs` 获取初始直接命中与依赖传播集合；文档修订后再运行 `node scripts/suggest-doc-updates.mjs --json`，最终责任清单覆盖 83 份维护文档。广泛匹配来自架构、路由、视觉与公开文档的传播，不代表每份都需要修改。候选、输入路径、元数据与逐文件处置存于忽略的 `acceptance-results/final-doc-sync-routing.json` 和 `final-doc-sync-dispositions.json`；长期结论保存在本节。

| 文档责任                                                                                          | 处置                                                                                                                              |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [视觉系统](VISUAL_SYSTEMS.md)                                                                     | 将迭代中累积的长段落归入 Home、Blog List、About 目录和 Decoder 阅读资源；记录最终颜色、尺寸、计时、存储、键盘／减少动态效果边界。 |
| [架构](ARCHITECTURE.md)、[项目总览](../anglefeint.md)                                             | 补齐项目路由 → 包组件／脚本／CSS → 输出 → 功能测试映射，明确总数／偏移 props 与共享循环生命周期。                                 |
| 九语 README、[主题包说明](../packages/theme/README.md)、[主题目录文案](../ASTRO_THEME_LISTING.md) | README 仅增加用户可理解的 Cards/List 操作说明；包说明保留组件接入边界，目录文案补充归档能力，不搬入维护流程。                     |
| [升级指南](../UPGRADING.md)                                                                       | 新增 pending source 段落，列出四个需要配套合并的项目路由；不虚构版本号或声称当前 npm 已包含改动。                                 |
| [验收指南](TEMPLATE_ACCEPTANCE.md)                                                                | 列出新增永久功能测试及其边界，区分本地源码验收、视觉反馈与发布交付验收。                                                          |
| AGENTS、CLAUDE、Cursor、AI／文档工作流与元数据规范                                                | 规则、命令和元数据契约未变，保留。                                                                                                |
| 打包、发布、维护 runbook 与贡献指南                                                               | 既有 package files 和 starter manifest 已覆盖相关组件／脚本／路由；流程未变，保留。新 Demo slug 不进入 starter 内容白名单。       |
| 提交检查单、历史 release notes 与 release 索引                                                    | 检查责任和既有历史未变；没有本轮正式发布，不重写历史、不新增虚构发布记录，也未自动刷新截图。                                      |

### 核对后的实现事实

- 博客与标签文章页共用视图切换，浏览器存储键为 `anglefeint:blog-view`；本地存储只记视图，不改变每页九篇的静态分页。`startIndex` 和 `totalPosts` 由项目路由提供，标签路由使用 Astro 的 `page.start`／`page.total`；省略时组件只知道当前 slice。无 JavaScript 显示卡片，存储不可用仍能切换。
- 卡片宽屏首篇全行、其余三列，平板两列、手机一列；List 使用固定青色／洋红档案边角、连续编号、范围／总数、数字日期和最多两个独立标签链接。卡片链接使用 sibling tag anchors 与 stretched title link，避免嵌套链接；禁用 tags 时不生成标签链接。
- 卡片保留原 0.45 秒光晕闪烁与斜切边角，透明矩形描边和 polygon 裁剪避免双框；标题故障抖动保持关闭。分页使用九色斜切样式。About 目录光点三秒一圈、停三秒，hover/focus 暂停；Decoder 阅读卡片八秒错峰边角脉冲，hover/focus 固定点亮。减少动态效果保留静态反馈。
- 首页路由传入真实的最新文章数／本语言总数；LATEST 光标、文章行 650ms 单次信号与 ALL 圆角渐隐底光归前景 CSS。ALL 的兔子、提示符和文字都在同一点击范围，手机使用更小兔子槽位。
- 代码雨保留密度、速度与仅头字符模糊发光，鼠标 110px 内的局部唤醒复用原循环；裂纹脉冲每 4.5 秒触发，单次 1.5 秒，在交点唤醒已采样雨列，修复／液态状态使其淡出。右下角门入口的 120px 靠近提示不激活／加载场景，触摸忽略；共享隐藏页面、BFCache、减少动态效果与资源释放机制不变。
- 两篇 Demo 动机文章各九语，使用既有封面和日期 2026-11-04。AI 阅读篇讲 GEO 与人类／Agent 共存；Decoder 篇先致敬密码朋克对全人类的贡献，再讲本地工具与可自定义的底部资源链接。实际字段为 `i18n.locales.<code>.messages.decoderPage.readings.links`，数组完整替换、空数组隐藏。Demo 文章不是维护文档，也不需要 `doc_id` 元数据。

### 修正、验证与边界

修正了视觉参考中散落的旧迭代描述、List 范围／计数语句、About 的旧六秒转圈／两秒停顿时序、旧九秒裂纹周期和 ALL 下划线／背景说明，并将已交付的 Decoder 阅读区标题中陈旧的 “unreleased” 去掉；本轮新增样式与交互本身仍未发布。

本次更新 17 份维护文档，保留其余 66 份候选。新执行的元数据检查覆盖 83 份文档且零错误，文档格式检查通过，431 个本地文件／锚点引用全部通过；文档元数据／配置测试 3 项、README／收尾验证器测试 5 项通过。验证器单测使用夹具，不当作发布验收。本次仅修改文档，不为文档整理重跑构建。此前同一源码工作区的 `home-interaction-check.log` 记录单元测试、scaffold／adapter／类型检查通过且零诊断；`home-interaction-build.log` 记录 262 页构建和 144 篇文章导出／搜索索引。`home-interaction-e2e.log` 有 6 项通过（含九语计数、指针、入口、生命周期与修复），`blog-views-e2e.log` 有 5 项通过，`diagonal-panels-e2e.log` 有 2 项 About 导航通过；这些是复用的本地证据，没有把场景数量相加当作无重复总覆盖。

本次逐项核对发现：封面反射 CSS 将键盘分支指向不可聚焦的 `.blog-entry:focus-visible`；文档整理时只记录，未改运行代码。随后用户明确要求修复，选择器改为 `.blog-entry:focus-within`，并在 `tests/e2e/blog-views.spec.mjs` 增加 Tab 聚焦与移走焦点时反射透明度变化的功能回归检查；视觉参考同步恢复 hover／键盘反射说明。自动化测试不证明视觉动效已逐帧验收，视觉取舍以本次聊天用户实际反馈为准；未执行安装包矩阵、公开模板验收、安全审计、线上核验或发布门禁。README 预览图未重新生成。

### 封面键盘反射修复后的文档复核

用户要求修复后的本轮复核仍以代码为准，仅修改文档。实际链路为 `BlogCards.astro` 的可聚焦 `.archive-post-link` → `.blog-entry:focus-within` → `theme-cyber.css` 的封面 `::after`：反射透明度由 0.65 提升到 1，焦点离开且无 hover 时恢复。扫描线的 `::before` 仍仅由 hover 触发；本次未将键盘反射描述扩展为键盘扫描效果。

沿用上述完整工作区作为输入，重新生成的责任集合为 52 个输入文件、83 份直接命中文档、0 份传播文档、0 个元数据错误。此前 17 份文档修订保留；本轮补充本记录、架构源码映射与验收指南，其他候选沿用上表责任处置，不改用户操作说明、配置或历史发布记录。候选存于 `acceptance-results/cover-focus-doc-routing.json`。

复用上一轮修复后实际执行的证据：`cover-focus-e2e.log` 中归档测试 6 项通过，包含无鼠标 hover 的 Tab 聚焦和移焦恢复；`cover-focus-check.log` 中单元测试、scaffold 与 Astro 检查通过（308 个文件零错误／警告／提示），`cover-focus-lint.log` 对应 lint 成功，`cover-focus-build.log` 中构建 262 页并导出／索引 144 篇文章。本轮只新执行文档元数据、格式和本地链接核验，不重复运行构建，也不把复用证据记作本轮新测试。

## 2026-10-22 十六项阅读资源与八列布局文档核对

交付收尾：0.20.1 已通过 npm 实际下载／源码哈希核验、starter 同步与公开用户模板验收，所有正式门禁保留。主工程及隔离／公开 starter 审计为零；成功的十四组构建完成一次，npm 上传一次。前置 Vite 漏洞和 npm 安装进程异常均在上传前阻断并恢复，未以跳过检查掩盖问题。源码／starter 提交、已执行检查与平台验证边界见 [0.20.1 发布记录](releases/0.20.1.md)。

基线 `a4d5fef`，核对完整未提交工作区：包内阅读组件、四张新配图、默认配置注释与九语用户说明。代码仍定义行为：八篇文章／邮件与八个项目资料入口；默认链接含三项 UTM，自定义列表完整替换，空数组隐藏。中本聪链接是 2008-11-06 回复，不是白皮书首发；Szabo 原文为 1996 年。新增封面本地懒加载，1440px 起八列，1101–1439px 四列，721–1100px 两列，更窄一列。消息／路由／schema／adapter／manifest 所有权不变。

本轮候选直接命中 77 份、依赖传播 2 份，共审查 79 份：更新 17 份、保留 62 份，另新增本次版本发布记录。元数据零错误，文档本地链接通过，23 张阅读区 WebP 无 EXIF/XMP/IPTC，新增文本隐私扫描通过。候选／责任处置存于忽略的 `acceptance-results/release-0201-doc-audit.json`。加上新发布记录后，元数据验证覆盖 80 份文档。

发布审计随后发现 Vite 8.3.2 新公告，第一轮在审计阶段即阻断、未跑安装矩阵或上传。main 更新到同一 8.3 系列的 8.3.5 补丁版并更新 lockfile，安装审计归零；追加同步升级指南、发布 runbook 与本版本记录。此依赖修复不改变主题配置接口，门禁保持完整，记录区分审计失败与真正上传次数。

按候选元数据责任核对九语 README、包说明、项目概览、架构、视觉、升级与验收；补齐新封面别名、列数、默认项数及版本边界。保留旧版发布记录，不把历史十二项／六列事实改成现状。发布与代理流程没有改变，不重写其规则。正式发布和远端验收结果记入 [0.20.1](releases/0.20.1.md)，不将本地证据当作已发布结果。

## 2026-10-20 0.20.0 交付收尾

npm 与公开 starter 已交付 0.20.0，完整门禁、十四组独立构建、113 项 Chromium 回归与远端用户模板验收通过。默认／空数组／自定义列表语义和 UTM 已核对；配置说明集中于包 README，九语用户入口保持简洁。npm 注册表延迟及 Windows 开发服务占用文件的恢复均有实际记录，没有重复上传或跳过检查。npm 源码、starter 提交、哈希、隐私检查与平台证据边界见 [发布记录](releases/0.20.0.md)。以下未发布段落保留为发布前文档核对的历史记录。

## 2026-10-20 Frontier 与 Decoder 阅读区文档工作流（未发布）

UTM 后续复核：十二个默认 URL 显式包含 `utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`，自定义 href 不自动追加参数。省略配置保留十二项，显式 `links: []` 隐藏卡片；现有消息回退规则不变。同步包 README、架构、视觉说明、配置注释和 Unreleased 记录，其余候选沿用下述责任核对，九语 README 已链接到集中配置说明，无须重复展开 UTM。最新 main 检查、126 测试、199 页构建、九语 About runtime、lint 及生成 HTML 的十二个 UTM 链接断言均通过；本次文档收尾复跑元数据、本地链接与隐私检查，未运行正式发布或完整发布预演。

基线为 `main` 的 `9006def`，输入为本轮完整未提交工作区，包含 Header、Decoder 路由、阅读组件与消息类型、样式、配图、配置示例及标题测试。`suggest:docs --json` 首次记录 12 个文件／目录输入，直接命中 78 份维护文档，额外依赖传播 0 份，元数据错误 0；原始候选存于忽略的 `acceptance-results/decoder-final-doc-workflow.json`。命中只代表候选，未把已发布 0.19.0 或旧版发布记录改成当前行为。

| 源码链路                                                                                                | 实际行为与对应文档                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CommonHeader.astro` → 现有 theme/i18n 适配器                                                           | About 保持直接链接，Frontier 是独立原生 details 菜单，仅链接当前语言 Decoder；Decoder 开关独立于 About。14px 三角、48px 目标、4px 下移及标题对齐，以实际 CSS 为准；ARCHITECTURE 记录结构与交互。                |
| `src/site.config.ts` → `DeepPartial<Messages>` → `getMessages` → Decoder 路由 → `DecoderReadings.astro` | 未新增 schema/适配器字段；`decoderPage.readings.tribute/links` 沿既有消息链合并。省略保留本地化默认值，数组整组替换，空值独立隐藏；无总数上限。九语 README 与包 README 给出用户入口和配置示例。                 |
| 阅读组件 → 本地封面 → 静态 HTML                                                                         | 四篇原文、八个资料／项目首页，外链新窗口，不转载正文。内置图不请求第三方；自定义远程图会正常发起浏览器请求。旧图按要求保留但不被组件导入。VISUAL_SYSTEMS 记录十二个封面别名、响应式列数及最终 18px／16px 字号。 |
| route → ThemeFrame/BaseHead → 标题断言                                                                  | 浏览器标题以 Decoder Lab 开头，保留 Base64、JWT 和本地化调用标签；canonical/hreflang/schema 沿原链路。`tests/e2e/decoder-page.spec.mjs` 的九语静态 SEO 检查已实际通过。                                         |
| starter manifest → route/template；package files/exports → component/types/assets                       | 原有目录导出与 manifest 已覆盖新组件、媒体及既有路由／配置模板，无需追加单独图片到 starter。UPGRADING 和 CHANGELOG 明确属于未发布功能，需要匹配的 Decoder route，不能宣称 npm 更新会重写用户页面。              |

本轮更新九语 README、包 README、UPGRADING、CHANGELOG、ARCHITECTURE、VISUAL_SYSTEMS、anglefeint、TEMPLATE_ACCEPTANCE 与本核对记录，共 17 份文档。README 开头的安装／写作／部署顺序未改，新增说明位于后部可选功能区。公用配置说明采用 GitHub 绝对链接，避免消费者 starter 中不存在 `packages/theme/` 路径。其余 61 份候选按元数据责任检查后保留：发布政策、代理入口和元数据规范没有变化；提交／上架材料的既有陈述仍成立；历史 releases 保持历史；未伪造安装、远端模板、npm 或生产部署验收。

此前本会话已通过完整 main 检查（126 单元测试、Astro 无诊断、199 静态页面与九语 About runtime）、lint，以及本地十二卡片九语言、六项目官网链接、图片解码、宽屏两行／手机无横溢出、菜单打开／Escape／外部点击和独立 About 链接检查。配置验收实际临时写入并恢复用户配置，覆盖 1／30 条完整显示、全量替换、自定义封面、文本卡片、空文案／空列表和无效链接过滤；这些额外浏览器脚本保存在忽略的本地证据目录，未声称纳入常驻自动测试。此次文档收尾复核最终 18px／16px 字号与对应高亮，新增文档不重复跑发布演练或安装构建矩阵。

本轮仅做文档同步与必要的只读／本地验证，没有提交、push、发布 npm、同步 starter、修改 Git 身份或向外发送审计原始数据。发布工作流与生产交付仍待后续明确执行。

## 2026-10-18 0.18.1 发布交付核对

播放器初始化与首页独立隐藏信号属于包内运行行为，因此按安全发布工作流交付 0.18.1。npm 源码为 `63d28c6`，starter 为 `fa8e119`，依赖声明与 lockfile 均为 0.18.1 基线；九语 README 的待发布提示已在发布准备时改为版本说明，保持后部功能参考位置。此前未发布核对段落是当时状态，未反向改写历史。

本轮通过 main 完整门禁、lint、14 组独立安装构建及 main/独立/生成/公开模板的零已知漏洞审计。完整 Chromium 首轮 105/109 通过，四项超时相关案例单进程复核全部通过，未为断言改动运行时。播放器独立夹具通过；npm 预演和正式发布复用已完成的完整门禁，仍执行不可跳过的审计、安装 CLI 与注册表验证。实际下载包哈希与准备产物相同。公开模板确认 0.18.1，14 个用户脚本、配置、dev/preview 和浏览器验收通过，临时项目与服务已清理。

starter 推送后，线上九语言 126 篇文章及分页、旧文章地址和标题与 main 匹配，首页新行为也通过浏览器核验。Windows curl 的 TLS 错误通过切换请求栈复核；历史失败夹具已保存到临时证据目录，避免污染 starter 的 Astro 扫描。完整证据与 Cloudflare 登录/活动版本、浏览器及平台覆盖边界见 [0.18.1 发布记录](releases/0.18.1.md)。此后收尾仅更新发布与核对文档，不需要再次发布 npm 或同步 starter。

## 2026-10-18 播放器初始状态与首页独立隐藏信号（未发布）

本轮以 main `e08634f` 为基线，审阅其后的未提交工作区，包含新增的 `tests/e2e/home-status.spec.mjs`。初始输入共 17 个路径：九语 README、架构/视觉参考、`MusicDeck.astro`、`music/controller.js`、`home-effects.js`、`home-page.css`、音乐浏览器夹具与新增首页测试。`suggest:docs` 的元数据匹配给出 75 份直接候选、无额外传播项、零元数据错误；候选较广是路径分类结果，不代表全部需要改写。工具首次受沙箱内 Git 子进程限制，重新以可读取工作区的环境执行成功；没有为此修改工具或运行代码。

沿 `theme.music` schema/defaults → adapter → ThemeFrame → MusicDeck → controller/storage → 生成 HTML/CSS/JS 核对：音乐功能仍默认关闭，空歌单不挂载；挂载后的播放器默认从 HTML 就显示小尺寸，`initiallyCollapsed=false` 优先于屏幕和历史记录，可在桌面或手机初始化为大尺寸。ThemeFrame 的转发参数是 `musicInitiallyCollapsed`，并非新站点配置项。手动切换、音量、曲目进度与播放恢复保留；BFCache 使用最新保存的表现状态，不机械重放初始化参数。音乐夹具使用 Astro 实际返回的预览端口，不再误测占用首选端口的其他服务。

沿 `theme.home.showTrace` → HomePage → home-page.css/home-effects.js → 浏览器输出核对：关闭开关会省略整个状态行；开启时左侧 PIRATE SIGNAL 与右侧 TRACE 各自隐藏、悬停或选中时独立显现，全选显现两项，方块光标只跟随右侧。选区监听复用既有 AbortSignal、pageshow 和销毁链，没有新增计时器或渲染循环；CSS 悬停不依赖 JavaScript，选区联动需要首页脚本初始化。底部内边距为桌面 0.8rem、手机 0.75rem，显现不改变布局。它与右下角钥匙孔终端无关，不能混写成同一交互。

更新九语 README 的后部功能参考、包 README 的组件参数边界、ARCHITECTURE/VISUAL_SYSTEMS 的源码与测试对应、TEMPLATE_ACCEPTANCE 的新增覆盖、工程概览和 UPGRADING。CHANGELOG 增加 Unreleased，明确尚未发布；没有更改 0.18.0 或更早发布记录来描述新行为。架构文档中“演示站社交链接为空”的旧描述也按实际 `src/site.config.ts` 修正为 X/Mastodon/GitHub，未反向修改配置。

未修改 AGENTS/CLAUDE/Cursor、元数据规范、发布/分支/包装政策、主题目录提交文案及历史版本：工作流、命令、包导出、schema、路由、i18n/SEO 和交付证据没有对应变化。源码文件已在包分发目录中，未新增 starter 消费文件，无需扩展 manifest。九语 README 属于后续 starter 同步范围；这不等同于已经同步或交付。

沿用本功能轮次已经完成的证据：121 项单元测试、lint、完整 `npm run check`、199 页构建、九个 About 运行配置检查；音乐 Chromium 夹具通过初始无脚本小尺寸、显式大小优先级、对立历史记录、窗口变化/BFCache、播放与进度交互；首页两项 Chromium 测试通过独立悬停/选中、全选、无关选区、布局与底距、手机选区及 reduced motion，并人工查看了左右独立显现截图。本轮仅同步文档，重新运行文档元数据、本地链接/锚点、格式及差异检查，不重复宣称重新执行功能验收。原生手机长按手柄、Safari/Firefox、独立安装、注册表审计、npm/starter 发布和线上部署均未在本轮验证；后续安全发布仍需按发布工作流执行。

## 2026-10-18 0.18.0 分发门禁与交付核对

完整发布门禁额外发现 workspace 路径掩盖的 terminal-document 包导出和 Decoder 脚本声明缺失，已在 npm 发布前修正并通过干净独立安装的 14 组构建。播放器夹具补传场景参数，手机冒烟测试按实际保留 Decryptor 入口更新；没有为迎合过期断言修改运行时。

npm 原始源码为 `272a3b5`，下载哈希与打包相同；starter 为 `40d7c1b`。公开模板确认安装 0.18.0，14 个用户命令、dev/preview 及新增 Decoder 三类工作流均通过。同步期间的失败夹具隔离、换行索引刷新和无主空索引锁恢复均为本地发布状态处理，不是消费者运行代码变更。验收脚本强化与说明属于发布后 maintainer/docs closeout，不需要另发 npm。详见 [0.18.0 交付记录](releases/0.18.0.md)。初始演示站构建失败和 Cloudflare 未登录限制单独保留，未把包验收冒充线上部署验收。

## 2026-10-18 代码优先复核：纠正文档残留偏移

在同一 `6364a23` 基线和当前未提交工作区上重新运行 `suggest:docs`，本轮重新检查配置/defaults/schema/adapter → About 与 Decoder 路由 → 组件/控制器/样式 → 测试链路，而不是以此前文档核对完成的声明代替源码验证。候选完整工作区路径保存在 `acceptance-results/doc-code-first-review.log`。直接候选包括架构、视觉参考、九语 README、包 README、升级/验收、核对记录、项目参考、打包边界及政策/历史发布文件；没有额外 propagated 项。项目参考补充 Decoder 入口，打包参考补充未发布新路由/依赖归属；其余政策规则和历史事实未改变，跳过更新。

此次确认并修正前一轮仍遗漏的描述：

- ARCHITECTURE 仍有两处 About 借用背景时钟，改为两个 host 各自创建独立 `createDecoderClock`，与 terminal 解耦。
- 旧的 1–3 秒、viewport-sized、结束时一次性显现改为当前 1.5–3 秒总时长、结果框可见区域预算和包含其中的 1.2 秒交叠淡化。
- “无新 starter 文件”在 Decoder 段落中不再成立；补明 manifest 已包含独立 Decoder 和 terminal document 路由。共享包模块仍由 package exports 提供。
- Hacker 播放器旧绿色交互描述改为 About 当前琥珀配色；九语/包 README 的 Matrix 结果配色描述同步为按 host 配色的数字动画。
- VISUAL_SYSTEMS 补明 Output 是静态可配置标签、0.3em 字距；DL Data 是装饰进度条、AI 是配置文本、Help 是键盘交互。AI 导航站只是提议，没有实现。

本轮只修改文档。新运行的证据为文档建议、元数据验证、所改文档格式和本地链接检查；运行时证据复用上一节 2026-10-18 的 `decoder-final-*` 结果（121 单测、40 preview 浏览器案例、18 dev 案例和构建），不声称本轮重新运行了构建或这些运行时测试。没有依据旧文档修改正常运行代码，也没有提交、发布或创建 AI 导航页。

## 2026-10-18 Decoder Lab 与共享数字动画文档核对

本轮以 `main` 的 `6364a23` 为已提交基线，审查当前未提交 Decoder 路由、配置/schema/适配器、共享组件、脚本、样式、消息、starter manifest 和对应测试。输入来自 `npm run suggest:docs` 的完整工作区变更；原始候选保存在 `acceptance-results/decoder-final-doc-suggestions.log`。本轮覆盖 Decoder 与数字动画，不把同一工作区其他未发布功能视为已交付。

直接命中文档包括九语 README、包 README、UPGRADING、ARCHITECTURE、VISUAL_SYSTEMS、TEMPLATE_ACCEPTANCE 及本核对记录。建议器没有额外 propagated 项；其直接候选已包含这些依赖/同步目标。政策、代理入口、元数据规范、打包/发布流程、主题提交材料和历史 releases 亦被宽泛域命中，但本轮没有改变其规则或发布状态，因此跳过改写。README 仅修正独立页的 Decoder Lab 名称，详细内部参数留在技术参考。

| 源码链路                                                               | 核对与处置                                                                                                                                                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| site config/schema → adapter → locale route → shared footer            | 页面默认启用，独立于 About；关闭时移除路由与入口，无短路径 alias。确认 route 在 starter manifest 中，共享实现由包提供。                                                                                |
| DecoderWorkbench → decoder/controller → codecs/crypto/pipeline/actions | 弹窗与独立页共用逻辑；本地文本解码、精确 ABI/地址检查、显式链路和按需 crypto 加载，未加入 RPC/API。                                                                                                    |
| numeric-reveal-timing → numeric-reveal → host CSS                      | 总时长 1.5–3 秒包含最后 1.2 秒淡化；短、中、长输入使用子区间。参数化颜色、透明度、残影和固定时长覆盖；Lab 读取结果 currentColor、无明暗闪动/残影，About 保留琥珀色磷光。移除文档旧绿色和分散追加段落。 |
| static route → ThemeFrame/BaseHead → built HTML                        | 功能标题、描述、canonical/hreflang、sitemap、WebApplication、静态说明与常驻本地化链接；未承诺搜索排名或伪造评分。                                                                                      |
| decoder-page player CSS → shared MusicDeck                             | 仅 Lab 背景 alpha 35%、无 blur，保持固定左下角与默认折叠；其他页面播放器不改。                                                                                                                         |

本轮检查证据归入 `acceptance-results/decoder-final-*`；最终结果同步 TEMPLATE_ACCEPTANCE。实际运行时间与动画总时长分开：输入先解码，再启动装饰动画；本机毫秒级基准是局部观察，不是所有浏览器的硬实时保证。未提交、推送、发布 npm 或同步 starter 分发分支。

## 2026-10-16 首页终端、共享走廊与 Oracle 文档工作流

本轮以 main `d2d3cbd`（0.16.0 交付说明）为工作区基线，检查最近五次提交及全部未提交修改和新增测试。既有 0.16.0 标题配置已经有对应记录；本轮没有把已发布版本改写成包含新终端或探索功能。`npm run suggest:docs` 的原始候选保存在 `acceptance-results/doc-sync-suggestions.log`，输入覆盖 HomePage/MatrixShell、首页和 About 生命周期、全部变更的 `matrix-passage` 模块、样式、消息与适配器模板及单元/浏览器测试。最终文档仍描述尚未交付的当前源码，不表示 npm、starter 或 demo 已发布。

| 核对链路                                                                              | 观察结果与文档处置                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/site.config.schema.ts` / runtime → 消息适配器模板及生成目标 → HomePage           | 终端文字支持任意已配置语言，当前语言显式配置 → 英文显式配置 → 单一 `Knock, knock.` 默认值；空字符串保留，其他 UI 翻译合并顺序不变。九语 README、包 README、架构、视觉参考和升级说明补齐配置入口及匹配 starter 适配器要求。测试用的 100 词覆盖已移除。                         |
| HomePage → MatrixShell 命名插槽 → `home-effects.js` / `home-page.css`                 | 宽屏终端在正文外，文字可复制和滚动；钥匙孔绝对定位在独立底部区域（预留 38px），不与短句同行。点击才触发 600ms CSS 解锁，之后展开 1000ms，展开 800ms 后启动共享渲染，成功首帧后淡入 1000ms；退出取消/暂停，15 秒有界缓存与超时释放。修正旧 hover 启动、时间范围和内边距说明。  |
| About wrapper / background → shared player → scene/materials/renderer/timeline/camera | 首页小画布与 About 使用一套实现；小画布先建走廊，开门追加后方缓冲区，返回关门后停止这些组的颜色/辉光绘制并保留资源。原时间线可逆；拖动只改朝向，右键任意方向倒退，左键/Enter 需要命中走廊；About Escape/× 关闭。修正 README、包 README 和架构里的再次点击关闭及静态门框说法。 |
| corridor / door builders → renderer → 相关测试                                        | 后方四对门和右转短廊、门框/内侧墙流动、静态金属把手、按画布预算生成纹理与几何、30fps 与隐藏暂停。架构增加源码/检查映射；视觉参考保留详细参数，验收指南区分持久测试和局部探索证据。                                                                                            |
| package exports / starter manifest → adapter generation                               | 本轮没有新增 starter 消费的运行文件；现有 manifest 已覆盖消息模板、生成目标和九语 README。升级文档说明更新 npm 不会覆盖项目适配器，本地 sync 不下载新模板；没有在本轮执行版本号、发布或分支同步。                                                                             |

候选与传播处置：直接命中范围包括九语 README、包 README、ARCHITECTURE、VISUAL_SYSTEMS、中文项目地图、升级/验收、工作流/工具入口和部分历史版本；依赖图继续传播到发布/分支及其他历史版本。更新其中有事实变化的九语 README、包 README、ARCHITECTURE、VISUAL_SYSTEMS、UPGRADING、TEMPLATE_ACCEPTANCE、anglefeint.md 和本记录。AGENTS/CLAUDE/Cursor、贡献指南、AI/文档/元数据工作流、打包/发布/分支政策、目录提交介绍和截图清单均无对应规则、命令、默认开关或分发文件集合变化，复核后不改。CHANGELOG 与历史 releases 保留既有交付事实，待用户执行发布工作流再记录新版本。内容文章按工作流的数据排除规则处理，没有将历史教程泛化为当前全部特效清单。

验证按本轮文档任务区分：新执行的文档元数据检查通过（73 份 Markdown、无元数据错误），16 份变更文档的本地链接检查通过；Prettier、diff 空白、适配器契约/同步检查通过，终端回退和共享时间线的 6 项单元测试全部通过。此前功能轮次已经完成完整主检查、190 页构建、9 个 About 运行检查和终端/Oracle 浏览器测试，本轮不把它们写成新执行的发布验收。没有新增运行代码去迎合文档，没有 npm 发布、starter 推送、公开模板或线上验证。当前未验证每种硬件的帧率和全部内存泄漏情形；性能说明仅描述有界资源策略，不承诺跨设备表现。

## 2026-10-11 Matrix、Oracle 与播放器场景文档同步

以 main `6bacf43` 为已复核基线，读取该提交后的全部工作区变更（含新增文件），将路径交给 `suggest:docs`；报告保存在 `acceptance-results/release-0140-doc-suggestions.log`。直接候选包含九语 README、包 README、架构/视觉参考、升级、验收、发布、工作流和历史版本；无额外传播项，因为关系目标已在直接候选中。

沿 schema/defaults/site config → theme adapter → HomePage/MatrixShell、About route → 独立脚本/样式核对：首页穿越默认关闭且固定绿色；Oracle 独立可用，在点击时选配色并避免连续重复，点击/Escape 关闭；时长与键盘/减少动态效果边界以 player/timeline 和调用者为准。沿 ThemeFrame → music-scenes → MusicDeck → effects host 核对播放器场景仅影响视觉，不改变播放配置。新增包文件由既有包分发范围覆盖；修改的 starter 配置、About 路由和类型模板已由 manifest 管理；仅开发预览路由不进入 starter，生产静态路径为空。

更新九语 README 和包 README 的可用能力/默认值，UPGRADING 的 0.14.0 手工迁移边界，ARCHITECTURE/VISUAL_SYSTEMS 的模块和生命周期对应关系，TEMPLATE_ACCEPTANCE 的新回归覆盖，以及 CHANGELOG/新版本账本。README 关系传播到全部翻译均已核对。写作指南无需增加穷举特效说明；AGENTS/工具入口、文档元数据、发布/分支政策、主题目录介绍及历史版本无相应契约变化，保留。没有为满足旧描述而修改运行行为。文档元数据、链接和格式检查通过；本轮运行了完整主检查、90 项单元测试、67 项 Chromium 回归、独立安装的 14 场景构建矩阵、安全审计和公开模板验收。交付结果、注册表等待恢复、Windows 文件锁恢复及未验证的 Cloudflare 账户设置见 [0.14.0](releases/0.14.0.md)，区分本轮执行和已有特效验收。

## 2026-10-10 全量文档候选复核与近期行为沉淀

起点为干净的 main `cf52432d7d419d7648ad53772952cc8de5c00b23`。检查提交历史，并将 `adc39c0..cf52432` 的实际变更路径显式交给 `suggest:docs`，覆盖依赖升级、数学支持和发布收尾；另核对近期讨论涉及的统计、静态部署和主题介绍。候选报告保存于本地 `acceptance-results/docs-1010-suggestions.log`。本次按实现修正文档，没有修改运行代码来满足旧说明。

| 事实来源                                                                                      | 核对结果与处置                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/utils/metrics.ts` → 文章路由 → `BlogPost.astro`                                          | 九语 README、包 README、ARCHITECTURE 和中文总览补上字词/token 估算、独立 frontmatter 覆盖和 `k` 显示规则。并非随机数、实际 AI 使用量或精确分词；公式/MDX 源码会影响结果。当前 UI 未标注 token 为估算，作为现状记录，不在文档任务中改 UI。 |
| `astro.config.mjs` → 静态路由/构建集成                                                        | 补充 `dist/` 内容部署、目录 index 支持、构建前设置域名、无需 Cloudflare/线上 Node.js，以及可选外部服务边界。                                                                                                                              |
| `packages/theme/src/markdown.mjs`、配置 schema/defaults/adapter、公式 CSS、RSS 路由和既有测试 | 现有九语公式说明、九语功能指南、UPGRADING 和视觉参考与实现一致；PACKAGING_WORKFLOW 补足包/starter 归属。数学只处理正文，RSS 使用 frontmatter 摘要，标题/描述需由作者保持纯文本；不是自动清洗公式源码。                                    |
| `CommonHeader.astro`、locale registry、CLI、社交/页脚/About 组件                              | 更新主题目录中英介绍和中文总览，补齐九语言与现有能力；明确无任意导航数组、About 仍为纯文本、分享图为构建期输出。目录命令保留纯文本形式，避免富文本粘贴的代码背景问题；未更新外部主题站点。                                                |
| 根/包 manifest、锁文件、已发布 GitHub Release                                                 | 中文总览去掉过时依赖快照；0.13.0 仓库记录补齐已完成的标签、Release、部署及线上核验事实，保留原验证时间和限制，不将历史证据冒充本轮执行。                                                                                                  |

候选处置：直接命中文档覆盖九语 README、包 README、架构/视觉、升级/打包、工作流、验收、提交介绍和历史发布文档；本次输入范围已直接包含翻译文档，首轮报告没有额外传播项。工作流/元数据规则、AGENTS/CLAUDE/Cursor 入口、贡献和分支规则没有行为变更，保留；现有测试/验收参考、指南和升级步骤没有发现需要改写的相关契约，保留。旧发布版本继续描述当时事实；仅补齐 0.13.0 已完成的收尾。工具候选不是要求全库重写，也不能证明语义正确。

本轮验证执行文档元数据检查、变更文档本地链接检查、Prettier 和 diff 空白检查，并运行两条 CLI 的 `--help` 核对命令入口。没有重新执行构建、浏览器、公开模板或安全审计；其既有结果见 [0.13.0](releases/0.13.0.md)。仅 Markdown 改动，无功能发布需求。九语 README 属于 starter 受管文件，后续交付应同步 starter；包 README 随下次正常 npm 版本分发即可，不为本轮说明修正单独发布 npm。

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

## 2026-10-06 GA4 发布后文档工作流复核

核对已提交范围 `1f4a9e0..e84c764`，包含 GA4 功能、维护文档解析依赖替换和 0.10.0 发布收尾。工作区开始时干净；将该范围的真实变更路径显式传给 `suggest:docs`，并检查提交历史，未把空工作区当作无需同步的证据。

| 核对链路                                                                                                                                       | 对应文档与处置                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/site.config.ts`、schema/defaults、starter 配置模板 → theme adapter → `GoogleAnalytics.astro`、`google-analytics.js`、`utils/analytics.ts` | 九语 README 和包 README 已准确说明顶层 ID、默认关闭、语言共用、开发/本地预览排除、远程预览及同意管理边界，保留原文；UPGRADING 的四个配置辅助文件说明与实现一致，修正无关但仍残留的 0.9.0“待发布”标题。          |
| `tests/analytics.unit.test.mjs`、`scripts/check-installed-starter.mjs`、现有 E2E/public-template 检查                                          | ARCHITECTURE 收窄验收描述；TEMPLATE_ACCEPTANCE 补上 GA4 覆盖和限制。GA 开关与首页前缀在 fixture 中配对，About 只在开启组验收，不宣称独立开关全组合覆盖。临时浏览器 fixture 是已有发布证据，不冒充仓库常设测试。 |
| `scripts/parse-frontmatter.mjs` → 两个文档工具和 `tests/frontmatter.unit.test.mjs` → root/starter 依赖生成                                     | DOC_METADATA_SPEC 区分维护者专用解析器和 Astro 自己的传递依赖，避免误读为用户安装树里完全没有 `js-yaml`。实际使用 YAML parser，不调整内容构建逻辑。                                                             |
| npm 源码标签、starter 提交、发布日志和 `0100-*-closeout.json`                                                                                  | 0.10.0 发布记录补齐已完成的最终文档提交构建与线上核对，替换待办措辞；未重新发布 npm，也未把历史验收算作本轮重跑。                                                                                               |

直接候选覆盖 README、架构、配置、验收、升级、维护和发布文档；本次 helper 没有额外传播候选（相关关系目标已在直接候选中）。沿 README 的 `sync_targets` 核对全部九种语言，沿架构/维护文档关系核对关联指南。AGENTS/工具适配入口、AI_WORKFLOW、DOC_SYNC_WORKFLOW、维护/打包/发布流程、VISUAL_SYSTEMS、主题展示材料和文章指南无需改写：这轮没有改变命令、分支/发布政策、视觉、SEO/语言路由或写作行为。历史版本说明保留当时事实。

本轮仅修改仓库 Markdown 文档，执行文档元数据、相对文档链接及 diff 空白检查；运行时测试、构建、审计、浏览器和云端验收引用 [0.10.0 发布证据](releases/0.10.0.md)，不声称重新执行。没有改代码、配置或现有命令。这些文档不在 npm 包文件范围或 starter 受管清单中，不需要 npm 新版本或重新生成 starter。

## 2026-10-04 缓存依赖与审计例外收尾

在 `fc61f23` 基线上，将 main 锁文件中的 `http-cache-semantics` 从 4.2.0 更新为 4.3.0，Astro 保持 7.3.5。原始 npm audit 和维护者审计门禁均报告零漏洞，撤销旧静态缓存例外，新增验证旧 advisory、其他漏洞和不完整响应均被阻断的测试。当前 PACKAGE_RELEASE、AI_WORKFLOW、MAINTAINER_WORKFLOW、TEMPLATE_ACCEPTANCE 同步为无例外审计；历史 0.9.0/0.9.1 发布结果保留。

上游对原报告提出异议，4.3.0 的明确修复提交对应另一项 Vary 漏洞，因此不把审计归零描述成原 advisory 已获官方修复确认。源码和讨论链接见 PACKAGE_RELEASE。修改不涉及 npm 包内容或 starter 模板；已交付 starter 锁定 4.3.0，无需发布 0.9.2 或重新同步 starter。

## 2026-10-04 最近改动与播放器配色复核

核对已提交范围 `ccbcc51..66d6c36`（九语言和 0.9.0 依赖/审计发布），以及随后本地 music-deck.css、check-music-browser.mjs 和视觉文档改动。显式提交路径和工作区分别交给 suggest:docs；以实际 locale registry、scaffold、组件样式、installed/template 检查代码为准。

- 九语言配置、README、包说明和 0.9.0 发布事实已有记录；历史验收证据保留，不改写为本轮结果。
- VISUAL_SYSTEMS 补全四种 shell 配色继承与 About 中性边框、等宽字体和圆角；ARCHITECTURE 补上 body token 来源及浏览器验证入口。
- TEMPLATE_ACCEPTANCE 补上播放器配色回归，修正遗漏的 34 项浏览器测试、九语 README、六种默认语言构建矩阵和已存在的审计例外规则。
- 直接候选中的入口/工作流/元数据/贡献/打包文档无需修改：命令、配置 API、路由和同步规则未改变。传播候选 README 和现有升级指南的使用方式仍成立；不向九语用户指南加入维护者 CSS 细节。历史发布记录保持原样。CHANGELOG 和发布索引新增 0.9.1，交付结果统一记录在对应版本说明。

本次为包内视觉修改，0.9.0 用户更新包即可获得，不需要 starter 迁移。发布时仍同步 starter 的依赖范围和锁文件。验证结果与已知平台局限见 [0.9.1](releases/0.9.1.md)。

## 2026-10-01 文档工作流与当前实现复核

核对基线为 main `d594fd3`，另含本地两个文档工具新增的 `acceptance-results/` 排除规则。按代码 → 文档方向检查配置默认、首页路由、文章功能、音乐播放、检查命令和发布脚本；没有按旧描述修改运行逻辑。

- 将 `.cursor/skills/document-project-readme/SKILL.md` 收敛为主文档工作流入口，移除旧路径、旧特效示例和向 README 填入内部实现细节的固定模板。README 保持面向用户，内部结构与视觉细节仍由架构和视觉文档负责。
- UPGRADING 补充音乐完整下载、外部音源 CORS 和自定义 CSP 的 0.8.3 升级影响，链接现有发布记录。五语 README、包 README 和发布记录已有这些事实，不重复改写。
- DOC_SYNC_WORKFLOW 记录两个工具明确排除本地验收产物目录，不宣称工具自动遵循全部 `.gitignore` 规则。
- TEMPLATE_ACCEPTANCE 修正开发端口描述：普通 dev 默认 4321，与 E2E 固定端口可能冲突；4323 仅作为显式指定的示例。
- CONTRIBUTING 区分外部 fork/PR 与维护者、仓库代理在 main 上的工作方式，按当前 npm 脚本说明 `check` 已包含构建，去掉重复命令，并引用正式发布流程。
- 后续复核补齐 DOC_METADATA_SPEC 中代码已接受的 `starter` scope 和 `export-change`、`seo-change` triggers；提交检查单说明 `site.url` 与环境变量覆盖的选择，并改为运行已有类型检查；项目全景说明区分文章 frontmatter 与全站音乐开关。

本轮通过显式源码路径运行 `suggest:docs`：41 个直接候选、13 个传播候选、零元数据错误。候选不是强制修改清单；核心配置、路由、架构和视觉说明在本次核对范围内与实现相符，历史发布证据保留。实际测试清单为 30 项 Chromium E2E；列举测试不表示重新执行了浏览器验收。

这次修订补齐文档，并纳入同会话两个扫描工具各一行的排除规则。文档元数据、相关相对链接及 diff 空白检查通过。同会话已对扫描改动完成定向验证、61 项测试、lint、`check:no-build` 和构建；未将这些结果冒充新浏览器或 Linux 验收。全部修改均在 npm 包和 starter 受管同步清单之外，交付目标为提交并推送 main，不发布 npm、不同步 starter、不修改版本。部署状态以推送后的实际检查为准。

## 2026-09-21 音乐会话续播（0.8.1）

对照旧提交 `8dbe3b5` 和当前 music core/controller/storage：采用普通页面跳转后的会话续播，没有引入客户端路由，也没有调整页面特效。新增 `shouldResume`，旧记录默认不续播；页面离开先保存再暂停，缓存恢复重新读取最新记录。浏览器拒绝播放与音源错误分开显示，失败取消自动重试，手动播放仍可恢复进度。

五语言 README 和指南 3、ARCHITECTURE、VISUAL_SYSTEMS、包 README、UPGRADING 同步实际行为。历史 0.7.0 发布说明保持原样。既有配置、适配文件、路由、电影感效果和默认关闭策略未变，因此不改配置指南或架构入口规则。新增隔离音乐浏览器验收脚本及手动触发的 Linux workflow 步骤，验证范围和局限记录在 TEMPLATE_ACCEPTANCE。发布结果见 0.8.1 版本记录，不把本地通过当成已发布。

## 2026-09-19 升级路径与验证命令复核

基准 main `c5baedd`、starter `818d80f`。对照 starter 的 `package.json`、`scripts/doctor.mjs`、`scripts/sync-adapters.mjs` 及 0.8.0 包的 Astro peer 要求，修正此前遗漏的升级说明：旧脚手架不能无条件安装 `@latest`，当前 starter 成功执行 `doctor` 已包含 `check` 和构建。

更新 UPGRADING、五语言 README 和五语言 `how-upgrade-works` 文章：先确认兼容性，区分包内更新与新模板迁移；说明 `npm update` 的版本范围和明确目标版本；仅在本地模板与生成适配文件不同步时运行 `sync-adapters` 后重跑 `doctor`，并明确不下载上游模板。旧工程须检查自己的脚本。验证成功后用 preview 人工检查，不重复构建。维护文档中的用户命令示例同步收敛，防止后续重新引入旧建议。

通过 `suggest:docs` 追踪升级、命令及配置相关文档。未改运行时代码、依赖、日常开发命令、历史发布记录或视觉规范；无需新 npm 版本。文档检查及提交/推送钩子按正常流程运行，starter 通过维护脚本同步并核对实际文档与命令。此项不代表对任意旧用户工程进行了真实跨版本迁移测试。

## 2026-09-19 自用前文档收尾核对

检查开始时 main `662ae07` 工作区干净。对已提交范围 `09f5540..662ae07` 的变更路径运行 `suggest:docs`，避免将干净工作区误认为无需核对。候选覆盖配置、架构、用户说明和维护/发布文档；对照实际 defaults/schema、site/theme/social adapters、CommonFooter、SocialMenu、内容 schema、Astro 集成和 starter source mapping，重点复核本轮发布及随后恢复社交占位图标的影响。

- 五语言指南 1、3 开头仍写 0.7.0，但指南 3 已包含 0.8.0 页脚配置：统一改为配套 0.8.0 starter。历史升级文章中的版本范围示例仍正确，不替换。
- 五语言指南 1 原本只写清空 `social.links`，没有说明空状态：补充顶部/页脚仍显示 Mastodon、Twitter、GitHub 三个不可点击占位图标，非空时只显示配置条目。架构参考同步记录；About 联系入口和页脚技术署名与此列表独立。未修改组件行为。
- 五语言 README 的 0.5.1 Linux 验收陈述属于真实历史证据，但未反映当前版本：更新为已完成的 0.8.0 验收，并直接链接其发布记录。保留 README 结构和命令。
- 页脚开关默认值、旧 tagline 去重、demo/starter 配置隔离、空邮箱处理与现有架构/视觉/升级说明一致，不再改写。指南 2 的内容字段、搜索/分享图构建入口和功能配置说明未发现本次变更引起的偏移。既有发布流程、元数据规则、代理入口和历史发布记录保持不变。

本轮仅更新说明文字；未修改运行时代码、配置、依赖或版本。运行文档元数据检查和 diff 空白检查；不重复功能构建或冒称重跑 Linux/浏览器验收，0.8.0 的测试证据见 [发布记录](releases/0.8.0.md)。默认 `suggest:docs` 在沙箱中读取 Git 子进程失败，正常权限下重试成功；未将此环境问题改写为产品缺陷。文档交付需要提交 main，并按维护流程同步包含 README/指南的 starter；无需发布 npm。本节记录的是本地修订，不表示已推送或部署。

## 2026-09-19 页脚与演示配置核对（0.8.0）

按配置 schema/defaults → 生成 adapter → CommonFooter → 构建 HTML/浏览器逐项核对：`theme.footer.showCredits` 默认 true；false 移除两条技术署名链接，保留年份、站名及自定义 tagline。旧默认 `Built with Astro.` 归入内置署名防止重复。没有加入 All rights reserved，没有修改雨滴、光柱、代码雨或其他视觉特效。

main 的五语言首页/About 现在是 demo 专用内容；starter 的 `src/site.config.ts` 经 manifest 的 `starterSourcePath()` 从通用模板生成。同步、偏移检查和独立安装使用同一映射；用户配置入口不变。About 空邮箱不再输出无效 mailto，demo 使用项目 GitHub 联系入口。

五语言第三篇指南补充同一开关、tagline 边界、构建年份和升级限制。更新架构、视觉、维护流程、升级说明、包 README、验收说明及版本记录；根 README 现有配置入口及指南链接仍成立，无需重写。代理入口、元数据算法和历史发布记录不变。

本地 56 项单元测试、Astro 检查、lint 与文档元数据检查通过；完整 Chromium 回归 30 项通过，包括五语言页脚、390px/1440px 布局和空邮箱。首轮旧 smoke 测试固定寻找邮件链接，在 demo 改用 GitHub 后失败，已改为验证实际可用的联系链接。独立安装/审计及 en/zh × always/never 构建矩阵通过，新增署名开关与自定义 tagline 输出断言，验证通用配置未带入 demo 域名。发布和远端模板验收结果见 [0.8.0](releases/0.8.0.md)，不将准备阶段视为发布完成。

## 2026-09-19 GitHub Linux 模板验收完成

测试设施提交 `fa1764946730ede902be9c59a6f072b47db56d45` 已推送 main。[Template acceptance 运行 35421636489](https://github.com/anglefeint/astro-theme-anglefeint/actions/runs/35421636489) 在 GitHub 托管 Ubuntu runner 上手动启动，两组任务最终均为 success：Node 22.23.2 / npm 10.9.8，以及 Node 24.20.0 / pnpm 10.34.5。

- 两组分别从公开 `#starter` 创建工程，实际安装主题 0.7.0；各执行全部 14 个消费者脚本入口，各产生 46 条报告记录。安全审计、命令与参数边界、兼容范围内更新、适配器检测与修复、dev/preview 路由检查均通过；`check:workspace-link` 在消费者环境仍明确记为不适用。
- 两组的默认及修改配置浏览器验收均通过，覆盖语言、首页数量、分页、功能开关、域名，以及音乐按需加载/播放和移动端展开。Node 22 任务另外执行主工程完整 Chromium 回归：28 项通过；Node 24 任务按工作流设计跳过这套重复回归，但执行自己的模板浏览器验收。
- GitHub 保存命令日志、报告和截图，artifact 保留 14 天；两组 artifact 已下载至本地忽略目录 `acceptance-results/linux-35421636489/` 核对。此为新执行结果，不复用 0.5.1 旧测试；未修改主题运行时或发布 npm，未同步 starter。
- main 推送后复查线上演示站，五语言各 14 篇文章、各两页列表、共 70 篇文章的响应与标题匹配 main。没有读取 Cloudflare 后台活动版本 ID，故仅证明实际访问的文章库正常，不据此声称后台部署设置或活动提交已核实。

下方本地验收段落中的“Linux 尚未运行 / 未提交”描述是当时状态，由本节记录后续交付结果。平台范围仍限于实际运行的 Windows、Linux 和 Chromium，不扩大为全部浏览器或第三方服务保证。

## 2026-09-19 公开模板命令与配置全链路验收

基准为 main `6c2eab3e39c3434fea0e42422b5ccc1d28058152`、公开 starter `2ede26646f9675c5c10358c5412c579b233ed73f`、npm 主题 0.7.0。本轮在 Windows / Node 24.14.1 本地执行；新增 Linux 手动工作流尚未推送或运行，不以本地结果代替 Linux 验收。

- `npm run check` 通过：56 项单元测试、165 个 Astro 文件零错误/警告、106 页构建及文档、字体、适配器、CLI、scaffold 等检查。`check:installed -- --build --audit` 通过独立安装、CLI/适配器、en/zh × 首页前缀矩阵及功能开关构建；审计零已知漏洞。
- Chromium 完整回归最终 28 项通过，包含桌面与窄屏、搜索、目录、复制、图片预览、标签、About 和 reduced-motion。初次运行的四个失败来自两类测试问题：不存在结果的测试词包含真实可匹配的 `no`，以及动画时钟暂停时间可能早于安装时间；只修正测试，不修改搜索或动效实现。E2E 预期配置生成器同步使用实际域名解析器，修改后另跑四项 smoke 测试通过。
- 新增 `check:template` 从公开 GitHub starter 创建临时工程，验证 npm 注册表安装，执行全部 14 个消费者脚本入口。覆盖文章语言参数及优先级、五类页面和嵌套路由、重复/非法输入保护、适配器偏移检测与修复、兼容范围内更新、dev/preview HTTP 与浏览器交互。消费者 `check:workspace-link` 按设计跳过，明确标注不适用。
- 最终 npm 11.11.0 与 pnpm 10.34.5 两轮均通过，各有 46 条报告记录（不是 46 个独立测试用例）、14 个脚本入口、零已知漏洞；报告分别保存于本地忽略目录 `acceptance-results/template-npm-1789791917758/` 和 `acceptance-results/template-pnpm-1789791972522/`。两轮成功工程及开发测试期间保留的三个失败工程均已清理。最终 lint 与 50 份文档元数据检查通过。
- 修改临时工程配置后验证启用语言及显示名、首页介绍和文章数量、分页、关闭 About/搜索/标签/目录、`.env` 域名在页面/RSS/sitemap 生效，以及音乐不预加载、点击播放和移动端展开。音乐使用临时生成的静音 WAV，不加入主题示例资源。未测试真实 Giscus 提交、所有音频格式、Firefox/Safari 或托管平台部署。
- 新增维护者验收指南与仅手动触发的 GitHub Linux 矩阵，保存命令日志、报告、截图及失败 trace；成功后自动删除临时工程。验收脚本开发期间修正了日志目录与 Playwright 清理冲突、选择器和状态断言错误；失败报告保留，不将其记为产品缺陷或通过结果。

文档按实现沉淀：五语 README 仅补充 Bash/POSIX 环境变量语法边界与同名页面示例五选一；维护流程链接 [模板验收指南](TEMPLATE_ACCEPTANCE.md)。架构、视觉、发布算法、历史版本记录和教程功能说明无需随测试设施重写。本轮没有修改包内运行时、依赖版本或真实站点配置，无需发布 npm；当前测试设施与文档改动尚未提交推送。

## 2026-09-19 文章与域名修复交付验收

- 修复提交 `b5634d6d8b3106d8c6b8d19a31b0d47783c0f376` 已推送 main；生成的 starter `2ede26646f9675c5c10358c5412c579b233ed73f` 已推送并读回远程确认。`maintainer:sync-starter:check` 同步后无偏移。本次没有 npm 包代码改动，未发布 npm、未新建版本标签或 GitHub Release；注册表仍为 0.7.0。
- 文档工作流重新检查当前修改，责任文档保持代码到配置、路由和文章的对应关系。主分支推送钩子的完整 `check` 通过。`check:installed -- --build --audit` 通过独立安装、CLI/迁移/适配器、en/zh × always/never 构建矩阵，以及搜索/标签关闭和音乐开启场景。main、隔离安装、同步后的 starter 和公开模板安装均审计零已知漏洞。
- 使用公开 `npm create astro@latest -- --template anglefeint/astro-theme-anglefeint#starter` 新建临时工程，确认全部 15 篇教程、Astro 配置及域名解析脚本与 main 一致。通过新建文章、重复创建保护、新建 AI 页面、doctor（包含 check/build）、dev 与 preview HTTP 验收。五语教程、系列链接、RSS、搜索产物和 1200×630 分享图检查通过。
- 公开模板构建设置 `PUBLIC_SITE_URL=https://remote-accept.example` 后，五语言首页 canonical、RSS 及 sitemap 均使用测试域名。测试服务器已停止，临时工程已清理；原本的本地 4323 开发服务已恢复。
- Cloudflare 对 main `b5634d6` 的 Workers Builds 检查成功；starter `2ede266` 当时没有 GitHub check run。用户此前已确认修改分支部署设置，本轮未直接读取 Cloudflare 后台设置或生产活动版本 ID，不以 check run 代替这些证据。starter 推送后实测生产站：五语言各 14 篇、各 2 页列表，70 篇旧/新文章均 HTTP 200、标题与 main 一致；新版域名教程内容已经上线。后续仅推送本验收记录和升级说明，不改变运行时或文章库存。

## 2026-09-19 多语言文章逐项核对与站点域名修复（审阅时本地未发布）

基准：main `8578ad61a2c03b33bab1ee952c655998563dadcb`，五种语言各 14 篇，共 70 篇。重点检查 15 篇使用指南的命令、配置片段、默认值、关闭状态、路由和升级边界；同时复核旧文章的视觉及架构描述。旧叙事文章篇幅不完全相同，不把设计理念视为功能保证。本轮不删除文章，不改变 slug 和 `pubDate`，25 篇修订文章的 `updatedDate` 更新为 2026-09-19。

| 文章 / 事项                                                | 对照的实际实现                                                                                                                                                       | 处理                                                                                                    |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 三篇使用指南的安装、配置、语言和创建命令                   | `package.json`、`scripts/starter-package.mjs`、`src/site.config.schema.ts`、defaults/runtime、`packages/theme/src/cli-new-post.mjs`、`cli-new-page.mjs`、`scaffold/` | 45 个 TS 示例通过真实类型及默认值/归一化逻辑验证；保留现有命令与翻译结构                                |
| `how-upgrade-works` 五语                                   | npm 版本范围及 starter 文件所有权、`UPGRADING.md`                                                                                                                    | 命令改为可复制代码块，补充 `npm update` 不跨声明范围；保留 starter 文件不随包更新的边界                 |
| `route-visual-system-design` 五语                          | `src/pages/index.astro`、`src/pages/[lang]/index.astro`、`src/i18n/config.ts`、`CyberAtmosphere.astro`                                                               | 修正默认首页地址，说明 `i18n.routing.defaultLocalePrefix` 只影响默认语言首页，以及 About 和标签页面条件 |
| 使用指南 2 五语                                            | `src/utils/metrics.ts`、`src/pages/[lang]/blog/[...slug].astro`                                                                                                      | 说明指标是估算或 frontmatter 覆盖值，不是 AI 服务实测数据                                               |
| 使用指南 3 五语                                            | 音乐 core/controller/storage、`MusicDeck.astro`                                                                                                                      | 区分打开页面不自动播放与曲目结束后自动切歌、循环回第一首；保留跨页暂停与同标签页恢复说明                |
| 搜索、目录、标签、图片预览、代码复制、分享图、评论和 About | 包内 search/social-image 集成、BlogPost、相关组件/脚本/工具，starter 路由和配置适配器                                                                                | 默认值、单篇覆盖、构建时生成、浏览器交互及手动图片优先级等说明与代码相符，未因此修改功能                |
| 使用指南 1 五语的环境变量说明                              | `astro.config.mjs` → `src/config/site.ts` → `BaseHead.astro` / RSS / sitemap / robots                                                                                | 发现实际代码缺陷，先报告并取得用户允许，再修复；补充五语操作与 starter 升级边界                         |

缺陷证据：修复前以进程环境变量 `PUBLIC_SITE_URL=https://audit-public-site.example` 进行真实隔离构建，首页 canonical 和 sitemap 仍指向 `https://example.com`。配置求值阶段没有正常取得 `import.meta.env`，而页面优先使用已确定的 `Astro.site`。修复在 starter 的 `astro.config.mjs` 调用 `scripts/resolve-site-url.mjs`，使用 Vite 的 `loadEnv`，支持项目 dotenv、CLI mode 和进程变量优先级；新增脚本已加入 starter manifest，Vite 声明为直接构建依赖，锁文件未升级其他依赖。包内运行时没有改动。

本轮新跑的验证：

- `npm run check` 通过：文档、workspace 链接、字体、适配器、打包 CLI、56 项单元测试、scaffold、164 个 Astro 文件检查（零错误/警告）及完整构建、五语言 About 配置验证。
- `npm run lint` 通过；45 个教程 TS 配置示例、YAML、封面路径、45 个系列链接及五语章节/示例顺序验证通过。15 个构建后教程的 HTML、目录锚点、分享图与五语言搜索索引检查通过。
- 分别用进程环境变量和临时 `.env.<mode>` 文件做真实隔离构建；每次遍历 106 个 HTML 页面的 canonical 和存在的 `og:image`，并检查五语 RSS、两个 sitemap 文件和 robots sitemap 地址，全部使用各自的测试域名。测试文件及隔离构建产物已清理。
- 依赖锁文件更新审计：零已知漏洞。本轮没有重新执行所有用户 CLI 的云端验收或播放器浏览器交互测试，不以历史结果冒充新测试。

文档流程：`suggest:docs` 产生广泛的架构、SEO、工作流候选；实际更新文章、ARCHITECTURE、UPGRADING 和本记录。README 的环境变量说明由代码修复实现，无需重写；视觉规范、发布算法、代理入口和历史发布记录无需改动。当前修复仅在本地，未 commit/push、未同步公开 starter；主题包仍为 0.7.0，无需为本次 starter/文章修复发布 npm。后续交付须按既有流程提交 main，再生成并验证 starter。

## 2026-09-19 教程交付与演示站部署复核

核对 main `774921e` 与其前序 `c32416e`、starter `d9ee86b` 与其前序 `6d83be7`：main 的 70 篇文章（每语言 14 篇）未删除，本次仅重写五语言的三篇教程。starter 在更新前后都只有 20 篇（每语言四篇），对应 [starter 内容清单](../scripts/starter-manifest.mjs) 中的欢迎文章及三篇指南。该清单不代表演示站完整文章库。

此前教程交付验证通过：45 段 TypeScript 示例按实际配置类型、默认合并及归一化函数检查；15 篇构建页面及系列链接验证；main 推送检查、隔离 starter 构建/审计、公开模板安装和 CLI/doctor/dev/preview 验收通过，审计为 0 个已知漏洞。这些是前一轮交付证据，不算本轮重新执行，也不能证明生产演示站内容完整。

随后复查线上 `/en/blog/` 仅列四篇，`/en/blog/2/`、`/en/blog/hello-world/` 和 `/en/blog/neon-archive-blog-list/` 返回 404。GitHub 上 Cloudflare 检查显示 main `774921e` 于 2026-09-18 15:32:30 UTC 构建成功，starter `d9ee86b` 于 16:26:29 UTC 构建成功。线上内容与 starter 一致，且后者构建更晚，指向演示站被 starter 内容替换；仅凭检查记录不能确定后台具体部署命令或活动版本。最初把“教程可访问”当成整体上线成功，遗漏了最后一次推送后的完整文章库复查。

用户于 2026-09-19 告知已在 Cloudflare 修改设置；此处记录为用户报告，不声称代理已读取并确认后台设置。本轮补充 [维护者部署规则](MAINTAINER_WORKFLOW.md#production-demo-deployment)，并在 AI 工作流、分支政策和包发布流程中接入：生产站只部署 main，starter 分发与演示站验收分开，最后一次推送后必须复查旧文章、各语言与分页。修复部署来源不需要恢复未删除的文件或发布 npm。

文档工作流以发布/AI 工作流路径为输入，直接候选包含维护流程、分支政策、审计记录和代理入口，传播候选包含 README/升级说明及历史发布记录。本轮只修改五份负责维护流程的文档；README 和五语教程的用户功能说明、运行时架构/视觉说明、元数据与文档同步算法无需改变，历史版本记录保持历史事实。代理入口已指向 AI 工作流，无需重复整套部署规则。这五份文档不在 starter 分发清单内，因此本轮只提交 main，不需要同步 starter 或创建 npm/GitHub 新版本。

本记录写于恢复部署之前，不预先声称线上已恢复。文档提交推送 main 后，需按完整文章库进行线上验收并报告实际结果。

## 2026-09-18 Optional music release review

Reviewed the music feature changes against `1119b63`, following config/schema/defaults → adapter/normalizer → conditional mount → controller/core/storage → CSS and installed output. The site now inherits `music.enabled: false` and an empty playlist; the local demonstration MP3 has been removed. Five-language README examples describe the actual public-path/HTTPS inputs, lazy audio loading and navigation/resume limitation. Architecture records source/test links; Visual Systems records lower-left placement, desktop session preference, mobile compact entry and return-to-top avoidance. UPGRADING and the package README explicitly require the matching starter configuration files.

`suggest:docs` returned broad direct candidates and no propagated-only candidates. Updated responsible configuration, architecture, visual, upgrade and release documents. Agent entrypoints, metadata/doc-sync/release algorithms, existing CLI commands, routing/SEO and theme-listing claims need no change for this optional feature; historical release evidence remains historical. Added an explicit `utils/music` package export and installed-starter enabled/disabled checks to cover the npm resolution boundary. Validation and delivery results are recorded in [0.7.0](releases/0.7.0.md), without treating earlier runs as new release evidence.

## 2026-09-16 Current package and command acceptance

本轮基准为 main `64abb51c562bad55c983d82cced3e60c9af0a974`，主题包为 0.5.1。以当前实现为准审阅，不按历史文档修改运行时。

- 已运行 `suggest:docs`，显式输入 defaults、包 i18n、两个 CLI、搜索及分享图集成路径。直接候选包括五语 README、包 README、UPGRADING、ARCHITECTURE；传播候选包括工作流、发布记录和元数据说明。候选仅用于定位责任文档。
- 核对 defaults → theme adapter → `astro.config.mjs` → `BlogPost.astro`、TOC/tag utilities、图片预览脚本与 `CyberAtmosphere.astro`。搜索、目录、标签、分享图的默认开关，图片预览源，标签特效以及语言名称说明与当前实现一致；保留架构和视觉说明。
- 五语 README 的包管理器验收说明停留在 0.3.0；更新为本轮 0.5.1 Linux 验证范围。包 README 的裸 CLI 示例改用 `npx`，避免让用户误以为本地安装会自动加入普通终端 PATH。
- 五语 `how-upgrade-works.md` 示例遗漏 starter 文件不会随 npm 更新的边界；补充与 CLI/包发布边界一致的迁移说明。UPGRADING 已正确说明该边界，保留。
- 修正 0.5.1 发布记录中被写成代码块标签语句的配置片段，给出有效的 `defineThemeConfig({...})` 对象示例。原发布时仅 npm、无浏览器目视验收的历史记录保留，并链接后续证据。
- AGENTS、AI_WORKFLOW、DOC_SYNC_WORKFLOW 和元数据规则无需因验收新增而改变；其他历史版本不改写为当前状态。独立云端脚本尚未合入 main，不能把它描述为 main 的自动发布门禁。

### 后续验收证据（复用已完成运行，本轮未重跑）

- [文档命令验收](https://github.com/anglefeint/astro-theme-anglefeint/actions/runs/35074441939)：Linux npm + Node 22.23.2、pnpm 10.34.5 + Node 24.20.0 均成功，主题解析为 0.5.1，依赖审计零已知漏洞。
- [固定版本的脚本](https://github.com/anglefeint/astro-theme-anglefeint/blob/826a6a4a62571a42c63ad5127b181943b47ef410/tools/documented-commands.mjs) 覆盖 starter 14 个脚本入口；文章默认语言、显式参数、环境变量和优先级；五种页面模板与五语路由；帮助、npx/本地 bin；重复创建保护和非法输入；adapter 偏移检测及修复；开发和预览的 HTTP 检查。
- `check:workspace-link` 在消费者工程中按设计跳过；不计为 workspace 链接验证。pnpm 跳过 esbuild 安装脚本的提示未阻断本轮 Linux 检查和构建。
- 包更新仅验证当前 starter 结构下 0.5.0 → 0.5.1、配置与文章保持不变，不证明任意历史 starter 可原地升级。创建模板使用非交互参数，未测试交互式安装向导。裸 bin 通过本地可执行路径测试，不代表全局 PATH 可直接调用。
- [Chromium 回归](https://github.com/anglefeint/astro-theme-anglefeint/actions/runs/35074441897) 在 Node 22/24 均通过：语言切换、目录链接数、复制与剪贴板、图片打开/Escape、分享图、preview 搜索和标签。390px 仅为首页语言选择器窄屏检查，不是真机手机测试；未覆盖 Firefox/Safari。
- 没有修改主题运行时，也没有重新发布 npm。本文记录源码审阅与验收证据，不宣称所有参数组合、设备和历史升级路径已覆盖。

## 2026-09-16 分享图与语言选择器核对

输入为 `ad02a06c6d60bcb37dd69525fcd1e9a201ec1cff` 之后的工作区变更：分享图生成器、字体资产、构建集成、文章 schema、head 传递链、配置与 adapter、相关测试，以及上一轮语言选择器单层边框调整。文档工具的嵌套 node_modules 排除也在核对范围。

按 `suggest:docs` 的候选核对实际源码。已更新五种语言 README、包 README、UPGRADING、CHANGELOG、项目地图、ARCHITECTURE、VISUAL_SYSTEMS、PACKAGING_WORKFLOW、THEME_SUBMISSION_CHECKLIST 和 DOC_SYNC_WORKFLOW。架构的分享图章节记录代码到测试的对应关系。明确使用完整本地 Noto 字体（约 16.4 MB）、无需构建联网取字体、手动图优先、关闭回退、长标题限制和 package/starter 共同迁移要求。

AGENTS、工具入口、通用发布/元数据规则没有因本功能改变，保留；历史 release 文件保持历史事实；ASTRO_THEME_LISTING 暂不增加尚未发布的功能卖点。README 的 Astro 6.1.3 徽章与当前 Astro 7.3.2 依赖不一致，一并修正。

复用本次开发中已完成的验证：50 项测试、24 项浏览器测试、154 个 Astro 文件检查、主工程构建、独立已安装主题的五组构建配置与审计通过；之后专项测试再次通过，打包预览确认包含字体与许可证，主工程审计为零已知漏洞。本轮另执行文档校验和推送 hook 要求的完整工程检查，实际结果以命令输出为准。

本次用户要求文档同步并推送源码，因此仅交付 main，按维护流程允许的已记录原因暂缓完整发布：CHANGELOG 标为 Unreleased，版本仍为 0.4.0，不执行 npm 发布、starter 同步、tag 或 GitHub Release。正式分发仍须版本升级及完整安全发布流程；不能将本次源码推送称为发布完成。

这是一次审阅快照，不是持续自动运行的审计结果。当前功能入口由 [架构对应表](ARCHITECTURE.md#code-to-documentation-map) 维护，中文总览见 [项目地图](../anglefeint.md)。后续代码变化不能据此直接声称文档仍然一致。

## 输入与方法

- 审阅开始时源码为 `3ece7ed202191a01d6488295f71cd5dcf0fc00eb`，main 工作区干净。
- 回顾范围为 `f8dbdea..3ece7ed`，覆盖目录、Pagefind、标签、复制、图片预览、阅读状态布局和 0.3.0 发布；同时核对变更涉及的既有配置、路由、SEO、CLI 与 starter 边界。
- 通过 `git diff --name-only f8dbdea..HEAD` 获得路径，显式传给 `scripts/suggest-doc-updates.mjs --json`。也读取了 `git log`：临时图片文章先添加后删除，在最终净差异中可能不可见。
- helper 直接命中原有 43 份维护文档，传播命中 0，元数据读取错误 0。广泛命中只是审阅候选，不代表 43 份都需要改写。
- 对照代码中的配置默认值、collection schema、adapter、页面路由、构建集成、组件 DOM、客户端脚本、CSS 和测试断言。没有为了符合旧文档而修改运行时。

## 发现与修正

| 文档偏移或遗漏 | 代码/证据 | 本次处理 |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --- | --------------------------------------------------------------- |
| 项目地图仍称版本为 0.2.11，并把 TOC、copy 当作未来建议 | [包版本与导出](../packages/theme/package.json)、[文章初始化](../packages/theme/src/scripts/blogpost-effects.js)、[0.3.0 交付记录](releases/0.3.0.md) | 重写当前功能地图，用链接承载发布快照，不把历史建议写成当前状态 |
| 文档 helper 被容易误解为内容同步或正确性验证 | [建议脚本](../scripts/suggest-doc-updates.mjs)、[元数据校验器](../scripts/validate-doc-metadata.mjs) | 明确仅推荐候选/校验元数据，增加已提交代码的显式输入与人工语义核对步骤 |
| 搜索只写成文章页说明，复制/图片说明混在标签末尾 | [共享 Header](../packages/theme/src/components/shared/CommonHeader.astro)、[BlogPost](../packages/theme/src/layouts/BlogPost.astro) | 按全站搜索、文章目录、标签、复制、图片、阅读反馈整理章节 |
| 配置/路由/包边界缺乏可追踪入口 | [默认值](../src/site.config.defaults.ts)、[adapter 模板](../scripts/adapter-templates/src/config/theme.ts)、[manifest](../scripts/starter-manifest.mjs) | 新增代码→文档→既有测试表；说明 npm 更新不会创建 starter 路由和搜索注册 |
| 标签目录访问、排序/编码、空状态和语言切换边界不完整 | [标签工具](../packages/theme/src/utils/tags.ts)、[目录](../packages/theme/src/routes/[lang]/tags/index.astro)、[分页路由](../packages/theme/src/routes/[lang]/tags/[tag]/[...page].astro) | 记录直接访问 URL、大小写、编码、排序、空语言、禁用路由及跳转第一页规则 |
| 总览把所有页面的语言导航与 hreflang 视为相同 | 标签路由传递 `includeAlternateLinks=false`；[BaseHead](../packages/theme/src/components/BaseHead.astro) | 明确标签页保留 canonical/语言导航但不输出 hreflang |
| “点击放大”可能被理解为自动获取高清原图或完整图库 | [图片预览脚本](../packages/theme/src/scripts/blogpost/image-preview.js) | 记录 `currentSrc` 或 `src`、排除 hero/链接/按钮图片、初始化范围、无图库/手势/独立开关 |
| 滚动提示容易被当作内容加载状态 | [阅读进度脚本](../packages/theme/src/scripts/blogpost/read-progress.js)、[样式](../packages/theme/src/styles/blog-post.css) | 说明依据文档滚动距离和阶段阈值计算，与加载无关；位置不依赖 TOC 开关 |
| README 暗示本次 pnpm 验收已执行 | [0.3.0 验证记录](releases/0.3.0.md#known-limitations) | 五种语言一致注明本次仅验收 npm，未复验 pnpm/yarn/bun |
| 升级说明中的“正常 starter 发布流程”可能误导用户运行维护工具 | [同步工具](../tools/maintainer/sync-starter.mjs)操作上游 main/starter 分支 | 用户迁移与维护者分发流程明确分开 |

## 文档处置

更新原有 18 份文档，并新增本记录：

- `AGENTS.md`、`docs/AI_WORKFLOW.md`、`docs/DOC_SYNC_WORKFLOW.md`、`docs/DOC_METADATA_SPEC.md`：代码优先、工具边界、已提交变化的核对流程。
- `anglefeint.md`、`docs/ARCHITECTURE.md`、`docs/VISUAL_SYSTEMS.md`：当前工程地图、实现边界、源码与测试对应点。
- 五种语言的 `README*.md`、`packages/theme/README.md`：功能入口、复制/图片独立章节、使用边界与验证范围。
- `UPGRADING.md`、`docs/PACKAGING_WORKFLOW.md`：package/starter 分工与迁移边界。
- `ASTRO_THEME_LISTING.md`、`docs/THEME_SUBMISSION_CHECKLIST.md`：已实现功能摘要及相应人工验收点。
- `CONTRIBUTING.md`：贡献步骤接入现有文档工作流。

第一轮以下 25 份候选保留原文；第二轮又修正了其中的 MAINTAINER_WORKFLOW 和 PACKAGE_RELEASE，见后面的复核记录：

- `CLAUDE.md`、`.cursor/rules/00-repo.mdc`：已指向中立入口与规范，不复制新的独立规则。
- `docs/BRANCH_POLICY.md`、`docs/MAINTAINER_WORKFLOW.md`、`docs/PACKAGE_RELEASE.md`：本轮没有修改分支同步或发布脚本；当前运行顺序与刚完成的发布证据一致。
- `CHANGELOG.md`：已有本轮用户功能，不把纯文档整理包装成新功能或新版本。
- `docs/releases/` 的 19 份记录（含索引）：保留历史发布事实。0.3.0 的 npm/starter 源码、远程验收、测试修正与依赖告警已经记录；本轮没有新增发布证据。

sidecar 元数据继续复用，职责和关联路径没有变化。普通博客内容不属于维护文档元数据检查范围；本轮仅核对其 tags 和测试关键词等输入，没有重写教程或重新引入已删除的图片文章。

## 验证与交付边界

本轮验证仅针对文档：`npm run check:docs` 扫描 44 份维护文档通过；19 份本轮修改/新增文档的 142 个本地链接及对应章节锚点已验证存在。Prettier 对本轮全部文档的检查和 `git diff --check` 均通过。最终 helper 复查直接命中 44 份、传播命中 0、元数据错误 0。运行时代码和配置未变化，因此不重复执行构建和浏览器验收。

上一轮的 46 项单元/集成测试、24 项浏览器测试和远程模板验收是 [0.3.0 的历史证据](releases/0.3.0.md)，不算本轮重新执行。依赖安全告警仍未修复，也没有因文档更新而变成通过。

上述文档审计阶段只更新 main 工作区中的文档，不修改功能代码、包版本或已发布标签。README 属于 starter 管理文件，包 README 也已存在于已发布 tarball 中：本地修正文档不会自动更新远程 starter 或 npm 页面。分发变更按已有维护流程另行交付，本记录不声称已同步远端。

## 第二轮细查

再次核对上一轮新增文字以及既有运行时、维护文档，补充修正：

| 偏移                                                                                   | 实现依据                                                                      | 修正                                                                                          |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| CSS 被描述为 CSS Modules，以及不存在的 `base/layout/components/states/responsive` 分层 | `packages/theme/src/styles/theme-ai.css`、`about-page.css` 只有普通 `@import` | 列出两个入口各自真实导入顺序，明确无 `@layer` 和 `.module.css` 隔离                           |
| 标签归档被概括为拥有博客全部特效                                                       | CyberShell 没有雨滴/尘埃节点；只有博客列表路由引用 `cyber-rain-dust.js`       | 区分共享 CSS 氛围和页面专属脚本                                                               |
| Red Queen 保证每段动画完整播放一遍；延迟被说成从 load 后开始                           | `red-queen-tv.js` 的 decoder/fallback 两条路径和 `queueAutoPlay()`            | fallback 按 hold 时间展示；delay/load/idle 是独立门槛                                         |
| 首页重定向没有说明静态实现                                                             | 两个首页路由输出 meta refresh                                                 | 明确不是主题服务端 301/302                                                                    |
| 新语言 CLI 参数易被理解为同时开通路由                                                  | `resolveLocales()` 与 `ENABLED_LOCALES` 路由生成分别处理                      | 五语 README、包说明和总览补充“只生成文件，配置另行启用”                                       |
| README 把 `.env` 当作必须步骤                                                          | site adapter 优先环境变量，然后回退 `THEME_CONFIG.site`                       | 五语改为可选覆盖方式                                                                          |
| fallback 配置被误解为无需 alias 的自动降级                                             | 包组件仍导入 `@anglefeint/site-config/*` 等别名                               | 明确手工集成必须设置别名                                                                      |
| Class B 流程遗漏提交；任意 package 目录变化被视为必须发布                              | sync 读取 Git main、检查干净工作区；npm 脚本不分类变更                        | 补齐提交步骤，文档更新和运行时变更区别处理                                                    |
| npm 脚本保障范围描述不足                                                               | `release-npm.mjs`、`verify-published-package.mjs`                             | 明确不检查 Git 分支/干净状态/推送/CI；说明 skip 参数、发布来源及下载验证不比对源码 SHA 的边界 |

累计修改原有 20 份文档，新增本记录；保留 23 份历史或无需改变的候选。此次仍未改动运行时代码和发布脚本，发布事实记录保持原样。上一节的 142 个链接是第一轮检查结果，不代表第二轮自动复用为新的检查结果。

第二轮重新检查结果：`check:docs` 扫描 44 份维护文档通过；累计 21 份修改/新增文档的 142 个本地文件链接及章节锚点重新验证通过；Prettier 和 `git diff --check` 通过。这里的“通过”限于这些检查和上表所列语义核对，不保证未覆盖的所有行为都已验证，也不改变尚未提交、推送和分发的状态。

## 审计后的标签视觉调整

用户随后授权保留光柱、雨滴和闪烁并调整标签背景。当前工作区新增 [CyberAtmosphere](../packages/theme/src/components/CyberAtmosphere.astro)，让博客列表与两个标签路由共用雨滴/尘埃初始化，标签使用冰蓝/淡紫配色和较慢扫光，并遵循减少动态效果设置。上表“只有博客列表挂载雨滴”的结论属于 `3ece7ed` 审计基线，已被这次代码调整替代；当前行为已同步到视觉系统、架构和工程总览。组件加入 starter 清单，尚未提交或分发。

## 2026-09-14 本地依赖安全升级

针对 [Astro AVIF 公告](https://github.com/withastro/astro/security/advisories/GHSA-26w7-cxv4-gfx2)，用户授权升级依赖。工作区使用 Astro 7.3.2、Sharp 0.35.4、MDX 8.0.1、RSS 4.0.19、sitemap 3.7.4，更新检查工具、Wrangler 和锁文件中的相关间接依赖。主题 peer 改为 `^7.3.2`；Astro 配置显式保留 `compressHTML: true`。Playwright 为其预览子进程设置 `ASTRO_PREVIEW_BACKGROUND=1`，避免 Astro 在代理环境下自动分离进程，保证测试工具能够管理服务器生命周期。

独立 `npm audit --json` 确认主工作区为 0 个已知漏洞；`check:installed -- --audit` 确认按新依赖生成的独立 starter 为 0 个已知漏洞。完整工程检查、46 项单元/集成测试、lint、24 项浏览器测试和独立 starter 的五组构建配置通过。另用程序生成的正常 AVIF 在 Sharp 0.35.4/libheif 1.23.2 下完成解码、缩放和 PNG 输出检查。这是版本和正常功能验证，不是恶意样本利用复现，也不是绝对安全保证。

上述检查完成时本地修复尚未提交、推送或发布。其后用户授权完整发布，实际分发和远程验收记录见 [0.4.0](releases/0.4.0.md)。0.3.0 的历史发布记录保持原样；旧用户工程仍需主动迁移，不能将新 starter 的审计结果套用到旧安装。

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
