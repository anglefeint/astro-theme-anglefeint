[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/zh/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint — Matrix / Cyberpunk / Hacker / AI" width="1600" />
  </a>
</p>

<p align="center">为人类读者与 AI 智能体打造的多氛围电影感 Astro 个人发布主题。</p>

自动生成 `llms.txt`、多语言索引、全文合集与文章 Markdown，方便 AI Agent 读取和引用内容，支持 GEO（生成式引擎优化）。

**ARD** 为每个可用模块发布一份 `SKILL.md` 指南。在支持 **WebMCP** 的浏览器中，AI 助手可以搜索文章、列出碎片、探索 DL Data。

<p align="center">
  <a href="https://demo.anglefeint.com/">在线演示</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">仓库地址</a>
</p>

<p align="center">
  <a href="#ai-assistant">AI 助手</a> · <a href="#installation">安装</a> · <a href="#setup">站点配置</a> · <a href="#writing">写文章</a> · <a href="#upgrade">升级</a> · <a href="#deployment">构建与部署</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[入门目录](https://demo.anglefeint.com/zh/blog/start-here/) · [配置参考](https://demo.anglefeint.com/zh/blog/config-reference/)

<a id="ai-assistant"></a>

## 用 AI 助手协作

用 AI 助手搭建博客时，请先让它阅读新项目中的 [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md)。

<a id="installation"></a>

## 1. 安装并启动

需要 **Node.js 22.12.0 或更新版本**，模板基于 **Astro 7.4.7+**。在准备存放博客的目录执行：

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

安装向导询问是否安装依赖时选 **Yes**，启动后打开终端显示的网址。若跳过依赖安装，请在启动前运行 `npm install`。模板自带 AI 指引，因此命令使用 `--no-ai` 跳过通用指引。

<a id="setup"></a>

## 2. 首次配置：换成自己的信息

打开 `src/settings/site.ts`，修改现有 `site` 对象，保留其他字段和导入。旧版单文件项目直接修改 `src/site.config.ts`。新模板默认开启两项 AI 功能。旧项目可以按需添加示例中的两个开关。

```ts
export const site = {
  title: '我的博客',
  author: '你的名字',
  description: '记录项目、阅读和生活。',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` 是正式网站的公开地址，不是本地 dev 地址。部署环境中的 `PUBLIC_SITE_URL` 会覆盖它；改了配置却仍使用旧域名时，先检查这一项。

默认语言为英语，初始启用九种语言。在 `src/settings/locales/` 选择发布语言，在 `src/settings/theme.ts` 调整功能开关。

[安装与首次配置](https://demo.anglefeint.com/zh/blog/starter-guide-1-configure-your-site/) · [选择语言和首页地址](https://demo.anglefeint.com/zh/blog/starter-guide-languages/) · [站点与公共界面](https://demo.anglefeint.com/zh/blog/config-site-chrome/) · [首页](https://demo.anglefeint.com/zh/blog/config-home/)

<a id="writing"></a>

## 3. 写第一篇文章

```bash
npm run new-post -- my-first-post --locales zh
```

编辑 `src/content/blog/zh/my-first-post.md`，打开 `/zh/blog/my-first-post/` 查看文章。中英双语可用 `--locales en,zh`。默认会为所有启用的语言创建文件，正文需要自行翻译。

```md
---
title: '我的第一篇文章'
description: '记录这次开始写博客的想法。'
pubDate: '2026-11-13'
---

这里开始写正文。
```

**当前没有草稿或未来日期自动隐藏功能。** 生成的各语言骨架也会随构建公开，发布前应完成需要的内容，并将未准备公开的文件移出内容集合。`draft: true` 和 `search: false` 都不能让内容变成私密文章。

[写第一篇文章](https://demo.anglefeint.com/zh/blog/starter-guide-2-languages-and-routing/) · [添加图片](https://demo.anglefeint.com/zh/blog/starter-guide-images/) · [文章详情与 frontmatter](https://demo.anglefeint.com/zh/blog/config-article/)

## 4. 发布一条碎片

碎片默认关闭。先在 `src/settings/theme.ts` 中将 `fragments.enabled` 设为 `true`，再创建一条碎片。

```bash
npm run new-fragment -- --locales zh
```

在 `src/content/fragments/zh/` 编辑文件，保留生成的八位 ID。再次运行命令会创建另一条碎片。

[发布一条碎片](https://demo.anglefeint.com/zh/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/zh/blog/config-fragments/)

## 5. 创建自定义页面

```bash
npm run new-page -- projects
```

生成 `src/pages/[lang]/projects.astro`，默认使用 `base` 主题。打开这个文件修改内容，然后访问 `/<语言>/projects/`，例如 `/en/projects/`；一个文件为所有启用语言生成页面，不会自动翻译内容，也不会自动添加导航入口。

需要指定视觉风格时可添加 `--theme`，可选 `base`、`matrix`、`cyber`、`hacker`、`ai`；例如 `npm run new-page -- portfolio --theme cyber` 创建另一个 Cyberpunk 页面。

[页面定制教程](https://demo.anglefeint.com/zh/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. 图片与分享预览

文章正文使用普通 Markdown 图片；例如把 `photo.jpg` 放在文章旁边，写 `![图片描述](./photo.jpg)`。封面在 frontmatter 中设置 `heroImage: ./cover.jpg`，先放好对应文件；public 图片网址不带 public 前缀。

请提交图片原件。开发和构建时会自动为封面和支持的本地碎片配图生成多种尺寸。

本地 `ogImage` 和 `site.ogImage` 会生成独立的 1200×630 JPEG 分享图。原图保持不变，HTTPS 外链继续使用原地址。

[图片教程](https://demo.anglefeint.com/zh/blog/starter-guide-images/)

<a id="reference"></a>

## 按需要配置功能

| 想做什么                             | 配置字典                                                                                                                                                                                 |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 调整首页、站点信息、导航、社交和页脚 | [首页](https://demo.anglefeint.com/zh/blog/config-home/)、[站点与公共界面](https://demo.anglefeint.com/zh/blog/config-site-chrome/)                                                      |
| 改列表条数、标签和分页               | [Blog List 与标签列表](https://demo.anglefeint.com/zh/blog/config-blog-list/)                                                                                                            |
| 改文章目录、数学、OUTPUT 或搜索收录  | [文章详情](https://demo.anglefeint.com/zh/blog/config-article/)、[搜索与内容发现](https://demo.anglefeint.com/zh/blog/config-search/)                                                    |
| 配置 About、终端或 Decoder           | [About](https://demo.anglefeint.com/zh/blog/config-about/)、[终端](https://demo.anglefeint.com/zh/blog/config-terminal/)、[Decoder](https://demo.anglefeint.com/zh/blog/config-decoder/) |
| 开启音乐或评论                       | [音乐](https://demo.anglefeint.com/zh/blog/config-music/)、[Giscus 与多语言讨论共享](https://demo.anglefeint.com/zh/blog/config-comments/)                                               |
| 调整语言、统计或公开文本补充         | [语言与回退](https://demo.anglefeint.com/zh/blog/config-languages/)、[GA4 与 AI 补充](https://demo.anglefeint.com/zh/blog/config-analytics-ai/)                                          |

### DL Data

新版模板预置三个可编辑专题，共 34 份资料。普通升级保留现有资料，不自动导入示例。每个专题的资料、视图和翻译都在 `src/settings/dl-data/` 下的同一个 JSON 文件内。在 `src/settings/dl-data.ts` 导入文件，按 `topics` 数组顺序排列专题。缺少翻译的字段显示原文。

项目升级到支持 JSON 专题的版本后，可按需先预览再导入。已有文件会跳过。导入后重启开发服务。

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

<a id="upgrade"></a>

## 7. 升级已有博客

先保存自己的改动，例如提交到 Git；停止开发服务和 preview，在原项目根目录先检查兼容性，再执行升级：

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

0.47.0 升级器支持独立的 schema 1 项目，可使用 npm、pnpm、Yarn 1、Yarn 4（`node_modules`）或 Bun（`bun.lock`，用 Node.js 运行）。只保留对应的一个锁文件。`--check` 仅预检。升级中断后，请先保存后续修改，预览恢复内容再确认。

`npx @anglefeint/astro-theme@latest upgrade --recover`

升级器更新主题依赖并运行 doctor，保留文章、个人配置、音乐、图片和自定义页面。它会将两个依赖文件备份到 `.anglefeint/backups/`；这不是整站备份。安装或检查失败时会恢复依赖文件并尝试重装旧依赖；失败后不要部署遗留的 `dist/`。

0.27 之前的复制式旧骨架需要另建 starter、保留旧项目并迁移个人内容与资源，不支持直接原地升级。不要复制旧标准路由或适配器实现。

[已有项目如何升级](https://demo.anglefeint.com/zh/blog/starter-guide-1-configure-your-site/) · [升级指南](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [版本记录](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. 检查、预览和第一次部署

`npm run doctor` 会检查并构建网站，再用 preview 在本地查看。启用搜索、ARD 或 WebMCP 后，请在构建产物中验证。

```bash
npm run doctor
npm run preview
```

首次部署到静态托管平台时：

1. 将 `site.url` 或 `PUBLIC_SITE_URL` 设置为正式地址，提交源内容、图片原图及生成文件。
2. 托管平台构建命令设置为 `npm run build`，发布目录设置为 `dist`；本地手动上传时，上传已成功构建的 **整个 dist 内容**。
3. 保留 `_astro/`、`_agents/`、`.well-known/`、`pagefind/`、`_social/`、公开文本等生成产物，不要只上传 HTML。
4. 使用域名根部署，并支持目录 index 路由；任意子路径部署仍需额外适配，不能只设置 Astro base 就认为整站都已支持。
5. 按托管平台完成域名和 HTTPS 绑定，再检查首页、文章、语言入口、图片和搜索。

[把博客发布到自己的域名](https://demo.anglefeint.com/zh/blog/starter-guide-deployment/)

## 许可证

本主题采用 [MIT License](LICENSE)。

## 主题风格

Anglefeint 是一个为个人博客制作的 Astro 主题，每个页面都有自己的风格：

| 页面        | 风格               |
| ----------- | ------------------ |
| 首页        | Matrix             |
| 博客列表    | Cyberpunk          |
| 文章详情    | AI                 |
| About       | Hacker             |
| Decoder Lab | Cypherpunk         |
| Fragments   | 星际争霸：母巢之战 |

如果你也喜欢这些风格，欢迎使用 Anglefeint 搭建自己的博客。 即使你还不了解这些氛围，也欢迎来体验，相信你会喜欢。

## 预览

![Anglefeint — Four cinematic worlds](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Cyberpunk Cards and List](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Hacker About and Decoder Lab](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — AI reading and GEO](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### 分享预览

![Anglefeint 默认分享图](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>页面截图</summary>

| 首页                                                           | 博客列表                                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog Cards preview](public/images/theme-previews/preview-blog-list.jpg) |

| Blog · 列表模式                                                            |
| -------------------------------------------------------------------------- |
| ![Blog List view](public/images/theme-previews/preview-blog-list-mode.jpg) |

| 文章页                                                                   |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| 博客分页                                                                   | 文章相关推荐                                                                |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![博客分页](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![文章相关推荐](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · 密码朋克资源                                                           |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · 星际争霸：母巢之战                                           |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
