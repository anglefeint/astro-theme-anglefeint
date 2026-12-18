# 文档同步

[英文原文](../../docs/DOC_SYNC_WORKFLOW.md)

## 执行步骤

1. 查看变更，包括删除和重命名前后的路径。从[架构地图](../../docs/ARCHITECTURE.md)找到入口，沿命令、配置或路由追到实际使用位置。
2. 运行 `npm run suggest:docs`，或复用同一批变更的发布准备报告。可传入路径，或用 `npm run suggest:docs -- --term blogPageSize` 查找字段。改名时也查旧名。文字搜索无法判断所有行为变化。
3. 在负责该设计的文档里更新说明，删除失效步骤与示例。README 讲入门，教程讲操作，参考文档讲约束。易变的默认值指向实现。涉及用户操作时核对已有译文和 [Starter 来源](../../scripts/starter-manifest.mjs)。
4. 运行 `npm run check:docs` 检查本地指南链接和 README 命令。按代码核对示例，按[验证策略](../../docs/VALIDATION_POLICY.md)选择其他检查。简述改动和未验证项。

## 输入与历史

默认使用工作区变更，包含未跟踪路径。已提交的工作可传入审阅范围内的路径，或用 `--files-from <文件>` 读取 JSON 字符串数组。空数组表示无变更。用 `--json` 获取完整列表。工作区审阅也会提取配置变更行中的驼峰字段，按清单查找模板对应的分发路径。终端合并显示同名教程的译文。搜索范围包括现行指南和随 Starter 分发的教程。对应译文一起检查。历史留在 Git 和[版本记录](../../docs/releases/README.md)，已完成的计划和审计不再逐次更新。

## 升级提示

只有需要用户执行、检查或选择时才写入[升级提示](../../packages/theme/migrations.json)。包管理器操作写在 `details`，区分预览与需授权的修改。后续提示替代旧提示时，用 `until` 指定失效的首个版本。在[升级测试](../../tests/integration-upgrade.test.mjs)核对相邻与跨版本升级。发布证据和耗时见[交接流程](../../docs/RELEASE_TOOLS.md#source-handoff-and-announcement-execution)。
