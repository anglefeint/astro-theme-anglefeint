# Template acceptance

**Optional diagnostic suites, not default release gates.** Follow [Validation policy](VALIDATION_POLICY.md). check:template (including npm/pnpm/upgrade variants), check:upgrade, e2e and music-browser tools launch browsers. Before an agent runs them, explain the exact command, reason, scope and expected duration, obtain explicit user confirmation and wait for it. Generic safe-release/testing authorization does not approve them. Demo regression is user-owned. Independent installed-build provides non-browser package validation. Existing cases and assertions remain available when a suite is explicitly selected.

Command evidence from `scripts/check-template.mjs` includes ISO `startedAt` and elapsed `seconds` for each consumer command, including expected rejections and failed executions. Dev/preview duration includes readiness, route/browser checks and process teardown; their failure status and timing are retained too. All eleven consumer scripts still execute; timing does not cache or skip any command. npm and pnpm acceptance continue to use separate isolated projects. Maintainer-session input fingerprints are observational context, not acceptance receipts.

Run from the maintainer checkout, not from a user's starter. These tools do not publish, push or alter the real site's configuration. They need network access and installed maintainer dependencies. A passing run covers the recorded scenarios and versions, not every browser, hosting provider or possible user configuration.

## 0.27 integration-starter acceptance

The 0.27 consumer introduced ten script entries; the current starter generator adds `new-fragment` for eleven entries. Standard routes/config/build features remain package-owned; no adapter-sync commands or copied default/schema/runtime files are distributed. `check-template.mjs` now uses the public package config API and validates schema 1. Its remote create-template run is an optional post-publication diagnostic, not evidence for unpublished source. Use `npm run check:template -- --upgrade-from=0.27.0` to start the public schema-1 skeleton with an explicitly pinned older published package and verify an actual version transition. On npm it preflights the upgrade script and runs the real published npx upgrade on a personalized remote starter, hashing source/public/.env/config/README files before and after; pnpm expects successful upgrade preflight. Only the empty pnpm fixture drops the distributed npm lock before its first install. Use the [manager checks](RELEASE_TOOLS.md) for real upgrades and recovery across managers.

For ordinary npm releases, `npm run check:installed -- --smoke-build --audit` installs the packed candidate, checks types and builds the default starter once. It keeps the starter settings and content intact. Use `installed-check` for scaffolding commands and error handling. The matrix also checks custom sharing images in the English prefixed build.

`check:installed -- --build --audit` verifies the real packed theme in an independent project with no workspace links and exercises the 14 locale/prefix/disabled/music build scenarios, including the enabled Fragments feed in the music scenario. `check:upgrade` defaults to packing the current working-tree package as its baseline; `--baseline <exact-version>` downloads that published version instead. It creates a separately packed future fixture and local registry, runs the real npm exec/npx upgrade command with the current starter entrypoints and personalized settings, and checks a localized Code Lab page/menu/component/client module with real browser JSON formatting. The future fixture skips one minor version relative to the working package; its version is not a release. It verifies new optional defaults, explicit user overrides, disabled-feature behavior and custom-route collision preservation, and hashes user source/public files plus Astro/TypeScript entries, .env and hosting config. Unit tests cover rollback, readonly preflight, old/unknown schemas, missing lockfile, unsupported package managers and Node/Astro incompatibility. Virtual-path tests distinguish inert JSON/text from actual/encoded URL attributes.

## Search output completion

Both `index.writeFiles()` and `index.getFiles()` are public Pagefind APIs. The output-boundary regression below guards our choice of the complete-buffer handoff after observing a version-specific disk-write race; forbidding the old call in this regression does not classify it as a private API. No third-party source or search algorithm is replaced.

`tests/search.test.mjs` verifies that the search hook indexes only opted-in articles and preserves empty/disabled behavior. The output-boundary regression uses complete native-style buffers, including nested binary files, and asserts every byte is readable immediately when `writeSearchIndex` returns. A fake native disk API fails if called; missing/corrupt metadata and native errors must fail rather than fabricate an empty index. Normal full-suite validation uses the existing default parallelism; CPU-affinity restrictions, sleep/retry loops and skipped assertions are not the fix.

For stress diagnosis, isolate each Pagefind service in its own process/output directory, alternate nonempty and zero-article builds, and compare immediate entry reads with subsequent reads. After the fix, repeat the same workload using the memory-to-awaited-write boundary, verify complete output bytes and run the normal full suite. Native Pagefind files are still generated by Pagefind; the theme only owns their awaited filesystem handoff. Exact dated results belong in the code/document audit, not a claim that an unpublished patch has reached users.

## Choose a check

| Command                                            | Scope                                                                                         |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm test`                                         | Unit and integration checks for publishing, reading, upgrades and release safeguards.         |
| `npm run e2e`                                      | Local build, reading and About navigation, language routing, metadata and search in Chromium. |
| `npm run check:installed -- --smoke-build --audit` | Local candidate and unchanged starter settings.                                               |
| `npm run check:template`                           | Public GitHub starter and published package using npm.                                        |
| `npm run check:template -- --pnpm`                 | Public starter using pnpm.                                                                    |

The browser checks and full installed matrix require separate approval. For a local interaction change, follow the focused local check in the [validation policy](VALIDATION_POLICY.md).

`e2e:prepare` reads the current site URL, enabled languages and routing for the local smoke test. It does not build a second site. The search tests cover locale isolation and recovery after failed requests.

The public-template check deliberately does not overlay local changes. Use it after starter delivery; use `check:installed` before delivery. Do not interpret a passing public-template run as verification of unpublished runtime changes.

The installed matrix checks English shared terminal text, a Traditional Chinese override and an unbundled French locale inheriting English while homepage headings remain escaped. Public-template customization checks English and Traditional Chinese terminal text in generated output and English in the browser. Heading checks accept presentation classes on h1 rather than depending on a bare opening tag.

Both installed-starter and public-template acceptance run `scripts/check-starter-guidance.mjs` against the consumer files: shared AGENTS instructions, Claude's import, Cursor's always-applied rule, available command names, guide links and README references to AGENTS.md. The remote check also records this result. These checks establish valid delivered entry files and executable workflows; they do not run authenticated sessions in the three AI products or guarantee a model's decisions.

Entry formats follow the official [Codex AGENTS.md instructions](https://developers.openai.com/codex/guides/agents-md/), [Cursor rules](https://cursor.com/docs/rules) and [Claude Code project memory/imports](https://code.claude.com/docs/en/memory). Keep tool adapters thin and retain the shared consumer guide as the instruction source.

Each public-template run gives the downloader a fresh `XDG_CACHE_HOME` inside its temporary directory. This prevents create-astro's archive downloader from silently substituting an older cached starter after a network failure. The normal public template command remains unchanged; failed downloads must be diagnosed and retried rather than accepted as current-template evidence.

The installed-starter matrix also pairs configured social links with the `always` mode and empty links with `never`: all twelve built-ins, one local PNG override and a text link are checked in both shared menus across all eight Starter languages and the available shells. Resolver unit tests cover paths, base prefixes and invalid input. Separate release browser evidence records layout, keyboard navigation and image loading; HTML assertions alone do not establish those visual properties.

## Public starter checks

After approval, install Chromium with `npm run e2e:install` if needed. Run a single approved template command from the maintainer checkout. The public-template check downloads the remote starter and installs dependencies. Keep the local package and the published package distinct when reporting results.

The pnpm variant runs pnpm 10 through `npm exec --package=pnpm@10`; no global pnpm installation is required. Both variants create a new project with the README's npm template command, then use their chosen package manager. The `dev` and `preview` servers use ports 4381 (npm) and 4382 (pnpm); do not run two instances of the same variant simultaneously. The existing E2E suite owns port 4321 and refuses to reuse an unrelated server. Plain `npm run dev` also defaults to 4321; stop a development server using that port before E2E, or start development on another port with `npm run dev -- --port 4323`.

The article checks exercise the default language list, `ANGLEFEINT_LOCALES` and explicit `--locales`. The test sets the variable in the child process environment so it works on Windows too. An explicit language list takes precedence. Page theme examples are alternatives. Duplicate page creation must fail and preserve the original file.

## Consumer command coverage

- Template creation and dependency installation, including a fresh npm package rather than a workspace link.
- `new-post` help, configured languages, explicit languages, environment languages and their precedence; existing content is preserved.
- `new-page` help, all five themes and a nested route; duplicate files, invalid slugs and invalid themes are rejected.
- Installed CLI entry points through npm exec (the underlying execution path used by npx).
- Compatible package update and reinstall preserve site configuration and article content. This tests the current starter's version range, not migration from an arbitrary historical starter.

The command list is maintained explicitly rather than blindly executing prose scraped from README. Review changes to the eight READMEs and tutorials against this list; a script-coverage assertion alone cannot prove that every documented command variant is covered.

Run the starter's `check` command once for the initial project. Both `check` and `doctor` invoke the same CLI, which checks types and builds. The template check builds again after customization. It records the scripts actually executed.

The temporary project is first tested with defaults. Search must return current-language results at desktop and mobile widths; article TOC and copy controls must render, and music must be absent. The local main E2E suite separately exercises copying, image-preview dismissal, search retry/backdrop handling, tag navigation and other interactions.

Next, the consumer test changes site title/author/URL, homepage introduction, enabled languages and a language label, home/article page sizes, About, search, tags, TOC, social images, Red Queen and music settings. It asserts a representative set of their outputs: two menu languages, custom label/hero, one home article, paginated blog output, omitted About/disabled-language/tag/search routes, absent article TOC and `.env` domain in generated metadata/feed/sitemap. The installed build matrix provides additional disabled social-image and custom-image checks.

Music uses a generated silent WAV in the temporary project. Chromium verifies no audio request before Play, real playback status after Play, pause and mobile collapse/expand. This does not test every audio format or remote audio provider. No sample music is added to the published template.

Giscus account setup, real comment submission, platform deployment and human assessment of visual attractiveness remain separate manual checks. Chromium is the only browser currently covered; passing it is not evidence for Safari or Firefox. No test changes signature effects to make assertions pass.

## Evidence and cleanup

Creation uses `--no-ai` to preserve the template's shared `AGENTS.md` and tool entries. Current create-astro otherwise replaces the root guide with generic Astro instructions; README and tutorial creation commands use the same flag. This skips the creator's generated instructions, while retaining the template's AI guidance.

`check:template` writes per-command logs, `report.json`, screenshots and a failure trace to `acceptance-results/template-<manager>-<timestamp>/`. This directory is separate from Playwright's `test-results/`, which Playwright clears at startup. Reports include actual Node/package versions, executed scripts, expected rejections, HTTP routes and overall success.

Successful temporary projects are removed after test servers stop. Failed projects are retained for diagnosis, with the path printed and recorded; remove only that exact verified temporary directory after investigating. Reports remain in the ignored evidence directory. `e2e` retains traces and screenshots on failure, even without retries.

## GitHub Linux runner

`.github/workflows/template-acceptance.yml` provides a **manual** `workflow_dispatch` workflow. Once committed to GitHub's default branch, use Actions → Template acceptance → Run workflow. It has no push/deployment trigger and only read access to repository contents.

The manual Linux workflow runs local smoke and search checks with one worker and the separate music check on the npm job. Both jobs check the public template.
