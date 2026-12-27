[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/zh/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — 一个轻量的 Astro 博客主题，六种沉浸式风格。</strong></p>

<p align="center">Matrix 代码雨 · 赛博朋克 · 黑客终端 · AI 界面 · 密码朋克 · 星际争霸</p>

<p align="center">原生支持 llms.txt、GEO、ARD 和 WebMCP，让 AI 爬虫更容易发现和抓取文章全文，让 AI 搜索更容易引用你的原文。</p>

<p align="center">
  <a href="https://demo.anglefeint.com/">在线演示</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">仓库地址</a>
</p>

<p align="center">
  <a href="#installation">安装</a> · <a href="#ai-assistant">AI 助手</a> · <a href="#setup">站点配置</a> · <a href="#writing">写文章</a> · <a href="#upgrade">升级</a> · <a href="#deployment">构建与部署</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[入门目录](https://demo.anglefeint.com/zh/blog/start-here/) · [配置参考](https://demo.anglefeint.com/zh/blog/config-reference/)

<a id="installation"></a>

## 1. 安装并启动

需要 **Node.js 22.23.4+**。在存放博客项目的目录运行：

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

安装向导询问是否安装依赖时选 **Yes**，启动后打开终端显示的网址。若跳过依赖安装，请在启动前运行 `npm install`。模板自带 AI 指引，因此命令使用 `--no-ai` 跳过通用指引。

<a id="ai-assistant"></a>
用 AI 助手搭建博客时，请先让它阅读新项目中的 [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md)。

<a id="setup"></a>

## 2. 首次配置：换成自己的信息

在 `src/settings/site.ts` 中修改已有的 `site` 对象。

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

### 修改首页介绍

首页标题下方的文字由各语言的 `site.hero` 控制，与站点描述 `site.description` 分开设置。在 `src/settings/locales/zh.ts` 中，把下面的 `site` 字段加到已有的语言对象里。保留其他设置。

```ts
export const zh = {
  site: { hero: '这里记录我的项目、阅读和生活。' },
} satisfies LocaleConfigInput;
```

### 切换默认语言

在 `src/settings/locales/index.ts` 的 `i18n` 对象中，把示例注释整行替换为下面这行，即可将简体中文设为默认语言。

`defaultLocale: 'zh',`

其他语言仍然启用。要关闭英语，在 `src/settings/locales/en.ts` 中将 `en` 的空对象 `{}` 改为 `{ meta: { enabled: false } }`。对其余不需要的语言逐个照做。默认语言始终启用。

### 清理示例文章

在 `src/content/blog/` 的各语言目录中，将自带的 `starter-guide-*.md` 和 `config-*.md` 移到项目外。只想保留欢迎文章就留下 `welcome-to-anglefeint.md`，想从空博客开始就把它也移走。保留自己的文章。如果保留欢迎文章，请把其中的本地教程链接换成[在线教程](https://demo.anglefeint.com/zh/blog/start-here/)。

[安装与首次配置](https://demo.anglefeint.com/zh/blog/starter-guide-1-configure-your-site/) · [选择语言和首页地址](https://demo.anglefeint.com/zh/blog/starter-guide-languages/) · [站点与公共界面](https://demo.anglefeint.com/zh/blog/config-site-chrome/) · [首页](https://demo.anglefeint.com/zh/blog/config-home/)

<a id="writing"></a>

## 3. 写第一篇文章

以下两条命令任选一条。第一条按启用的语言创建文件，初始配置生成 9 份，只启用简体中文时只生成 1 份。第二条直接指定简体中文。

```bash
npm run new-post -- my-first-post
```

**或只生成简体中文**

```bash
npm run new-post -- my-first-post --locales zh
```

编辑 `src/content/blog/zh/my-first-post.md`，打开 `/zh/blog/my-first-post/` 查看文章。中英双语可用 `--locales en,zh`。

文章和碎片都需要自行翻译。如果设置了环境变量 `ANGLEFEINT_LOCALES`，两条命令在省略 `--locales` 时都会使用该变量指定的语言。

`new-post` 会将 `pubDate` 设为运行命令的电脑上的本地日期。保留这个日期，按下例修改 `title` 和 `description`，再在第二个 `---` 下方写正文。

```yaml
title: '我的第一篇文章'
description: '记录这次开始写博客的想法。'
```

**当前没有草稿或未来日期自动隐藏功能。** 生成的各语言骨架也会随构建公开，发布前应完成需要的内容，并将未准备公开的文件移出内容集合。`draft: true` 和 `search: false` 都不能让内容变成私密文章。

[写第一篇文章](https://demo.anglefeint.com/zh/blog/starter-guide-2-languages-and-routing/) · [添加图片](https://demo.anglefeint.com/zh/blog/starter-guide-images/) · [文章详情与 frontmatter](https://demo.anglefeint.com/zh/blog/config-article/)

## 4. 发布一条碎片

碎片默认关闭。先在 `src/settings/theme.ts` 中将 `fragments.enabled` 设为 `true`，再创建一条碎片。

**所有已启用的语言（默认生成 9 份文件）**

```bash
npm run new-fragment
```

**或只生成简体中文**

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

在 `src/settings/dl-data.ts` 中，从 `@anglefeint/astro-theme/data/*.json` 导入的官方专题随主题升级更新。自定义专题放在 `src/settings/dl-data/`。菜单顺序由 `topics` 决定。

<a id="upgrade"></a>

## 7. 升级已有博客

保存改动并停止本地服务，先检查兼容性再升级。

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

请另行备份网站。`.anglefeint/backups/` 会备份依赖文件和待更新的默认封面原图。升级会保留你修改过的图片，也不会补回已删除的图片。升级中断时，先预览恢复方案。

`npx @anglefeint/astro-theme@latest upgrade --recover`

[升级指南](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [版本记录](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. 检查、预览和第一次部署

`npm run doctor` 会检查并构建网站，再用 preview 在本地查看。启用搜索、ARD 或 WebMCP 后，请在构建产物中验证。

```bash
npm run doctor
npm run preview
```

1. 将 `site.url` 或 `PUBLIC_SITE_URL` 设置为正式地址，提交源内容、图片原图及生成文件。
2. 托管平台构建命令设置为 `npm run build`，发布目录设置为 `dist`；本地手动上传时，上传已成功构建的 **整个 dist 内容**。

3. 使用域名根部署，并支持目录 index 路由；任意子路径部署仍需额外适配，不能只设置 Astro base 就认为整站都已支持。
4. 按托管平台完成域名和 HTTPS 绑定，再检查首页、文章、语言入口、图片和搜索。

[把博客发布到自己的域名](https://demo.anglefeint.com/zh/blog/starter-guide-deployment/)

## 许可证

本主题采用 [MIT License](LICENSE)。

## 主题风格

| 页面        | 风格               |
| ----------- | ------------------ |
| 首页        | Matrix             |
| 博客列表    | Cyberpunk          |
| 文章详情    | AI                 |
| About       | Hacker             |
| Help        | Night Express      |
| Decoder Lab | Cypherpunk         |
| Fragments   | 星际争霸：母巢之战 |

## 预览

**[博客列表](https://demo.anglefeint.com/zh/blog/) · [标签目录](https://demo.anglefeint.com/zh/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### 分享预览

![Anglefeint 默认分享图](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>页面截图</summary>

| 首页                                                           | 博客列表                                                        |
| -------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![博客列表](public/images/theme-previews/preview-blog-list.jpg) |

| 标签目录                                                   |
| ---------------------------------------------------------- |
| ![标签目录](public/images/theme-previews/preview-tags.jpg) |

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
