---
doc_id: contributing_guide
doc_role: contributor-guide
doc_purpose: Practical contribution workflow for package-owned integrations, upgrades and release-safe validation.
doc_scope: [contribution, workflow, validation, architecture, branches]
update_triggers: [workflow-change, command-change, adapter-change, branch-policy-change]
source_of_truth: true
sync_targets: [translations/CONTRIBUTING.zh-CN.md]
depends_on:
  [docs/VALIDATION_POLICY.md, AGENTS.md, docs/BRANCH_POLICY.md, docs/PACKAGING_WORKFLOW.md]
---

# Contributing

## Development Setup

```bash
npm install
npm run release:tools -- list
```

## Daily Workflow

Repository text uses UTF-8 and LF on every platform. `.gitattributes` fixes text checkout to LF, `.editorconfig` guides editor saves, and `.prettierrc.json` explicitly sets `endOfLine: "lf"`. Binary files retain their bytes. Keep these repository rules instead of changing contributors' global Git settings. `npm run format:check` checks formatting without rewriting files; avoid running it concurrently with tests that generate temporary project directories.

When normalizing an existing Windows checkout, preserve all uncommitted work first and convert only line endings in the intended text files. Adding attributes alone does not rewrite existing working-tree files. Review any remaining formatting changes separately from functional edits; never use a forced checkout or reset to normalize a dirty tree.

1. For external contributions, create a branch from `main` in your fork and submit a pull request targeting `main`. Maintainer and repository-agent implementation follows `docs/AI_WORKFLOW.md` on `main`; `starter` is generated output, never a development target.
2. Make focused changes based on the actual implementation.
3. Select related independent technical tools under [Validation policy](docs/VALIDATION_POLICY.md) and [Release tools](docs/RELEASE_TOOLS.md): focused unit files, lint/types, relevant wiring checks and one build when needed. Documentation-only work uses metadata, formatting and affected-link checks. No pre-push full check runs automatically.

Do not run browser regressions (including targeted tests), screenshots/visual measurements, Cloudflare checks, demo inventories/tutorial comparisons or real Giscus acceptance by default. Explain command/reason/scope/cost and obtain explicit user confirmation before such agent activities. Demo regression is user-owned. Full source/unit aggregates and the fourteen-case matrix are exceptional and also require confirmation; direct commands obey the same rule.

4. Review documentation against the implementation using `docs/DOC_SYNC_WORKFLOW.md`. Run `npm run suggest:docs` (or pass changed paths explicitly for committed work), trace configuration/routes/scripts to their responsible guides, and run `npm run check:docs`. Metadata validation alone does not prove descriptions match code.
5. Commit with clear scope and push.

## Module and function conventions

[简体中文](translations/CONTRIBUTING.zh-CN.md)

Apply these review guidelines to new or substantially revised JavaScript and TypeScript, including Astro scripts. Keep unrelated legacy code out of the diff. ESLint and Prettier cover only part of this review.

1. Use function declarations for named operations, including exported and async functions. Keep arrow functions for short inline callbacks such as array filters.
2. Put the primary public functions first, followed by private helpers in the order readers encounter them.
3. Place module constants after imports, before functions. Keep values derived from a call's arguments local to that call.
4. Use `index.mjs` to expose the public API and coordinate steps. Keep implementation details in the module that owns them.
5. Avoid deeply nested functions and hidden mutable state. Pass dependencies and data explicitly when helpers need them.
6. Name functions for their action and variables for what they represent. Prefer `collectResources` and `pendingUrls` over `process` and `items`.
7. Use braces for all branches and loops, including single-line returns.
8. Handle invalid inputs and skipped work with early returns so the main path stays easy to follow.
9. Separate configuration, decision logic and file I/O. For example, let a rule builder accept resources and return rules that a separate writer can persist.
10. Split files when responsibilities change independently or a helper has a clear reuse case. A small, cohesive module can stay in one file.

### Readable expressions

Keep a change local. When adding a new source or output format, put its rules in the owning module and keep callers independent of its details.

- Use a simple ternary to select a value. Use explicit branches for nested choices, side effects or asynchronous work.
- Use optional chaining for genuinely optional data. Validate required inputs at the boundary. Name intermediate values when a chain crosses business steps or hides a fallback.
- Keep short, related transformations together. Separate nested calls that mix reading, decisions and writing. Give boolean options names when their purpose is unclear at the call site.

```js
const mode = live ? 'live' : 'local';

const source = await readConfig(file);
const settings = normalizeConfig(source);
await writeConfig(file, settings);
```

### Local reasoning and size

A maintainer should be able to understand a change from the owning module and its direct dependencies. Make inputs, outputs and state ownership explicit. Avoid cycles and shared mutable state. Split at a boundary where behavior can change and be tested independently.

Keep related logic together when a split mostly adds wrappers or passes the same state through several functions. When editing a frequently loaded module, weigh the maintenance benefit against any added work in the browser. If performance is in question, measure the scripts the page requests and the time spent running them separately.

| Scope    | Small | Typical | Review responsibilities | ESLint warning | Prioritize review |
| -------- | ----- | ------- | ----------------------- | -------------- | ----------------- |
| File     | 1–150 | 151–300 | 301–400                 | >400           | >600              |
| Function | 1–30  | 31–50   | 51–80                   | >80            | >150              |

Count code lines excluding blanks and comment-only lines. Treat these ranges as prompts. Keep dictionaries, configuration, static data, generated files, related tests and rendering algorithms together when splitting would make changes harder to follow.

For large tests, separate fixture setup from assertions. Start a new case when it can reproduce its initial state independently. Keep steps that depend on the same navigation history or build output in order and name each phase. For rendering optimizations, compare against the current output before editing. Review any changed drawing commands before updating [expected digests](docs/REUSABLE_EFFECTS.md).

### Lint and review

- `npm run lint` checks JS/MJS, including the ESLint tooling. TypeScript and Astro scripts follow the same review guidance. Use `npm run check:types` for type checks.
- `npm run lint:review` summarizes findings without editing files. Pass a path for line details, e.g. `npm run lint:review -- packages/theme/src/hosting`. Only errors fail the command.
- `npm run lint:review -- --files` lists files exceeding a file, function or complexity limit, longest files first. Append a path to show all files in that scope. `Longest@line` and `Complexity@line` show independent maxima and their source lines. A dash means no measurement.
- The [file report](tools/eslint/file-report.mjs) uses ESLint measurements. The [boundary tests](tests/eslint-file-report.test.mjs) check the thresholds and how the report reads ESLint messages. Run them after upgrading ESLint or changing the limits.
- Review warnings in the changed code. Keep cohesive logic together when a split would make it harder to follow. The [readability rules](tools/eslint/readability.mjs) and [complexity thresholds](tools/eslint/complexity.mjs) stay separate from automatic fixes during migration.

## Integration and upgrade changes

Standard pages, defaults/types, derived config/i18n and build features belong in `packages/theme/src/routes`, `project` and `integration.mjs`. The thin starter retains user configuration/content/assets/custom pages. Do not add copied standard-page or generated-adapter implementations to it. Existing root adapters/templates are legacy diagnostic fixtures, not the current consumer runtime source.

Use `npm run check:integration` for package configuration wiring. For integration/upgrader changes, select related installed-package and preservation checks. The full matrix and browser-containing check:upgrade fixture require explicit user consent; they are not automatic release steps. The latter uses a local future tarball/registry, not a published release. Preserve user site-config values, articles, music/images, custom pages and host settings. Unknown project schemas or incompatible Node/Astro requirements must stop with migration guidance instead of overwriting files.

The public package tsconfig and injected types own internal aliases. Consumer tsconfig extends the package, avoiding copies of physical node_modules paths. Pre-0.27 projects intentionally migrate once into a fresh starter. Do not treat a local successful test as proof of npm/starter delivery; follow the release workflow and user push/publication instructions.

## Branch Roles

- `main`: theme development and release source.
- `starter`: install template branch for `npm create astro -- --template ...#starter`.

Do not merge `starter` into `main`.

## Release Safety

Follow `docs/MAINTAINER_WORKFLOW.md` and `docs/PACKAGE_RELEASE.md` for release validation, package publication and starter delivery. The daily checks above do not replace independent installed-starter checks or selected post-delivery technical acceptance. Hosting/demo acceptance is separate. For package/starter ownership, see `docs/PACKAGING_WORKFLOW.md`.
