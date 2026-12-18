# Anglefeint 架构地图

[English](docs/ARCHITECTURE.md) · [配置指南](translations/docs/CONFIGURATION.zh-CN.md) · [视觉设计](docs/VISUAL_SYSTEMS.md) · [发布流程](docs/MAINTAINER_WORKFLOW.md)

## 从需求找到代码

| 需求           | 入口                                                                             | 继续追踪                                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 站点配置       | [统一入口](src/site.config.ts)、[输入类型](packages/theme/src/project/schema.ts) | [默认值与合并](packages/theme/src/project/defaults.ts) → [运行配置](packages/theme/src/project/config/)                                                                      |
| 路由与多语言   | [集成](packages/theme/src/integration.mjs)                                       | [语言运行时](packages/theme/src/project/i18n/runtime.ts)、[标准路由](packages/theme/src/routes/)、[页面元信息](packages/theme/src/components/BaseHead.astro)                 |
| 写作与发布     | [内容集合](packages/theme/src/content-schema.ts)                                 | [文章路径](packages/theme/src/utils/article-paths.ts)、[评论](packages/theme/src/utils/comments.ts)、[封面](docs/BLOG_COVER_ASSETS.md)、[分享图](packages/theme/src/social/) |
| DL Data        | [专题展开](packages/theme/src/project/dl-topics.mjs)                             | [终端](packages/theme/src/scripts/data-terminal/)、[数据及阅读器](translations/docs/DL_DATA.zh-CN.md)                                                                        |
| 视觉和交互     | [布局](packages/theme/src/layouts/)                                              | [组件](packages/theme/src/components/)、[特效](docs/REUSABLE_EFFECTS.md)、[页面脚本](packages/theme/src/scripts/)                                                            |
| Starter 与升级 | [分发清单](scripts/starter-manifest.mjs)                                         | [项目命令](scripts/starter-package.mjs)、[脚手架](packages/theme/src/scaffold/)、[升级器](packages/theme/src/upgrade/)、[包管理器](packages/theme/src/package-manager/)      |

## 配置归属

演示站和个人博客共用 [Astro 集成](astro.config.mjs)和[内容注册](src/content.config.ts)。演示站有自己的设置，Starter 按清单接收[独立模板](scripts/starter-templates/settings/)和[组装入口](scripts/starter-templates/site.config.ts.template)。

`src/site.config.ts` 汇总站点覆盖项。每次调用 `defineThemeConfig` 都会复制包默认配置，再合并用户设置。对象按字段合并，数组整体替换。域名异常时核对[环境变量](packages/theme/src/project/site-url.mjs)。

[Node 工具](packages/theme/src/scaffold/project-config.mjs)在模块初始化时通过 `jiti.import()` 读取一次 `defaults.ts`。每次读取用户配置都重新加载，确保命令行能看到最新修改。预渲染代码直接使用已解析的字段，避免打包后仍按源码相对路径查找配置。

博客和标签列表直接从[主题配置](packages/theme/src/project/config/theme.ts)读取经过[校验](packages/theme/src/utils/blog-pagination.ts)的 `THEME.blogPageSize`。演示站单独设置每页数量，Starter 沿用包默认值。首页和碎片独立控制。

## 路由与内容

主题包注入标准页面并拒绝自定义路由冲突。默认语言的首页前缀只影响首页。页面、构建和命令行共用[语言与首页规则](packages/theme/src/project/i18n/home.mjs)。默认语言始终启用，缺少对应条目时自动补入。语言菜单可以回退，SEO 只声明确实存在的译文。

文章通过 slug 关联译文，碎片通过 ID 关联译文。同一语言内 ID 必须唯一。单条详情地址不随分页变化。关闭搜索或设置未来日期都不能隐藏内容。

首页碎片的[预览提取](packages/theme/src/utils/fragment-preview.ts)和[分批规则](packages/theme/src/utils/fragment-preview-pagination.js)独立于完整列表。[首批内容](packages/theme/src/components/FragmentSignal.astro)直接渲染，[后续翻页](packages/theme/src/scripts/fragment-signal-pages.js)按需加载。关闭 JavaScript 仍应能进入完整列表。

## 构建与升级

- 文章和碎片将 `THEME.footer.showCredits` 传给[分享图文件名计算](packages/theme/src/social/model.mjs)和[渲染器](packages/theme/src/social/render.mjs)，确保署名变化时图片地址同步更新。
- [搜索](packages/theme/src/search.mjs)按语言生成 Pagefind 索引，供页头、终端和 WebMCP 共用。使用公开的 `getFiles` 获取内容，等待写入完成再读清单，避免旧交接方式造成文件缺失。
- [机器阅读导出](packages/theme/src/machine/)独立于搜索，清理时保留用户文件。核对[诊断](packages/theme/src/diagnostics/ai/)、[响应头](packages/theme/src/hosting/)和[站点地图](packages/theme/src/sitemap.mjs)。订阅、分享和规范地址使用同一站点来源。部署需包含隐藏目录。
- 上游分发工作区可重建，个人站点由用户维护。创建文件时避免覆盖。[资料初始化](packages/theme/src/scaffold/data-init.mjs)通过[事务](packages/theme/src/scaffold/config-transaction.mjs)处理失败及并发编辑。升级保留文章、配置、页面和资源。中断恢复见[升级指南](UPGRADING.md)，发布见[发布工具](docs/RELEASE_TOOLS.md)。
