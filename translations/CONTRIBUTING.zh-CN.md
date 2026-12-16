---
doc_id: contributing_conventions_zh_cn
doc_role: contributor-guide
doc_purpose: 贡献指南中模块与函数编写规范的简体中文对照。
doc_scope: [contribution, architecture]
update_triggers: [workflow-change, architecture-change]
source_of_truth: false
depends_on: [CONTRIBUTING.md]
---

# 模块与函数编写规范

[贡献指南原文](../CONTRIBUTING.md#module-and-function-conventions)

以下评审规范适用于新增或大幅修改的 JavaScript、TypeScript 和 Astro 脚本。不要顺手改写无关的旧代码。ESLint 和 Prettier 只能覆盖其中部分要求。

1. 具名业务函数统一使用函数声明，包括导出函数和异步函数。数组过滤等简短的内联回调可以使用箭头函数。
2. 核心对外函数放在前面，内部辅助函数按读者遇到它们的顺序放在后面。
3. 模块常量放在导入语句之后、函数之前。依赖本次调用参数的值留在函数内部。
4. `index.mjs` 主要负责对外入口和流程调度。实现细节放在负责对应功能的模块中。
5. 避免深层函数嵌套和隐式共享的可变状态。辅助函数需要的数据与依赖应通过参数明确传入。
6. 函数名说明动作，变量名说明业务含义。比如用 `collectResources` 和 `pendingUrls` 代替笼统的 `process` 和 `items`。
7. 所有条件分支和循环都使用大括号，即使只有一行 `return`。
8. 对无效输入和可以跳过的操作优先提前返回，保持主流程清晰。
9. 分离配置、业务判断和文件读写。例如，规则生成函数接收资源并返回规则，写入函数负责将规则保存到文件。
10. 当职责需要独立演进，或有明确的复用场景时再拆分文件。功能单一的小模块可以保留为一个文件。

## 表达式与可读性

新增数据来源或输出格式时，把变化留在负责它的模块里，让调用方无需了解实现细节。

- 简单选值可以用三元运算符。多层选择、有副作用或异步操作用明确的分支。
- 只有允许缺失的数据才用可选链。必填项在入口校验。链式调用跨越业务步骤或隐藏回退顺序时，给中间结果起名。
- 同一步骤的简短转换可以连写。读取、判断、写入分开表达。布尔参数在调用处看不出含义时，改用具名选项。

```js
const mode = live ? 'live' : 'local';

const source = await readConfig(file);
const settings = normalizeConfig(source);
await writeConfig(file, settings);
```

## 局部推理与代码规模

维护者应能通过负责该功能的模块及其直接依赖理解一次改动。明确输入、输出和状态归属，避免循环依赖和隐式共享的可变状态。优先沿着能独立修改、独立验证的职责边界拆分。

如果拆分后主要是多了一层包装，或多个函数反复传递同一组状态，优先把相关逻辑保留在一起。修改经常加载的模块时，权衡维护收益和浏览器新增的工作量。需要判断性能影响时，分别测量页面实际请求的脚本体积和运行耗时。

| 范围 | 小型  | 常规    | 复查职责 | ESLint 警告 | 优先评审 |
| ---- | ----- | ------- | -------- | ----------- | -------- |
| 文件 | 1–150 | 151–300 | 301–400  | >400        | >600     |
| 函数 | 1–30  | 31–50   | 51–80    | >80         | >150     |

有效行数排除空行和纯注释行。分级仅供评审参考。多语言字典、配置、静态数据、生成文件、相关测试和渲染算法如果拆开更难理解，可以保留在一起。

评审大型测试时，分离夹具准备与断言。能独立重建初始状态的场景可以拆成单独用例。依赖同一段导航历史或构建输出的步骤保留顺序，按阶段命名。优化渲染时，先记录改动前的当前输出。更新[预期摘要](../docs/REUSABLE_EFFECTS.md)前，逐项核对发生变化的绘制指令。

## 检查与评审

- `npm run lint` 检查 JS/MJS，包括 ESLint 工具本身。TypeScript 和 Astro 脚本遵循同一套评审规范，类型检查使用 `npm run check:types`。
- `npm run lint:review` 只读汇总。传入路径可查看具体行号，例如 `npm run lint:review -- packages/theme/src/hosting`。只有错误会让命令失败。
- `npm run lint:review -- --files` 按文件行数降序列出文件长度、函数长度或复杂度超限的文件。追加路径可查看该范围内的全部文件。`Longest@line` 和 `Complexity@line` 分别表示最长函数行数、最高圈复杂度及各自的源码行号。横线表示没有测量值。
- [文件报告](../tools/eslint/file-report.mjs)从 ESLint 消息中读取测量值。升级 ESLint 或调整阈值后，运行[边界测试](../tests/eslint-file-report.test.mjs)核对解析结果和阈值。
- 优先处理本次修改涉及的告警。如果拆分会让逻辑更难理解，保留完整流程。迁移期间，[可读性规则](../tools/eslint/readability.mjs)中的评审项和[复杂度阈值](../tools/eslint/complexity.mjs)不参与自动修复。
