---
doc_id: configuration_modules_zh_cn
doc_role: user-guide
doc_purpose: 说明个人配置模块以及兼容的单文件入口。
doc_scope: [config, starter, routing]
update_triggers: [config-change, architecture-change, command-change]
source_of_truth: false
depends_on: [docs/CONFIGURATION.md]
---

# 配置你的网站

新版 starter 保留 `src/site.config.ts` 作为入口，按用途组织可编辑配置。原有单文件配置继续有效，无需迁移。

从 0.46.0 起，升级工具会在 `npm run upgrade -- --check` 预检和 `npm run upgrade` 成功后，按版本顺序列出从已安装版本之后到目标版本（含）的重要变化。版本号决定提示范围。从 0.47.0 起，命令按项目的包管理器生成，无需添加站点配置。已配置的功能可以跳过，可选操作请先预览再决定是否执行。

| 文件                             | 修改内容                                         |
| -------------------------------- | ------------------------------------------------ |
| `src/settings/site.ts`           | 网站名称、作者、正式域名、介绍、分享图和统计     |
| `src/settings/theme.ts`          | 功能开关、分页、评论、首页控制和公共 Footer      |
| `src/settings/social.ts`         | 公共 Header/Footer 的社交链接                    |
| `src/settings/music.ts`          | 音乐开关和播放列表                               |
| `src/settings/dl-data.ts`        | DL Data 开关、专题导入顺序和初始专题             |
| `src/settings/dl-data/*.json`    | 每个专题的资料、翻译、图谱和关系                 |
| `src/settings/locales/index.ts`  | 默认语言、路由及明确的语言导入                   |
| `src/settings/locales/<code>.ts` | 对应语言的元数据、首页、About 和可选界面文案覆盖 |
| `src/site.config.ts`             | 组装模块，统一应用一次主题包默认值               |

维护工程中还有 `src/config/*` 兼容适配器，它们用于内部诊断，不是个人设置，也不分发到新版 starter。

例如，修改 `src/settings/site.ts` 已有的 `site` 导出：

```ts
import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

export const site = {
  title: '我的博客',
  author: '你的名字',
  url: 'https://your-domain.example',
  description: '记录项目、阅读和生活。',
} satisfies NonNullable<ThemeConfigInput['site']>;
```

保留文件内其他导出，例如 `analytics`。`satisfies` 检查字段与值，不应用默认值。`ThemeConfigInput` 描述局部站点覆盖，`LocaleConfigInput` 描述单个语言的局部覆盖。缺省字段继续使用主题默认值。数组整体替换，因此增加歌曲、社交链接或阅读卡片时，要保留已有条目。

这些是普通模块：`.ts` 文件可以导入其他 `.ts`、`.js` 或 JSON 文件。建议使用明确的 import，方便追踪。不要从设置模块反向导入 `site.config.ts`：配置值从设置流向入口，再交给主题运行时。仅入口调用 `defineThemeConfig`。这是文件组织调整，没有引入新的配置引擎或 schema。

主题包默认启用九种语言。省略一种语言或仅添加文件都不会改变该规则。增加语言时，在 `locales/index.ts` 中明确导入；关闭已有语言，在对应模块设置 `meta: { enabled: false }`。默认语言始终启用。首页／About 文案覆盖仍为可选，主题包提供缺省翻译。

旧版内联示例仍描述相同的最终字段路径，例如 `theme.fragments.enabled` 或 `i18n.locales.zh.about`。模块化项目应修改对应的已有导出，不要在入口重复声明 `theme` 或 `site`。旧项目可以保持单文件，也可以在保留入口导出的前提下自行拆分；普通依赖升级不会自动迁移或改写个人文件；下方的显式迁移命令是可选操作。

starter 分发中性的设置文件，不复制 demo 的评论配置、歌单、About 文案或 DL Data 内容。升级只调整依赖，保留入口、导入模块与个人 JSON。CLI 语言发现以及 new-post／new-page 命令仍然加载组装后的 `THEME_CONFIG`。

2026-12-12 的拆分已逐字段确认 demo 合并后的配置不变。针对性检查覆盖中性 starter 默认值、TS／JS／JSON 导入、语言修改／关闭、旧单文件配置，以及依赖升级时保留个人设置。

## 分享图

长文和碎片详情页默认自动生成分享卡片。正文插图不会设置 `ogImage`。需要自定义时，在文件头写 `ogImage: /images/share.jpg`（对应 `public/images/share.jpg`），也可以使用相对路径 `./share.jpg` 或 HTTPS 直链。`site.ogImage` 仅作站点后备图。带锚点的列表链接使用列表分享图。

从 0.44.3 起，本地自定义图（含 `site.ogImage`）会在 `/_social/custom/` 下生成独立的 1200×630 JPEG。即使关闭自动文字卡片，也会处理显式指定的图片。原图保持不变，画面完整居中，比例不匹配时以模糊背景填充。动图只取第一帧。JPEG 质量从 85 开始，按需降低，目标不超过 500 KB。相同内容复用缓存。部署时请包含完整构建产物。外部 HTTPS 图片保持直链，构建时不联网下载。

## 全站搜索

在 `src/settings/theme.ts` 中修改已有的 `search`，单文件配置则修改 `theme.search`。四个开关默认都为 `true`。如果只想搜文章，可以把 `search` 的值设为下面的对象。

```json
{
  "enabled": true,
  "sources": { "articles": true, "fragments": false, "dlData": false }
}
```

来源开关同时影响页头、DL Data 终端和 WebMCP。单篇文章设置 `search: false` 后仍会排除。碎片只收录详情页，DL Data 只收录公开在列的资料，浏览器中的私人资料不会进入索引。关闭收录后，原有公开链接仍能访问。

修改后运行 `npm run build`。开发服务读取最近一次构建的索引。部署时请一起上传同一版本的 HTML 和 `pagefind/`。

## 文本响应头与 AI 可读性诊断

从 0.48.2 起，以下可选字段放在已有的 `site` 对象中。示例为默认值。部署完整构建产物，包括 `dist/_headers`。若平台统一管理编码，可将 `hosting.utf8` 设为 false。终端 noindex 规则仍然生效。用户自行设置或移除的 Content-Type 优先。

```ts
hosting: { utf8: true },
aiDiagnostics: { samplePerLocale: 1, timeoutMs: 10000 },
```

以下命令检查本地构建产物。默认每种语言抽查一份文档，使用 `--full` 检查索引中的全部文档。

```bash
npm run build
npx @anglefeint/astro-theme@0.48.3 doctor ai
npx @anglefeint/astro-theme@0.48.3 doctor ai --json
npx @anglefeint/astro-theme@0.48.3 doctor ai --full --json
```

仅在需要向已部署站点发送请求时运行以下命令。

```bash
npx @anglefeint/astro-theme@0.48.3 doctor ai --live
npx @anglefeint/astro-theme@0.48.3 doctor ai --live --full --json
```

本地诊断读取 `dist/_headers`，无法确认托管平台是否应用规则。只有 `--live` 才会访问配置的生产站点，`PUBLIC_SITE_URL` 优先于 `site.url`。请求逐个执行，不发送 Cookie，不执行网页脚本，拒绝重定向、跨站请求及超过 16 MiB 的资源。抽样和全量模式默认最多读取 150 和 3,000 个资源，可通过 `site.aiDiagnostics.maxRequests` 覆盖。各项限制均使用正整数。

诊断覆盖发现链接、robots 与 Sitemap、RSS、ARD 技能、WebMCP 静态资源、语言和原文链接、Markdown 与全文一致性。无法据此确认浏览器工具实际运行情况或商业搜索平台收录状态。错误返回退出码 1，警告只写入报告。线上请求可能出现在服务器日志中。

**0.48.3 的首页诊断规则。** 当 `i18n.routing.defaultLocalePrefix` 为 `'never'` 时，默认语言首页是 `/`，为 `'always'` 时是 `/<defaultLocale>/`。其他语言始终保留前缀。两种模式下 RSS 都在 `/<locale>/rss.xml`。即使某种语言没有导出文档，也会检查首页和 RSS。关闭搜索时，仅有 About 的语言无需 WebMCP 目录。若有公开文章或已启用且有公开内容的碎片，仍需检查目录。自行维护 ARD 清单时请关闭内置 ARD。

## WebMCP 与智能体资源发现（ARD）

在 `src/settings/site.ts` 或旧版 `src/site.config.ts` 的现有 `site` 对象中添加以下字段。两项可独立开关，省略时默认关闭。Demo 和新 Starter 显式开启两项。

```ts
webMcp: { enabled: true },
ard: { enabled: true },
```

- **WebMCP** 仅在浏览器支持注册工具时加载模块。首次查询内容时才请求当前语言的共享索引。根据已发布的内容提供 `search_site`（与页头、终端共用 Pagefind 全文索引和排序）、`list_articles`、`get_article`（读取 Markdown）和 `list_fragments`。
- **DL Data** 页面另提供 `list_collections`、`get_record`、`get_relations` 和 `open_record`。最后一项会在当前标签页进入本站公开档案。工具仅读取页面中的公开数据，不查询浏览器中的个人资料库。
- **ARD** 在 `.well-known/ard.json` 中分别列出 Blog、Fragments 和 DL Data。每项包含按语言排列的页面链接（`metadata`）、示例问题、能力和独立的 `_agents/<模块>/SKILL.md` 指南。模块名分别为 `blog`、`fragments`、`dldata`。关闭 WebMCP 时仍可通过链接访问公开内容。启用 WebMCP 后，清单和指南还会列出对应的工具名。

Blog 只列出有公开文章和文章列表页的语言。Fragments 需要开启 `theme.fragments.enabled` 且有公开碎片。DL Data 需要开启 `theme.dlData.enabled` 且有公开页面。关闭 `theme.search.enabled` 会移除 `search_site` 及相关说明。同一开关也会关闭终端搜索和搜索快捷键，仍可浏览目录。

依次运行 `npm run build` 和 `npm run preview` 检查生成的 HTML 和文件。开发模式不生成这些资源。部署时请保留站点基础路径下的 `.well-known` 和 `_agents`。已有自定义 ARD 清单的站点请关闭 ARD 开关。

## 可选导入 DL Data 示例

此命令从 0.44.0 起可用。先升级项目中安装的主题包至 0.44.0 或更高版本，确认已安装 TypeScript。在项目根目录运行以下命令。单文件配置和标准拆分配置均可使用。

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

第一条只预览，不执行站点配置，也不写文件。第二条加载配置，在 `src/settings/dl-data/` 下补充缺少的人工智能的演进、密码朋克、赛博朋克的演进、共产主义间谍活动 JSON，并把新专题追加到列表末尾。同名文件跳过，不会自动重新注册。已有专题顺序和开关保持不变。完成后重启开发服务。

预览只检查路径与源码结构。自定义目录、实际菜单配置或 ID 冲突可能在正式导入时才被发现。导入不会自动启用已关闭的终端。

命令会将修改前的配置保存到 `.anglefeint/backups/data-init-*/`，校验失败时回滚。旧版目录已有内容或自定义菜单时，需要先迁移，避免隐藏资料。遇到 ID 冲突或无法安全修改的动态配置时，按提示手动处理。[专题格式说明](DL_DATA.zh-CN.md)

## 从单文件配置选择性迁移

从 0.43.0 起，主题 CLI 支持 `config split`。在已经安装依赖（含 TypeScript）的现有工程内执行：

```bash
npx @anglefeint/astro-theme@latest config split --dry-run
npx @anglefeint/astro-theme@latest config split
```

预览只分析源码并列出目标，不执行配置，不写文件或备份。执行时将原入口备份至 `.anglefeint/backups/config-split-<id>/`，把已声明的网站、主题、社交、音乐、DL Data 与语言覆盖移入个人模块，调整相对 import 路径，并保留入口原有 import／export。不会把主题包合并后的默认值灌入个人文件，不更新依赖、不发布 npm、不运行构建。可选的 `aiReadableContent` 字段保留在入口。

支持直接调用 `defineThemeConfig({ ... })`、明确的键及标准表达式／导入值。保留 `process.env.PUBLIC_SITE_URL` 等表达式，不把当前执行结果写成常量。自定义可执行声明、展开／计算键、调用／函数以及 `import.meta` 需要人工迁移，工具会在写入前停止。不会覆盖已有目标文件或沿设置目录的符号链接写入。已经模块化时成功返回，不重复修改。

写入后重新加载真实配置，要求合并结果深度相等；失败时恢复入口，仅删除本次创建且未被另行修改的文件。备份保留供检查，并发编辑不会被覆盖。请检查变更并完成正常本地验证。合并结果校验针对当前环境，受支持的源码转换会继续保留后续运行所需的环境表达式。
