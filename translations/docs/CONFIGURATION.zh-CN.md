# 配置你的网站

在下表对应的文件中修改设置。省略的字段由 `defineThemeConfig` 统一应用[主题包默认值](../../packages/theme/src/project/defaults.ts)。例如，`theme.blogPageSize` 控制博客列表、标签筛选结果和单个标签归档每页的文章数。标签目录展示全部标签。删除该字段后，站点会跟随主题的默认值。演示站单独设置了分页数量。

| 文件                             | 修改内容                                         |
| -------------------------------- | ------------------------------------------------ |
| `src/settings/site.ts`           | 网站名称、作者、正式域名、介绍、分享图和统计     |
| `src/settings/theme.ts`          | 功能开关、分页、评论、首页控制和公共 Footer      |
| `src/settings/social.ts`         | 公共 Header/Footer 的社交链接                    |
| `src/settings/music.ts`          | 音乐开关和播放列表                               |
| `src/settings/dl-data.ts`        | DL Data 开关、专题导入顺序和初始专题             |
| `src/settings/dl-data/*.json`    | 可选的本地专题、资料、翻译、图谱和关系           |
| `src/settings/help.ts`           | Help 站名、功能顺序、链接和图标                  |
| `src/settings/locales/index.ts`  | 默认语言、路由及明确的语言导入                   |
| `src/settings/locales/<code>.ts` | 对应语言的元数据、首页、About 和可选界面文案覆盖 |
| `src/site.config.ts`             | 组装模块，统一应用一次主题包默认值               |

在 `src/settings/site.ts` 的 `site` 对象里取消以下字段的注释并修改内容。保留其他设置和 `analytics` 导出。

```ts
title: '我的博客',
author: '你的名字',
url: 'https://your-domain.example',
description: '记录项目、阅读和生活。',
```

只写要覆盖的字段。对象按字段合并，数组整体替换，添加歌曲或社交链接时请保留原有条目。设置模块可导入 TypeScript、JavaScript 或 JSON 文件。只在 `src/site.config.ts` 调用 `defineThemeConfig`，避免从设置模块反向导入入口。

九种内置语言默认启用。新增语言时在 `src/settings/locales/index.ts` 导入并注册。关闭某种语言时，在对应模块设置 `meta: { enabled: false }`。默认语言始终启用。

Starter 默认导入四个[官方专题](#dl-data-导入)，随主题包更新。依赖升级会保留站点配置、设置模块和个人 JSON 文件。

## Night Express 夜行列车

关闭 About 不影响 Help。旧站点如曾自定义键盘统计，请将各语言的 `about.modals.help` 下的 `statsLabel`、`typedPrefix`、`typedSuffix` 移到 `about.modals.keyboard`，删除旧弹窗标题和 `about.sidebar.help`。省略字段会继承默认值，空字符串会留空。

悬停、点击图标或使用方向键切换说明。行驶途中列车继续前进，停站时鼠标悬停在功能指南上或键盘焦点位于其中会暂停倒计时，离开后继续剩余时间。每站记住最后选中的功能，鼠标移开后仍保持高亮。没有启用任何功能的站点会自动隐藏。About 终端的 `help` 命令仍可查看终端命令。

点击 **Frontier → 帮助**，列车会停在当前页面对应的站点。博客列表与标签页共用 Blog 站，文章对应 Article 站，DL Data 记录对应 DL Data 站（`#data`）。首页和没有对应站点的页面从 Home 站出发。博客列表左侧箭头和驶过的列车指向 `/<locale>/help/#blog`，关于页工具栏的帮助指向 `/<locale>/help/#about`。用 `messages.help.menu` 设置菜单名称，用 `messages.help.board` 设置上车提示。主题默认提供 `/<locale>/help/`。在 `src/settings/theme.ts` 中将 `theme.enableHelpPage` 设为 `false` 即可关闭导览和所有入口。列车跳过已关闭的功能，当前语言没有文章时也跳过 Article。AI Reading 打开站点配置地址下对应语言的索引，该索引在构建时生成。

在 `src/settings/help.ts` 中按需修改导出的对象。旧项目可在 `src/site.config.ts` 导入该模块，把 `help` 传给 `defineThemeConfig`。`features` 覆盖已有功能的 `title`、`description`、`href` 或 `icon`。`extra` 用新 ID 增加功能，链接可省略。`order` 指定排在前面的功能，其他功能保留原顺序。已关闭的功能仍然隐藏。

`help.dwellSeconds` 设置默认停站秒数（默认 6 秒），单站可用 `help.stations.about.dwellSeconds` 等配置覆盖，设为 0 即刻发车。进入导览、选择站点和停靠模式下到站都会开始倒计时。倍速只影响行驶。[演示站配置](../../src/settings/help.ts) 为五个站点单独设置了停站时间，新站点各站默认停留 6 秒。手动暂停或开启减少动态效果时，需点击播放。终点停车后可点击重播。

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

在各语言的 `src/settings/locales/<code>.ts` 里，`messages.help.stations.about.name` 和 `messages.help.stations.about.features.photos.title` 等字段优先于共用配置。也可覆盖 `description` 和 `href`。页面标题、列车名、目的地、播放器和操作提示分别用 `messages.help` 下的 `pageTitle`、`brand`、`destination`、`player` 和对应操作字段（如 `full`）。

`controls` 支持内置图标名或 SVG 路径，默认坐标系为 `0 0 24 24`。可用键为 `train`, `express`, `local`, `fullscreen`, `exit`, `external`, `cruise`, `speed`, `play`, `pause`, `replay`, `music`, `volume`, `muted`, `prev`, `next`, `queue`.

## 分享图

长文和碎片详情页默认自动生成分享卡片。设置 `theme.footer.showCredits` 为 `false` 可同时隐藏页脚和自动卡片上的主题署名。正文插图不会设置 `ogImage`。需要自定义时，在文件头写 `ogImage: /images/share.jpg`（对应 `public/images/share.jpg`），也可以使用相对路径 `./share.jpg` 或 HTTPS 直链。`site.ogImage` 仅作站点后备图。带锚点的列表链接使用列表分享图。

本地自定义图（含 `site.ogImage`）会在 `/_social/custom/` 下生成独立的 1200×630 JPEG。即使关闭自动文字卡片，也会处理显式指定的图片。原图保持不变，画面完整居中，比例不匹配时以模糊背景填充。动图只取第一帧。JPEG 质量从 85 开始，按需降低，目标不超过 500 KB。相同内容复用缓存。部署时请包含完整构建产物。外部 HTTPS 图片保持直链，构建时不联网下载。

## 全站搜索

要让搜索只收录文章，在 `src/settings/theme.ts` 的 `theme` 对象中添加或修改 `search`。

```ts
search: {
  sources: { fragments: false, dlData: false },
},
```

来源开关同时影响页头、DL Data 终端和 WebMCP。单篇文章设置 `search: false` 后仍会排除。碎片只收录详情页，DL Data 只收录公开在列的资料，浏览器中的私人资料不会进入索引。关闭收录后，原有公开链接仍能访问。

修改后运行 `npm run build`。开发服务读取最近一次构建的索引。部署时请一起上传同一版本的 HTML 和 `pagefind/`。

## 文本响应头与 AI 可读性诊断

以下可选字段放在已有的 `site` 对象中。示例为默认值。部署完整构建产物，包括 `dist/_headers`。若平台统一管理编码，可将 `hosting.utf8` 设为 false。终端 noindex 规则仍然生效。用户自行设置或移除的 Content-Type 优先。

```ts
hosting: { utf8: true },
aiDiagnostics: { samplePerLocale: 1, timeoutMs: 10000 },
```

以下命令检查本地构建产物。默认每种语言抽查一份文档，使用 `--full` 检查索引中的全部文档。

```bash
npm run build
npx astro-theme doctor ai
npx astro-theme doctor ai --json
npx astro-theme doctor ai --full --json
```

仅在需要向已部署站点发送请求时运行以下命令。

```bash
npx astro-theme doctor ai --live
npx astro-theme doctor ai --live --full --json
```

本地诊断读取 `dist/_headers`，无法确认托管平台是否应用规则。只有 `--live` 才会访问配置的生产站点，`PUBLIC_SITE_URL` 优先于 `site.url`。请求逐个执行，不发送 Cookie，不执行网页脚本，拒绝重定向、跨站请求及超过 16 MiB 的资源。抽样和全量模式默认最多读取 150 和 3,000 个资源，可通过 `site.aiDiagnostics.maxRequests` 覆盖。各项限制均使用正整数。

诊断覆盖发现链接、robots 与 Sitemap、RSS、ARD 技能、WebMCP 静态资源、语言和原文链接、Markdown 与全文一致性。无法据此确认浏览器工具实际运行情况或商业搜索平台收录状态。错误返回退出码 1，警告只写入报告。线上请求可能出现在服务器日志中。

**首页诊断规则。** 当 `i18n.routing.defaultLocalePrefix` 为 `'never'` 时，默认语言首页是 `/`，为 `'always'` 时是 `/<defaultLocale>/`。其他语言始终保留前缀。两种模式下 RSS 都在 `/<locale>/rss.xml`。即使某种语言没有导出文档，也会检查首页和 RSS。关闭搜索时，仅有 About 的语言无需 WebMCP 目录。若有公开文章或已启用且有公开内容的碎片，仍需检查目录。自行维护 ARD 清单时请关闭内置 ARD。

## WebMCP 与智能体资源发现（ARD）

演示站和新 Starter 已在 `src/settings/site.ts` 的 `site` 对象中开启这两项。可分别改为 `false` 关闭。省略字段时，主题包默认关闭对应功能。

```ts
webMcp: { enabled: true },
ard: { enabled: true },
```

- **WebMCP** 仅在浏览器支持注册工具时加载模块。首次查询内容时才请求当前语言的共享索引。根据已发布的内容提供 `search_site`（与页头、终端共用 Pagefind 全文索引和排序）、`list_articles`、`get_article`（读取 Markdown）和 `list_fragments`。
- **DL Data** 页面另提供 `list_collections`、`get_record`、`get_relations` 和 `open_record`。最后一项会在当前标签页进入本站公开档案。工具仅读取页面中的公开数据，不查询浏览器中的个人资料库。
- **ARD** 在 `.well-known/ard.json` 中分别列出 Blog、Fragments 和 DL Data。每项包含按语言排列的页面链接（`metadata`）、示例问题、能力和独立的 `_agents/<模块>/SKILL.md` 指南。模块名分别为 `blog`、`fragments`、`dldata`。关闭 WebMCP 时仍可通过链接访问公开内容。启用 WebMCP 后，清单和指南还会列出对应的工具名。

Blog 只列出有公开文章和文章列表页的语言。Fragments 需要开启 `theme.fragments.enabled` 且有公开碎片。DL Data 需要开启 `theme.dlData.enabled` 且有公开页面。关闭 `theme.search.enabled` 会移除 `search_site` 及相关说明。同一开关也会关闭终端搜索和搜索快捷键，仍可浏览目录。

依次运行 `npm run build` 和 `npm run preview` 检查生成的 HTML 和文件。开发模式不生成这些资源。部署时请保留站点基础路径下的 `.well-known` 和 `_agents`。已有自定义 ARD 清单的站点请关闭 ARD 开关。

## DL Data 导入

在 `src/settings/dl-data.ts` 中，官方专题从主题包导入，自建专题从本地文件导入。下例假设已创建 [research.json](DL_DATA.zh-CN.md)。

```ts
import espionage from '@anglefeint/astro-theme/data/communist-espionage.json';
import research from './dl-data/research.json';

export const dlData = { topics: [espionage, research] };
```

已有站点只需把未修改的官方专题改为从包内导入。自行编辑过的专题保留本地导入，每个专题只注册一次。重新构建后发布更新。
