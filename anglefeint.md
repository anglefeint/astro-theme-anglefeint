---
doc_id: anglefeint_project_summary
doc_role: reference
doc_purpose: Current Chinese project map for the Anglefeint Astro theme repository.
doc_scope:
  - architecture
  - visual-system
  - feature-summary
  - config
  - routing
  - seo
  - commands
  - package
  - validation
update_triggers:
  - architecture-change
  - visual-change
  - config-change
  - routing-change
  - seo-change
  - command-change
  - package-change
  - validation-change
audience:
  - agent
  - maintainer
depends_on:
  - AGENTS.md
  - README.md
  - docs/AI_WORKFLOW.md
  - docs/ARCHITECTURE.md
  - docs/VISUAL_SYSTEMS.md
  - docs/DOC_METADATA_SPEC.md
  - docs/PACKAGING_WORKFLOW.md
  - docs/PACKAGE_RELEASE.md
machine_summary: Current Chinese overview of the Anglefeint Astro theme repository, including architecture, feature inventory, route styles, config contracts, SEO, package status, release workflow, and validation commands.
---

# Anglefeint 项目全景说明

> Commit references in this record follow the cleaned Git history. Published npm metadata retains original commit IDs; historical text normalization may differ from archived npm tarballs.

这份中文项目地图解释当前工程的功能和代码入口，面向维护者和 coding agent。**代码定义已实现行为，文档负责记录它。** 遇到差异先读实现、配置、调用方和测试，再修正文档；不为了让旧文档成立而修改代码。

此前全量核对基线为 `cf52432`，覆盖依赖升级、数学公式和当时的发布收尾；2026-10-16 的增量核对以 `d2d3cbd` 及其工作区变更为准，补充首页终端与共享 Oracle，见 [文档审查记录](docs/CODE_DOC_AUDIT.md)。具体交付与验收见 [0.13.0 发布记录](docs/releases/0.13.0.md)；当前源码版本读取 [package.json](packages/theme/package.json)，不要把这里的快照当作实时 npm 状态。

## 1. 工程边界

- `main` 保存主题实现、站点骨架、维护工具和文档。
- `packages/theme/src/` 是 npm 主题包：组件、布局、样式、脚本、内容 schema、工具函数和 CLI。
- 根目录 `src/` 保存 demo 的站点配置、内容、用户资源和开发预览。新的 starter 只保留薄接入、用户配置／内容／资源和自建页面；标准路由由包内集成注册。
- `starter` 是由 [starter manifest](scripts/starter-manifest.mjs) 和 [同步工具](tools/maintainer/sync-starter.mjs) 生成的分发分支；不是独立手改的实现源。
- 用户修改 `src/site.config.ts`，通过 `@anglefeint/astro-theme/config` 使用包内 schema/defaults/runtime。配置／i18n 派生实现属于包内 project 模块；旧根目录适配器仅用于维护诊断夹具，不分发给新用户。TypeScript 配置也扩展包提供的公共 tsconfig。
- 当前使用 Astro 7；根 `package.json`、主题 `package.json` 和各分支锁文件分别定义依赖范围、peer 兼容范围与安装版本。更新主题包不保证同步升级用户项目的 Astro/MDX；操作步骤见 [升级指南](UPGRADING.md)。

## 2. 页面与静态生成

### 0.24.0 归档视图与首页反馈

首页保持 Matrix 代码雨强度，补充鼠标局部唤醒、裂纹信号与镜面内字符联动、右下角门入口的靠近提示，以及文章行的一次性分隔线信号。LATEST 显示真实的展示数／总数；ALL 的兔子、提示符、文字和箭头纳入同一圆角渐隐底光与点击区域。原有共享帧循环、裂纹修复和隐藏页面／减少动态效果生命周期保持；细节见 [视觉参考](docs/VISUAL_SYSTEMS.md#1-home-bodypage-home)。

博客与标签文章页共用 Cards/List：卡片首篇整行、下方宽屏三列；List 是无图档案面板，显示跨页编号、当前范围／总数、最多两个可点击真实标签与数字日期。浏览器只保存视图选择，分页由构建生成，0.24.1 起默认每页十篇（首篇加下方三行三列，最后不足一页时按实际数量）。分页、卡片、About 目录与 Decoder 阅读卡片使用各自配色的斜切边框；About 光点转三秒停三秒，Decoder 边角错峰脉冲，减少动态效果保留静态呈现。

新增 AI 阅读与 Decoder Lab 动机文章各九语，日期为 2026-11-04；后者先致敬密码朋克，再说明本地小工具与底部资源链接自定义。新增文章仅在 Demo 内容库，starter 白名单不变。交付状态见 [0.24.0 发布记录](docs/releases/0.24.0.md)；源码责任映射见 [审查记录](docs/CODE_DOC_AUDIT.md#2026-11-04-home-and-archive-documentation-sync)。

### 首页底部隐藏状态（0.18.1）

启用 theme.home.showTrace 时，PIRATE SIGNAL 和 TRACE PROGRAM 两项保留在 HTML 中但分别隐藏；各自悬停或选中文字时显现，全选显现两项，方块光标只跟随右侧追踪。底部内边距为桌面 0.8rem、手机 0.75rem；显现不改变布局。该状态行不是右下角的钥匙孔终端，两者交互独立。CSS 管理悬停，home-effects.js 使用既有生命周期监听选区；没有新增计时器或动画循环。对应回归为 tests/e2e/home-status.spec.mjs。

### 首页终端与 Oracle 共享场景（当前源码）

1440px 及以上的首页右下角显示终端，文字可复制、换行和滚动；钥匙孔独立固定在下方右侧。悬停只显示钥匙，点击才运行 600ms 插入解锁，接着展开窗口并淡入走廊。文字配置为 `i18n.locales.<code>.messages.home.transmission`，严格按当前语言配置 → 英文配置 → `Knock, knock.` 读取；只配英文即可覆盖未单独配置的语言。它不是普通界面翻译的回退规则；解析逻辑属于包内 project/i18n/messages，配置变更后重新构建。

首页和 About Oracle 共用 `matrix-passage/player.js`、`matrix-corridor.js` 与场景/材质/渲染器/时间线。小窗口先建走廊，点门后补充广场、Oracle、乌鸦；返回关门后保留资源但跳过这些组的绘制，再开门不重复分配。后方门廊只有四对门，尽头右转，位置观察和倒退均不增加另一套动画。到达广场后拖动环顾，右键直接退回；对准走廊可左键返回。About 用 Escape 或 × 关闭。

小画布按尺寸选择 256px 纹理和简化几何；绘制上限 30fps，隐藏页面暂停。首页移开鼠标暂停，15 秒内再次激活复用，超时/窗口尺寸变化/pagehide 释放；About 关闭后释放。具体路径、检查与限制见 [架构](docs/ARCHITECTURE.md#shared-terminal-and-oracle-passage)、[视觉参考](docs/VISUAL_SYSTEMS.md#1-home-bodypage-home) 和 [本轮审查记录](docs/CODE_DOC_AUDIT.md)。该增量已随 0.17.0 交付；源码、starter、注册表和线上验证见 [发布记录](docs/releases/0.17.0.md)。

| 页面         | 路由与代码入口                                                                                                                | 当前行为                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 首页         | [首页路由](packages/theme/src/routes/[lang]/index.astro)、[HomePage](packages/theme/src/layouts/HomePage.astro)               | Matrix 终端视觉，展示最新文章                                                             |
| 博客列表     | [列表路由](packages/theme/src/routes/[lang]/blog/[...page].astro)、[BlogCards](packages/theme/src/components/BlogCards.astro) | Cyber Cards/List 切换、静态分页及可选跳页；博客首页显示 Tags 快捷入口，标签文章页保留导航 |
| 文章详情     | [文章路由](packages/theme/src/routes/[lang]/blog/[...slug].astro)、[BlogPost](packages/theme/src/layouts/BlogPost.astro)      | AI 阅读布局，目录、标签、代码复制、正文图片预览、阅读状态、相关文章和可选评论/侧屏        |
| 标签目录     | [目录路由](packages/theme/src/routes/[lang]/tags/index.astro)                                                                 | 每个启用语言的 `/:lang/tags/`，标签文章数量，680px 紧凑内容列                             |
| 标签文章列表 | [标签分页路由](packages/theme/src/routes/[lang]/tags/[tag]/[...page].astro)                                                   | `/:lang/tags/<slug>/` 及后续页，复用博客卡片和分页                                        |
| 关于         | [About 路由](packages/theme/src/routes/[lang]/about.astro)                                                                    | Hacker 风格；外层窗口支持关闭／最小化／大框全屏与终端命令，目录及侧栏入口按语言读取       |
| 解码实验室   | [Decoder 路由](packages/theme/src/routes/[lang]/decoder.astro)                                                                | 独立多语言静态工具页，与 About 弹窗共用解码与数字动画；配置独立控制启用，不请求链上数据   |

构建采用 Astro 默认静态输出，内容来自 Markdown/MDX collections。不需要全文搜索后端或 SSR 服务。搜索、目录、标签都使用已有文章内容生成；不是手工给示例文章单独搭建的页面功能。

默认语言首页由 `i18n.routing.defaultLocalePrefix` 控制：`always` 时 `/` 重定向到 `/<default-locale>/`；`never` 时反向。这个设置不移除博客、标签等路由的语言前缀。

这里的首页跳转是静态 HTML meta refresh，并带 canonical 和 noindex，不是主题实现的服务端 301/302。博客列表与两个标签路由通过 [CyberAtmosphere](packages/theme/src/components/CyberAtmosphere.astro) 挂载雨滴，当前不挂载尘埃；通用雨／尘埃适配器仍支持独立使用。Blog 与标签页均不挂载双光柱；独立光柱由 About 右侧 Searchlights／探照灯入口按需创建，默认关闭，关闭取消动画、移除节点与开启期监听。探照灯在背景终端之上、正文和侧栏之下，开启仅文字／图标变黄。全屏故障闪光、淡薄雾及闪动光晕已删除，主要雾光静态并入底色；环境只有底色和暗角两层。卡片选中时稳定发光，Tags 入口位于共享导航的下拉菜单／移动菜单，封面仍保留一次扫线和悬停变色。系统减少动态效果时隐藏雨，About 开启光柱时保留静态方向，保留静态背景和反馈。实现边界见 [视觉参考](docs/VISUAL_SYSTEMS.md#2-blog-list-bodycyber-page) 与 [复用效果](docs/REUSABLE_EFFECTS.md#cyber-environment)。

## 3. 阅读与内容发现

### 全文搜索

[Astro 配置](astro.config.mjs) 注册包导出的 [Pagefind 集成](packages/theme/src/search.mjs)。`npm run build` 自动写出 `dist/pagefind/`，包含索引和语言 manifest，随静态网站部署。包持有 Pagefind 依赖；用户不需要另外执行索引命令。

[BlogPost](packages/theme/src/layouts/BlogPost.astro) 使用 `data-anglefeint-search` 标记可索引文章，`data-pagefind-body` 限定标题、副标题和正文。目录、标签导航、相关文章、评论和装饰状态不进入正文索引。`theme.search.enabled` 默认开启；`search: false` 排除一篇文章，不能通过 `search: true` 绕过全站关闭。

[Search 组件](packages/theme/src/components/Search.astro) 提供右上角图标和原生 dialog；[客户端脚本](packages/theme/src/scripts/search.js) 在打开时懒加载搜索资源，根据页面语言搜索，每批显示 8 条。支持输入法组合输入、200ms 防抖、失败重试、旧查询结果抑制及同源结果链接。点击蒙版、关闭按钮或 Escape 收起；从弹窗内部拖到蒙版不误关闭。

`npm run dev` 显示开发提示，不提供实时全文搜索。验证搜索要 build 后 preview；编辑文章后重建索引。空语言索引返回空结果，不回退搜索其他语言。

### 文章目录

文章路由把 Astro `render(post)` 返回的 `headings` 传给 [ArticleToc](packages/theme/src/components/ArticleToc.astro)。[目录工具](packages/theme/src/utils/article-toc.ts) 只收集 h2/h3，保留编译器文本和 slug；没有上级 h2 的 h3 显示在根层级。

目录只在文章详情中生效，不产生独立页面。1360px 及以上位于正文右侧边框外，sticky 并受文章高度限制；小屏位于正文之前。原生 details 默认展开，可键盘折叠；不自动编号，也没有随滚动高亮当前标题的逻辑。没有 headings 就不渲染；MDX 组件内部或原始 HTML 标题不会自动进入 Astro Markdown headings。

`theme.toc.enabled` 默认开启，文章 `toc: true/false` 覆盖全站默认。自定义文章路由必须传递 headings。

### 标签

[标签工具](packages/theme/src/utils/tags.ts) 去除首尾空格、空标签和同一文章的重复标签，保留大小写差异；每种标签按文章数降序排列，同数量按标签文本比较。标签文章顺序和页大小复用现有博客逻辑。

小写安全标签保留可读 URL；其他标签编码为稳定路径，Windows 保留名称和超长标签也有处理。重命名会换 URL，没有自动重定向或多语言标签翻译系统。

`theme.tags.enabled` 默认开启，关闭后不生成标签路由和导航。没有标签的语言仍有空目录，但博客不显示标签入口。没有标签的文章正常阅读。用户可以从博客标签导航、正文标签或直接 URL 访问，并不要求必须先点击某篇文章的标签。

### 代码块复制

[复制脚本](packages/theme/src/scripts/blogpost/code-copy.js) 在正文初始化时处理 `pre > code`，添加右上角按钮和状态提示。按钮在水平滚动容器外，复制的只有 `code.textContent`，保留代码缩进和换行。行内代码不加按钮。

使用浏览器 Clipboard API；HTTPS/localhost 且权限允许时复制成功，失败显示手动复制提示。状态 2 秒后恢复，可重试。不需要额外 Markdown 标记、第三方复制包或配置开关。

### 正文图片预览

[图片脚本](packages/theme/src/scripts/blogpost/image-preview.js) 给初始化时已有的正文图片绑定鼠标与 Enter/空格操作。链接或按钮内部的图片、hero 图片不处理。没有符合条件的图片就不创建弹窗。

预览使用同一张图片的 `currentSrc || src`，不自动找高清原图、不增加图片清晰度，不包含画廊切换或手势缩放。原生 dialog 展示图片和 alt 描述，支持关闭按钮、Escape 和蒙版关闭，恢复页面滚动与图片焦点。无独立开关。

临时 `article-image-preview` 演示文章及三张测试图片已删除。现有 [浏览器测试](tests/e2e/image-preview.spec.mjs) 注入图片 fixture，不依赖对外发布测试文章。

### 文章分享图（0.5.0）

默认在构建时生成 1200×630 PNG；[生成器](packages/theme/src/social/render.mjs) 使用 Satori、Sharp 和内置完整 Noto Sans CJK SC 字体，不联网获取或裁剪字体。约 16.4 MB 的字库只用于生成图片，不作为网页字体分发。超长标题仅在图片中缩略。

文章 `ogImage` 优先于自动图，支持文章相对图片、public 路径及 HTTPS URL；`theme.socialImage.enabled: false` 只关闭自动生成，手动图仍生效，其他文章回退到 hero 或默认图。正文封面独立。[构建集成](packages/theme/src/social-image.mjs) 和 集成会统一接入；旧骨架需进行 0.27 一次性迁移；发布的 0.4.0 尚不包含此功能。配置和测试对应见 [架构说明](docs/ARCHITECTURE.md#article-share-images)。

### 阅读状态和回到顶部

文章字词统计由 [metrics.ts](packages/theme/src/utils/metrics.ts) 从源正文估算：部分 Markdown/代码被移除，中日韩字符逐字计数，其他文本按空白切分。tokens 为 `round(max(words, 1) × 1.3)`，不是模型分词器结果；阅读分钟、AI 延迟和置信度的默认值也来自固定公式，不是随机值或实际 AI 调用。文章 frontmatter 可分别覆盖各字段；只覆盖 `wordCount` 不会重算 token 默认值。公式源码和 MDX 表达式未被专门排除，不能把统计描述为精确结果。具体规则见 [架构说明](docs/ARCHITECTURE.md#article-statistics)。

### 数学公式与静态托管

当前主题集成通过包内 `markdown` 接入 Sätteri 和构建期 KaTeX，Markdown/MDX 正文默认全局开启数学解析；`theme.math.enabled: false` 可关闭，没有单篇开关。输出含 HTML 与 MathML，长独立公式内部滚动，公式子树不进入搜索索引。普通美元有歧义时使用 `\$`；代码保持原样。0.27 以前的旧骨架需完成一次新 starter 迁移；新集成统一管理处理器接入，升级工具不覆盖用户文件。

`npm run build` 输出 `dist/`，将其内容放入支持目录 `index.html` 的静态服务器即可，不依赖 Cloudflare 或线上 Node.js。先设置正式域名及环境变量覆盖，再构建部署。可选评论、GA4 和远程音频仍依赖各自服务。

### 阅读进度反馈

[进度脚本](packages/theme/src/scripts/blogpost/read-progress.js) 根据整个文档可滚动距离计算进度，10%、30%、60%、90% 各显示一次短暂阶段提示。这是阅读装饰反馈，不是文章下载/加载状态。

宽屏阶段提示位于正文右边框外 12px、视口底部上方 1rem；与目录是否开启无关。回到顶部滚动超过 400px 出现；有宽屏目录时向左、向上留出距离。细节和样式入口见 [视觉说明](docs/VISUAL_SYSTEMS.md#reading-feedback)。

## 4. 用户输入和实现对应

| 用户输入                       | 代码处理                                                        | 范围                             |
| ------------------------------ | --------------------------------------------------------------- | -------------------------------- |
| `theme.search.enabled`         | 包内 defaults → 派生配置 → Search 组件与 Astro 集成             | 全站 UI 和构建索引               |
| `search: false`                | collection schema → BlogPost 索引标记                           | 单篇文章                         |
| `theme.toc.enabled` / `toc`    | 包内 defaults/schema → 派生配置 → BlogPost → ArticleToc         | 全站默认 / 单篇覆盖              |
| `theme.tags.enabled` / `tags`  | 包内 defaults/schema → 派生配置 → 标签工具、路由、TagLinks      | 全站路由开关 / 单篇归类          |
| 普通代码块、普通正文图片       | BlogPost prose data 属性 → initBlogpostEffects → 对应初始化脚本 | 正文；无需新开关                 |
| `i18n.locales.<code>.messages` | 合并后的 `getMessages`                                          | 搜索、目录、标签、复制和预览文案 |

[内容 schema](packages/theme/src/content-schema.ts) 必填 `title`、`description`、`pubDate`；`tags`、`toc`、`search` 均可省略。其他可选字段包括 hero、AI 元数据、更新时间、字数、作者和 sourceLinks。文章 frontmatter 没有 `draft`、图片预览开关或单篇播放器开关；全站播放器由 `src/site.config.ts` 中已有的 `theme.music.enabled` 控制，不能混淆两者的配置范围。

完整的“代码 → 文档 → 测试”入口见 [架构对应表](docs/ARCHITECTURE.md#code-to-documentation-map)。

## 5. 多语言与 SEO

- 配置经 `site.config.runtime.ts` 归一化；省略默认语言配置不等于禁用，显式 `meta.enabled: false` 用于禁用非默认语言。
- 九种语言默认启用：`en`、`zh`、`ja`、`ko`、`es`、`pt-br`、`de`、`ru`、`zh-hant`。文章菜单在缺译时可回退列表，但文章 SEO alternate 由真实翻译集合确定，不把列表页作为译文。
- 博客详情与分页的语言切换使用存在性判断，不存在时回到目标语言博客首页。
- 标签语言切换匹配同名标签的第一页，否则进入目标语言标签目录，不保留分页序号。
- [BaseHead](packages/theme/src/components/BaseHead.astro) 负责 canonical、分享元数据、RSS discovery 和结构化数据。
- 普通页面可用 `localeHrefs` 同时提供导航与 hreflang；标签页明确 `includeAlternateLinks=false`，保留 canonical，但不声称标签页面互为翻译。
- RSS 是 `/:lang/rss.xml`；sitemap 由 Astro 集成生成，`robots.txt` 来自站点路由。
- 分享图在构建时生成；没有请求时运行的 OG 图片服务。

## 6. CLI 与分发

`npm run new-post -- slug` 调用 package bin，根据可信 TypeScript 配置的启用语言创建文章；`--locales` 优先于环境变量 `ANGLEFEINT_LOCALES`，两者都优先于配置。显式指定语言会跳过配置加载。重复创建跳过既有文章。

显式语言参数只生成文件，不修改语言配置；例如创建 `fr` 文章后，仍需在站点配置中启用 `fr`，对应路由才会生成。

`npm run new-page -- projects --theme base` 创建本地多语言页面。主题变体包括 base、ai、cyber、hacker、matrix；重复页面报错。CLI 实现和 config loader 位于 `packages/theme/src/cli-*.mjs`、`packages/theme/src/scaffold/`。

0.27.0 将标准路由与搜索／目录／标签／分享图／机器可读输出／sitemap 接入收进主题集成。旧项目先按 [UPGRADING](UPGRADING.md) 迁移到新的薄 starter；之后 npm 项目运行 `npx @anglefeint/astro-theme@latest upgrade`，检查版本／schema／Node／Astro，备份并更新依赖、运行 doctor，失败时尝试恢复依赖。内容、个人配置、音乐图片和自建页不被覆盖。跨 schema 自动迁移与自动部署尚未实现；实际版本交付以版本记录为准。维护者的 starter 同步不是用户升级命令。

发布按改动选择技术检查并准备文档，然后依次处理 main 源码、npm 上传/下载身份核验、starter 自有安装/doctor/审计与推送，最后通过批量收尾工具处理公告和身份读回；标签对应实际 npm 源码。浏览器、远程模板验收及部署检查不默认执行，具体授权与检查选择见[验证政策](docs/VALIDATION_POLICY.md)，逐步命令以[发布 runbook](docs/PACKAGE_RELEASE.md)为准。

## 7. 文档工作流与验证边界

工程已有 [文档同步工作流](docs/DOC_SYNC_WORKFLOW.md)，对应脚本是 [suggest-doc-updates.mjs](scripts/suggest-doc-updates.mjs) 和 [validate-doc-metadata.mjs](scripts/validate-doc-metadata.mjs)。

- `npm run suggest:docs` 按变化路径、metadata scope/trigger 和依赖关系推荐审阅文档，不生成说明。
- 默认只读取工作区变化；代码已提交时要把选定 commit range 的路径显式传入。
- `npm run check:docs` 检查元数据和已编码的仓库规则，不证明说明符合实现。
- 逐项核对配置默认、入口/输出、边界、样式脚本、测试，然后更新相应文档；没有变化的文档注明跳过原因。
- 历史 release notes 保留当时事实，当前参考文档不能把历史计划当作待做功能。

常用验证命令包括 `npm run test`、`npm run lint`、`npm run check`、`npm run e2e` 和 `npm run check:installed -- --build`。测试覆盖入口见架构对应表；发布验收的具体运行环境、数量和未修复事项留在发布记录中。本轮文档审阅不等同于重新发布或重新通过安全审计。

## 8. 已实现与未实现的边界

文章目录、全文搜索、标签浏览、代码块复制、正文图片预览、构建期分享图、全局数学公式、可选 GA4、可配置社交链接 rel、分组页脚和 About 纯文本换行已经实现，不能再列为待开发建议。About 正文仍不是 Markdown。导航由 Home、Blog 和可选 About 组成，可翻译标签，但没有任意链接数组；`new-page` 不会自动加入导航。

当前提供默认关闭的 MusicDeck：在 `src/site.config.ts` 的 `theme.music` 中启用并配置曲目。播放器组件、样式、播放核心和会话存储独立；未启用或空歌单不挂载，首次访问点击播放后才加载音频，不内置歌曲。桌面和手机均位于左下角；当前源码默认从初始 HTML 就收起，显式 initiallyCollapsed=false 可优先请求展开，ThemeFrame 通过 musicInitiallyCollapsed 转发。手动切换、播放与会话恢复独立，展开时避让回到顶部。此初始化调整属于 0.18.1，交付状态见对应发布记录。0.8.1 起，正在播放时切页会尝试从保存位置续播，主动暂停后仍保持暂停；浏览器拦截时提示点击继续，不支持跨页无缝播放。配置与安装边界见 [架构说明](docs/ARCHITECTURE.md#optional-music-player) 和 [升级指南](UPGRADING.md)。

没有新增首次建站引导弹窗、专用引导 CLI、Expressive Code、代码文件名标记、目录 scroll-spy、图片画廊或请求时生成 OG 图片的服务。后续需求应从真实用户需要出发，不能由旧讨论或本文件中的提及自动变成产品承诺。

本轮核对记录见 [代码与文档审阅记录](docs/CODE_DOC_AUDIT.md)。

## Shared component boundaries

Decoder Lab composes `packages/theme/src/components/shared/NetworkBackdrop.astro`, a randomized moving SVG peer network with reduced-motion and visibility lifecycle handling. `WindowShell.astro` owns its structural stylesheet and body/actions slots. Music retains one session and delegates mounting to `scripts/music/deck.js`; Oracle uses the shared matrix-passage engine and About retains its adapter. Page effect scopes isolate optional initialization and release owned resources; Home signal-preview interaction and About title reveal are separate modules. See [Architecture](docs/ARCHITECTURE.md) and [Visual Systems](docs/VISUAL_SYSTEMS.md) for implementation contracts.

0.20.0 新增独立 Frontier 导航箭头与 `components/decoder/DecoderReadings.astro`。About 保持直接链接；当前 Frontier 中的 Contact 与 Decoder 分别跟随各自开关，两者都关闭时才隐藏箭头。阅读区默认包含原文与资料／项目官网，使用本地配图，不转载正文。`i18n.locales.<code>.messages.decoderPage.readings` 接受 `tribute` 与完整替换的 `links` 列表，1 项、30 项都完整渲染；宽屏每行最多八张。路由负责传入已解析消息，配置类型沿用 `DeepPartial<Messages>`，不新增适配器或功能开关。具体字段、空值行为与图片别名见[包配置说明](packages/theme/README.md#decoder-reading-configuration)，实际 npm 与公开 starter 交付验收见 [0.20.0 发布记录](docs/releases/0.20.0.md)。

## 0.36.0 性能改动的技术边界

以下为 0.36.0 的源码实现，实际 npm/starter/公告状态见[交付记录](docs/releases/0.36.0.md)，不以本地技术检查声称线上性能成绩。原图、个人内容与四种视觉身份保留。

- **持久图片**：Blog 列表/标签、文章主封面与本地 Fragment 图片共用一个派生目录、编码器和哈希规则。dev／构建／本地和 CI doctor 均按需准备或复用，显式 --check 与配置同步只读校验；无需部署缓存。CLI 仍是 `prepare-covers [--check]`，生成目录仍为 `src/assets/blog/covers/`。原图与清单/派生文件一起提交。具体输入、格式、回退、定制目录限制与故障处理见[图片工作流](docs/BLOG_COVER_ASSETS.md)。
- **模块分层**：来源扫描/路径、Markdown 标记、最终 HTML 各自独立；图片集成私有管理清单快照和编译器配置。页面不依赖扫描器/编译器，封面与碎片共用尺寸候选选择和类型。加载优先级和布局尺寸仍由页面负责。
- **详情封面与公式**：Canvas 复用页面选中的响应式封面，将整张图非等比例拉伸到紧凑监视器内（允许失真，不裁切、不留边），避免另取原图；像素恢复仅在档位或底图变化时重建当前缩图，每帧合成照常执行。文章与碎片分页依据实际渲染公式决定是否加载数学 CSS，代码/价格不按美元符号猜测。
- **About 首屏与工具**：正文和窗口栏直接显示，按钮绑定后启用；分节标题用完整文字占位。Oracle/解码器按交互加载重资源，显式等待样式/字体，关闭/切换/销毁守卫阻止过期结果激活。机制和源码职责见[About 技术边界](docs/VISUAL_SYSTEMS.md#about-startup-ownership-and-failure-behavior)。

LCP、CLS 和 Speed Index 的候选原因不能直接当作实测结论。旧线上报告不代表当前未发布源码；静态构建、宽高与资源哈希检查也不证明新分数。保留动效，先处理资源、几何占位和加载时机；新测量及用户视觉验收与技术检查分开记录。各轮实际检查见[核对记录](docs/CODE_DOC_AUDIT.md)。

## 当前工作区的归档与预览补充

Blog 与标签结果共用等大 2:1 封面框，完整拉伸原图、允许失真，不裁剪；无首张通栏大图。demo 的 `theme.blogPageSize` 明确为 12，包默认仍为 10，可通过原配置入口修改。卡片保留原色，悬停轻微提亮；封面反光仅在下边缘，青蓝主色搭配电光黄右下切角，未保留试验编号和标题下分隔线。分页按钮由内嵌连续多边形边框绘制，保留原尺寸和跳页。

首页随笔按共享常量每页六条，窗口最多显示三条，在当页内部滚动；底部分页／跳页／全部链接独立固定，单页仍保留。未新增无限滚动。素材修复的原图、母版与过程记录在 design/covers；图片资源更新不等于 npm 已发布。代码对应与证据见 [视觉说明](docs/VISUAL_SYSTEMS.md)、[图片资产](docs/BLOG_COVER_ASSETS.md) 和 [审计记录](docs/CODE_DOC_AUDIT.md)。
