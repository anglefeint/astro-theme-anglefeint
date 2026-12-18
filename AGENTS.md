# Anglefeint maintainer guide

## First read

1. Read the task, inspect the working tree and preserve existing edits. Follow [AI workflow](docs/AI_WORKFLOW.md) and [validation policy](docs/VALIDATION_POLICY.md) before choosing checks.
2. Open the [architecture map](docs/ARCHITECTURE.md) and only the relevant guides below. For user-facing changes, start with [README](README.md) and the actual Starter inputs.
3. Follow the implementation from its entry point to callers and output. Code defines current behavior. Correct stale prose and flag suspected bugs separately. A failed test is evidence to investigate, never a reason on its own to restore a retired feature.

## Document map

| Task                                       | Start here                                                                                                                                                                       |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Configure a site                           | [Configuration](docs/CONFIGURATION.md), [composition](src/site.config.ts), [settings](src/settings/), [package defaults](packages/theme/src/project/defaults.ts)                 |
| Routes, content, search, exports, upgrades | [Architecture](docs/ARCHITECTURE.md)                                                                                                                                             |
| Signature visuals, mobile and motion       | [Visual systems](docs/VISUAL_SYSTEMS.md), [reusable effects](docs/REUSABLE_EFFECTS.md)                                                                                           |
| Data and media                             | [DL Data](docs/DL_DATA.md), [cover assets](docs/BLOG_COVER_ASSETS.md)                                                                                                            |
| JavaScript, TypeScript or Astro            | [Conventions](CONTRIBUTING.md#module-and-function-conventions), [local reasoning](CONTRIBUTING.md#local-reasoning-and-size), [read-only review](CONTRIBUTING.md#lint-and-review) |
| Documentation and translations             | [Document sync](docs/DOC_SYNC_WORKFLOW.md)                                                                                                                                       |
| Distribution                               | [Maintainer workflow](docs/MAINTAINER_WORKFLOW.md), [release tools](docs/RELEASE_TOOLS.md), [package release](docs/PACKAGE_RELEASE.md)                                           |

## Product identity and design intent

Keep publishing lightweight and the visual identities vivid. Preserve signature effects, accessibility, reduced motion and usable mobile layouts. For changes to signature effects, compare the result in motion locally and explain any reduction in visual presence. See [design principles](docs/VISUAL_SYSTEMS.md#design-intent-and-change-principles).

## Change together

- Work on the source branch. The package owns standard routes and runtime. Starter files belong to the user after installation. Preserve their settings, content, media, custom pages and hosting configuration.
- Keep one source for each default. Put overrides in the owning site module. Avoid new compatibility paths without an active consumer.
- When changing behavior, look for obsolete callers, fixtures, tests and instructions in the same task. Keep tests tied to concrete user risks. Use [document sync](docs/DOC_SYNC_WORKFLOW.md) and update the [Starter manifest](scripts/starter-manifest.mjs) for changes to distributed files.
- Keep maintainer instructions here. Personal blogs use [separate guidance](scripts/starter-templates/AGENTS.md.template).
- Preserve UTF-8/LF. Review changed JS/MJS with `npm run lint:review -- <paths>`. Run `npm run format:check` after temporary fixtures finish. Keep edits scoped.

## Validation and delivery

修改页面后，在本地开发服务中打开浏览器，检查本次修改的基本功能与交互，无需再次确认。线上回归由用户负责。自动化浏览器套件、截图、视觉测量、Cloudflare 检查、线上 demo 遍历、教程比对和真实 Giscus 验收需要事先说明范围、原因、预计耗时并得到明确同意。按[验证策略](docs/VALIDATION_POLICY.md)选择独立检查，不默认运行全量检查、单元套件或安装矩阵。

Follow the [release decision](docs/AI_WORKFLOW.md#release-decision) before pushing. Changes to release mechanics never authorize publication.
