# DL Data

入口为 `/<语言>/dldata/`，每份已注册资料拥有 `/<语言>/dldata/AF-000001/` 地址。交互位置保存在哈希中，例如 `#directory`、`#files/cyberpunk?record=AF-000071`、`#atlas/cyberpunk?view=timeline`、`#terminal` 和 `#search?q=turing`。移动端切换面板可刷新、前进或后退，桌面端保留多栏。全局导航和 About 侧栏都链接到当前语言的资料终端。`theme.dlData.enabled` 默认开启，关闭后会隐藏两个入口并停用资料路由。复用 BaseHead 及 About 使用的通用虚拟文件系统、会话、原生输入／呈现和只读阅读器；DL Data 提供独立文件条目与资料窗口适配器，不挂载 About 弹窗、窗口状态、存储偏好或背景。

## 独立专题

专题和资料的译文保存在同一个 JSON 文件里。缺少翻译的字段沿用原文。

在 `src/settings/dl-data/` 下新建 `research.json`，在 [src/settings/dl-data.ts](../../src/settings/dl-data.ts) 中导入并加入 `topics` 数组即可。最小示例如下。

```json
{
  "id": "research",
  "title": "Research",
  "translations": { "zh": { "title": "研究" } },
  "records": [
    {
      "recordId": "AF-900001",
      "title": "A Cypherpunk’s Manifesto",
      "sourceUrl": "https://www.activism.net/cypherpunk/manifesto.html",
      "published": "1993",
      "translations": { "zh": { "title": "密码朋克宣言" } }
    }
  ]
}
```

数组顺序决定左侧菜单顺序。未指定 `defaultTopic` 且 URL 没有指定内容时，默认进入第一个非空专题。移除专题时同时删除导入语句和数组项。用 `topics: []` 清空，用 `enabled: false` 隐藏入口并停止生成页面。修改导入或专题数据后重启开发服务。

资料和实体 ID 在各专题间必须唯一。系统从 `records` 和 `entities` 推导归属。引用保留在专题内。章节 `sections`、递归子目录 `children`、关系 `relations`、视图 `views` 均可写在同一个 JSON 中。省略视图时默认使用时间轴。演示站另有本地的生化危机专题。

移动端底栏用亮绿底标记当前视图。目录、文件、图集和终端可以相互切换，右侧的随机发现是独立操作。

### 导入与维护

[Starter](../../scripts/starter-templates/settings/dl-data.ts.template) 从主题包导入官方专题。本地专题由站点维护者管理。参见[混合导入示例](CONFIGURATION.zh-CN.md#dl-data-导入)。

- 只有注册到数组的文件才会显示。移除专题后，对应资料页面也会停止生成。翻译、改名时保留原 ID。
- `records` 和 `entities` 决定归属与顺序。`sourceUrl` 使用 HTTPS。JSON 也接受 `id`、`url`、数字 `year` 作为 `recordId`、`sourceUrl`、`published` 的简写。完整日期使用 `published`。
- 专题设有 `collection` 时，文件列表会在标题旁显示可选的 `subtitle`。副标题过长会截断，建议用简短的关键词。
- 专题的 `translations[locale]` 支持 `title`、`subtitle`、`viewTitles`、`stageTitles`、`sectionTitles`、`sectionDescriptions`。视图和章节用 ID 作键，阶段用原始标题作键。资料可翻译 `title`、`summary`、`note`，实体可翻译 `label`。需要原名加译名时设 `titleDisplay` 为 `original-first`。全局语言列表决定生成哪些路由，主题提供操作界面译文。
- 使用章节时，每份资料必须且只能归入一章。填写章节的 `period` 后，手机和桌面端的档案目录都会在章节标题下方显示年代。省略 `children` 时自动按章节展开，没有章节就直接列出资料。简单专题无需实体或关系，默认时间轴不会推断历史影响。

## 专题目录

`theme.dlData.topics` 是唯一注册入口。省略或写成 `[]` 时目录为空。每个非空专题对应一个根目录。专题内可选的 `children` 数组可以嵌套文件夹，以 `id` 标识节点，使用 `title` 和 `translations` 提供标题。用 `sectionId` 引用章节，用 `{ "id": "first", "recordId": "AF-000001" }` 引用资料。每份资料必须出现一次。未知引用、重复编号、空文件夹和超过 32 层的嵌套都会导致校验失败。

官方专题只在[主题包数据目录](../../packages/theme/src/data/)维护。演示站和 Starter 分别通过相同的包导出按需选择专题。

## 当前界面

从全局导航进入 DL Data。桌面端同时展示目录、文件、知识图集和终端。单击文件夹图标只展开或收起目录。单击专题名称会切换文件列表和图集，并清除章节筛选。单击章节可筛选文件列表，再次单击可取消筛选。选中资料后，文件列表和图集同步更新。双击文件、按 Enter、点击打开或输入 `open AF-000005` 即可阅读。首次进入和直接访问资料链接时只选中内容。只能外部打开的资料会先请求确认。

外部网页使用白色底板，透明页面上的黑字也能看清。内置阅读器保留深色背景。首个阅读窗口居中，其余窗口错位展开，各自保留位置和标签。全部关闭后重新居中。最大化会在可见屏幕内覆盖全局页头和页脚。展开的菜单使用不透明底色，防止终端文字透出。

宽度不超过 720px 时，直接打开不带参数的 DL Data 首页会先显示档案目录，方便选择专题。轻点专题或章节的任意位置即可展开或收起，仍停留在目录。点击底部「文件」查看当前专题或章节的资料，或直接点选具体资料进入文件列表。轻点文件行或文件列表内的搜索结果即可打开。重复提交同一搜索也会回到文件列表。资料、专题和搜索结果的直链仍默认显示文件列表。触控栏可切换目录、文件、图集和终端，并提供随机发现。在终端使用搜索。退出搜索时优先恢复之前的选择。桌面端 F2、F5 可切换文件和图集的放大状态。

## 资料文件

编号为 `AF-` 加六位数字，保持稳定；文件名不决定 URL。重复编号、失效关联、自关联会使路由生成失败。分类为有实际内容的单层 slug。`previewUrl` 可选择更适合阅读的版本。旧作者、类型、发表／收录日期、来源、摘要、手记、语言、翻译、标签和关联字段仍作为可选数据接受，无需单独显示面板。类型默认 WEBSITE，作者／来源／摘要默认空，日期可省略。已有 demo 手记保留为数据，不作为文章显示。

个人资料不进入 starter 托管清单，升级不得覆盖。空集合显示空界面。不镜像外部文献，不增加依赖、后端或账户。

## 命令与导航

`session.js` 将独立链接文件交给 About 已有的 `createFilesystem`／`createTerminalSession`。路径为 `/dldata/<分类>/AF-000001.url`，内容是真实的 InternetShortcut 链接描述，保存当前 HTTPS 地址，不获取或伪造外部文档全文。`ls [-l|-a|-la|-al] [path]`、`cd [path]`、`cd..`、`pwd`、`cat`、`vi`、`vim`、`view`、`help`、`clear` 使用现有解析器／会话，支持相对及绝对路径、引号输入、Tab 路径补全和当前目录提示符。读取文件也接受裸 AF 编号。资料模型不再另写一套 ls/cd。

`cat` 输出链接文件，`vi`／`vim`／`view` 使用已有只读文本阅读器。阅读时隐藏目录并关闭资料窗口，`q`、`:q`、`:q!` 或 Esc 返回目录与资料页面；沿用 j/k、方向键、PageUp／PageDown、Home／End 的文档导航。这是 About 的只读阅读器，不是完整 Vim，不提供外部全文获取、编辑保存或写入。

`window.js` 为资料区提供无参数 `open`、`close`、`minimize`、`maximize`、`restore`。close 关闭并释放当前资料标签，仍有资料时切换到另一项；minimize 仅隐藏目标窗口，保留其网页及其他窗口。open／restore 恢复窗口与当前标签。进入 vi 阅读器时隐藏资料窗口，标签继续保留。在多窗口桌面中，maximize 仅扩大目标浮窗，restore 恢复该窗口的原位置。通用独立窗口控制器保留受保护的可选原生全屏实现，但资料多窗口使用桌面内最大化。

### 全站搜索

`search start-here` 与页头、WebMCP 的 `search_site` 共用当前语言、来源和排序。Tab 可补全索引中的文件名。用 `vi start-here.md` 阅读索引中的纯文本，用 `open start-here.md` 访问文章。碎片文件名为 `fragment-<id>.md`。这些临时文件只在当前结果中可用，图集只展示匹配的 DL Data 资料。个人文件不进入索引。

[全站搜索配置](CONFIGURATION.zh-CN.md#全站搜索)对各入口统一生效。关闭后，F3、终端搜索命令和搜索补全一起停用，仍可浏览目录、阅读链接文件。`open <AF编号>`、`random`、`download` 和 `whoami` 由 DL Data 模型管理。`download` 输出可用地址。命令不会调用操作系统 shell。

`controller.js` 从 URL 哈希恢复面板与选中项。例如刷新 `#search?q=start-here&record=start-here.md` 时会重新查询并恢复选择。退出搜索时通过浏览器历史恢复之前的目录。静态资料页保留 canonical、语言关联和站点地图入口。

## Iframe 生命周期与限制

初始 HTML 仅包含惰性的窗口模板，没有活跃资料窗口或 iframe。用户在界面或命令行明确打开资料之前，不请求外部来源；进入资料永久链接本身不创建窗口。iframe 有资料标题，不发送 referrer；sandbox 允许脚本、同源访问、表单和弹窗，不开放顶层导航。只使用配置的 HTTPS 来源，不增加任意地址栏或代理。关闭资料标签才卸载对应 iframe，切换标签不会重新加载；页面离开释放全部来源并清空临时标签，不写入存储，也不在根入口自动恢复加载。部分来源禁止嵌入或需要 iframe 不支持的浏览器能力，原站新标签页箭头始终可用，不用 load 事件伪称渲染成功。焦点位于宿主页面时，Esc 可以关闭窗口；跨域 iframe 内容上方始终保留关闭按钮。

外部可用性和浏览器视觉验收遵循[验证策略](../../docs/VALIDATION_POLICY.md)，由用户检验。

## 模块边界

- [专题展开](../../packages/theme/src/project/dl-topics.mjs)负责生成公开数据。个人笔记、关系和浏览器工作区由[个人资料模块](../../packages/theme/src/scripts/data-terminal/personal/)管理。保留导入校验、冲突保护和备份能力。个人内容不能进入静态页面或站内索引。
- [知识图谱](../../packages/theme/src/scripts/data-terminal/atlas/)按专题声明呈现时间线、关系或目录。引用必须指向存在的资料。切换文件与图谱视图时保留选择。
- [打开策略](../../packages/theme/src/scripts/data-terminal/opening.js)决定外部链接与嵌入方式。阅读器只在明确打开后加载。关闭或切换来源时，旧请求不能更新新窗口。
- [终端视觉](../../docs/VISUAL_SYSTEMS.md#dl-data-bodydata-terminal-page)独立于专题内容。不要按专题名称或条目数决定界面结构。

## 共产主义间谍活动专题

开篇从 1789 年的革命运动讲起，区分政治隶属与具体情报任务。西班牙内战一章将奥威尔的回忆录与 1938 年 POUM 案判决书并列。最后两章分别为全球化时期（1991—2017 年）和新冷战时期（2018 年至今）。以 2018 年美国国防战略转向为界是本专题的编排选择。

每份资料按主题归入一章，跨年代的案件也只收录一次。用 `related` 提供跨章节延伸阅读。摘要应交代来源的证据性质，尤其要区分指控、法院认定、小说和听证证词。图谱中的树形连线表示编排归属，不证明合作或指挥关系。
