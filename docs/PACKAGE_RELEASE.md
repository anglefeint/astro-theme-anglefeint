# Package Release Runbook

## Package

- Name: `@anglefeint/astro-theme`
- Latest version: check npm registry before release (`npm view @anglefeint/astro-theme version`)
- Optional prerelease tag example: `alpha`; query npm dist-tags to inspect actual registry state

See [Validation policy](VALIDATION_POLICY.md) for independent technical selection and explicit user consent. Package publication does not require Cloudflare or demo acceptance.

## 1) Prepare release state

Before publishing, bump the workspace package version first. `npm run release:tools -- run npm-upload` does not auto-increment the package version.

Prepare release note state in the same release-prep change:

- create `docs/releases/<version>.md` for new versions
- if backfilling older release history, update the grouped files under `docs/releases/`
- update `CHANGELOG.md` so the published version is represented in the summary layer
- review whether the release needs an entry in `packages/theme/migrations.json` using the [documentation workflow](DOC_SYNC_WORKFLOW.md#execution-chain). Check adjacent and skipped versions, including the exact target-pinned commands. Leave routine fixes out.

Stable patch example:

```bash
npm version patch --workspace @anglefeint/astro-theme --no-git-tag-version
git add packages/theme/package.json package-lock.json
git commit -m "chore(release): bump @anglefeint/astro-theme to <version>"
git push origin main
```

Before staging, use the [preparation bundle and early static check](RELEASE_TOOLS.md#source-handoff-and-announcement-execution) to collect scope, version/docs, commit message and selected checks. Review the actual diff; the bundle neither grants approval nor skips source validation. Starter delivery runs its unchanged audit/doctor contract in an isolated temporary worktree, not in the active main checkout.

## 2) Pre-release checks

Use [Release tools](RELEASE_TOOLS.md) to choose independent checks for the actual change. Preview their combination with npm-upload, then execute the selected technical tools and publication mechanics. The planner does not pull in full source checks or an installed matrix automatically.

On 2026-10-22, the blocking audit stopped 0.20.1 before upload because Vite 8.3.2 was newly flagged. Main/starter now use `^8.3.5` and a refreshed lock; no audit exemption or forced dependency downgrade was introduced. See [0.20.1](releases/0.20.1.md) for the actual execution and patched-version references.

The npm release entry uses the shared maintainer session for serial execution, stage timing and log summaries; see [reporting and recovery](MAINTAINER_WORKFLOW.md#serial-execution-and-reporting). The runner retains serial execution, blocking audit, fresh npm cache and a single upload; full source checks and installation levels are explicitly selected. All npm publish output stays on the terminal to preserve authentication behavior. Do not run release, starter sync or push checks concurrently.

The maintainer root declares Wrangler `^4.151.1`; the current lock resolves Wrangler `4.171.0`, Miniflare `5.20261201.0-beta` and patched `sharp@0.35.5`. The 0.38.0 preparation also refreshes compatible main-lock resolutions to cross-spawn 7.1.2, fast-xml-parser 5.12.1, minimatch 11.0.10 and ws 8.23.1 after the blocking audit found newer advisories; no direct dependency ranges, overrides or vendor code change. The earlier scoped override was removed on 2026-10-18 after Cloudflare's clean install rejected missing Sharp 0.35.4 optional entries, despite local npm 11.11.0 accepting the previous lockfile. At that 2026-10-18 repair, fresh `npm ci`, the real Miniflare Images binding and dependency audit passed; those historical results do not establish checks for later lockfile refreshes. The previous override protected against [GHSA-wq5f-xc86-pv6w](https://github.com/advisories/GHSA-wq5f-xc86-pv6w); do not restore vulnerable Sharp to satisfy an old lockfile or use `npm audit fix --force` to downgrade Wrangler. This is maintainer tooling only; starter does not include Wrangler.

Dependency audits are blocking for each environment actually validated: main at npm delivery, isolated starter when selected, and delivered starter during sync. All findings/registry errors block that operation. The historical audit exception remains retired. Independent install/build evidence is selected for actual package changes rather than implicitly repeating a full matrix.

The npm tool implementation in `scripts/npm-release-tools.mjs` does not verify the Git branch, worktree cleanliness, pushed source SHA or selected technical evidence. Inspect these workflow requirements before running it; CI/hosting/browser checks are not default requirements. It publishes from the current `packages/theme` directory, not from a Git tag or the separately generated root tarball.

Prepare implementation, responsible docs and release notes before freezing the source. Execute selected technical checks once and npm mechanics once. Routine full dry-runs, full source aggregates and the installed matrix are not prerequisites; see the consent policy for exceptional broad checks.

Include implementation, tests, changelog and release notes in the release-prep commit, not just the two version files in the example. Validate and push `main` before publishing; account for known push side effects without performing provider login/settings/deployment polling as routine work.

Demo regression belongs to the user. Do not inspect Cloudflare accounts, wait for builds, enumerate public articles/tutorials or exercise real Giscus by default. Any proposed agent exception needs reasons, exact scope and expected cost, followed by explicit confirmation. A technically verified package can complete independently of demo acceptance.

```bash
npm run release:tools -- run npm-upload
```

Preview a tagged dry run with `npm run release:tools -- plan npm-upload --tag alpha --dry-run`. Replace `plan` with `run` to execute it. Registry version checks, audit and packing still run. Dry runs skip authentication and real upload and simulate publication.

### Temporary static-cache advisory review (2026-10-03)

The maintainer authorized impact-based release after reviewing [GHSA-ch52-4w7c-c8xp](https://github.com/advisories/GHSA-ch52-4w7c-c8xp). `http-cache-semantics@4.2.0` remains affected upstream; no patched release was available during this review. This is risk acceptance for the current static template, not a vulnerability fix or a blanket exemption for Astro consumers.

At the time of that review, Astro 7.3.5 was the only installed consumer. Its `dist/assets/build/remote.js` constructs requests for build-time remote images and calls `storable()` / `timeToLive()`. It does not call the vulnerable `satisfiesWithoutRevalidation()` method or forward visitor `max-stale` headers. The reviewed Astro config generates static output without a server adapter; the Cloudflare config serves `dist` assets. We found no shared personalized-response cache path in this template.

This was a historical, narrowly scoped exception for Astro 7.3.5 / cache library 4.2.0, guarded by source/config fingerprints and an expiry. It is no longer accepted by the audit helper.

On 2026-10-04, main was updated to cache library 4.3.0 and raw npm audit reported zero vulnerabilities. The [maintainer disputes the original report](https://github.com/kornelski/http-cache-semantics/issues/56#issuecomment-5975759591); the advisory still listed no patched version when reviewed. Version 4.3.0 includes a [separate Vary-matching fix for CVE-2026-93750](https://github.com/kornelski/http-cache-semantics/commit/9fb520be70eff3ff502fe965d9c3265ca2c64e26). Audit clearance is not evidence that the disputed advisory was fixed. No theme package version bump is required for this main lockfile/maintainer-gate update; the 0.9.1 starter already uses 4.3.0.

## 3) Publish alpha/beta

```bash
npm run release:tools -- run npm-upload --tag alpha
```

## 4) Consume in starter/blog project

```bash
npm install @anglefeint/astro-theme@alpha
npm run doctor
```

Doctor includes build/runtime assertions for schema-1 integration starters. This smoke check is separate from release acceptance of all eleven public scripts.

## 5) Upgrade flow for users

From 0.47.0 the Starter launches the latest upgrader with `astro-theme upgrade-latest`. Existing `npx @anglefeint/astro-theme@latest upgrade` scripts remain supported. Standalone schema 1 projects keep their package manager and lockfile. Use `--check` for preflight and `--to` to select a compatible target. See [Upgrading](../UPGRADING.md) for supported managers, recovery limits and migration from pre-0.27 skeletons. Automatic lockfile conversion and cross-schema migration remain unsupported.

Do not treat npm update alone as an old-skeleton migration. Do not announce the local 0.27 preparation as published. After authorized delivery, GitHub Release notes must link the one-time migration, supported automatic-upgrade boundary and actual acceptance evidence. Starter-only maintenance outside shipped runtime continues to follow [its distinct announcement policy](MAINTAINER_WORKFLOW.md#announcing-starter-only-upgrades); no empty npm publication is required for documentation alone.

## 6) Rollback flow

```bash
npm install @anglefeint/astro-theme@<previous-version>
npm run doctor
```

## 7) Stable release

After alpha verification, prepare the stable version and release notes, then select capabilities from [Release tools](RELEASE_TOOLS.md) under the [maintainer dependency/completion constraints](MAINTAINER_WORKFLOW.md#capability-selection-and-completion). Select necessary technical evidence and npm mechanics once. Stop after upload. When asked to continue, after download verification, deliver starter and finish the exact-source tag/GitHub Release. Additional consumer browser acceptance is opt-in with consent. Do not reconstruct nested source/installed checks as additional commands before their containing delivery tool.

## 8) Release Notes Contract

**Mandatory package completion:** after selected technical acceptance and starter delivery, create and read back the GitHub Release as described below. A pushed npm package or Git tag alone is not a completed release.

### Registry availability and recovery

**Phase 1 ends when npm accepts the upload.** Report the version, dist-tag and source SHA from the printed handoff. The source flow also records version and SHA in the “Confirm pushed npm source” stage of the session summary. Check the separate publish stage for acceptance. Leave registry visibility unverified and exit without waiting.

**Phase 2 starts on the owner's request.** Run the printed command once using the recorded source, even if the checkout has moved.

```bash
npm run release:verify -- --version <exact-version> --tag <dist-tag> --source <published-sha>
```

The read-only verifier checks the tag and exact metadata including `gitHead`, then downloads the package with `npm pack --ignore-scripts` and compares name, version, integrity and SHA1. Supply recorded `--integrity` or `--shasum` when available. Each request has a 15-second fetch timeout and zero retries. The temporary download is removed afterward.

If any step fails, report the stage and sanitized reason and stop. Never repeat an accepted upload. Resume only the read-only check when requested. After success, deliver Starter and complete GitHub closeout.

### GitHub closeout

After pushing starter and completing selected technical acceptance:

1. Prepare changes, compatibility/migration guidance and the check plan in the version note before freezing the source. After delivery, record actual source/starter refs, tests and limitations in the GitHub Release and local receipt. The version note can link to that announcement for final identities; a documentation-only closeout commit is not mandatory merely to repeat deployment facts. If substantive corrections or ledger facts need a tracked update, batch them into one commit/push before preparing the final announcement; re-sync starter only when managed public inputs changed. No additional npm release is needed for that prose.
2. For stable releases, run `npm run release:closeout -- prepare --version <version> --source <npm-gitHead> --starter <delivered-starter-sha>`, optionally repeating `--session acceptance-results/<session>/summary.json` for selected timing evidence. It freshly checks pushed/clean main, source version/ancestry, registry metadata and delivered starter package/lock identities, and produces ignored `notes.md`/`receipt.json`. Review the notes. It does not substitute for earlier technical checks, audits, download verification or selected starter drift checks. See [batched closeout](RELEASE_TOOLS.md#batched-stable-release-closeout).
3. For stable releases, preview `npm run release:flow -- announce --receipt <closeout-directory>/receipt.json`, then add `--execute` for the authorized announcement. This rechecks reviewed notes/identities, creates/pushes a missing exact-source tag, creates a missing Release and performs the final readback. It never uploads npm, moves conflicting tags or edits an existing announcement. See [execution boundaries and partial retry](RELEASE_TOOLS.md#source-handoff-and-announcement-execution). The manual path remains: create `v<version>` at the exact npm source, check local/remote tags, push it, then use `gh release create v<version> --verify-tag --title v<version> --notes-file <closeout-directory>/notes.md`. Use `--prerelease` for prereleases and await mutations sequentially.
4. The generated notes use the version note body without YAML frontmatter, normalize relative Markdown links and append observed delivery identities and the public `#starter` template command when missing. Session failures stay visible. GitHub source archives are main source, not the generated starter template. Do not put raw local logs/environment evidence in the announcement.
5. Announcement execution already runs the full readback once. When using manual commands, finish with `npm run release:closeout -- verify --receipt <closeout-directory>/receipt.json`. It freshly reads remote main/starter/tag and the exact published Release body. Source, checksum, lock, draft/body or checkout drift remains blocking. This produces an observational identity receipt, not a reusable test pass or a claim of demo acceptance. Report version, tag/Release URL, source/starter commits, checks actually performed and limitations. Both closeout prepare/verify modes remain read-only; the separate flow owns mutations. The existing npm entry does not create tags or Releases automatically.

Before npm publication, the optional [source handoff](RELEASE_TOOLS.md#source-handoff-and-announcement-execution) connects explicitly selected fresh checks and canonical npm prerequisites to normal commit hooks, starter preflight, main push and a single upload. Choose those checks once inside that flow rather than also repeating them manually. An accepted upload with failed verification still requires read-only recovery, never a second source-flow upload.

Treat release notes as part of the release itself.

- `CHANGELOG.md` is the human-facing summary layer
- `docs/releases/` is the release-notes ledger
- historical gaps may be represented by grouped milestone files
- new package publishes should create one file per version under `docs/releases/`

Minimum entry content for a new release note:

- published version
- source commit or release commit
- user-visible changes
- migration notes
- whether starter sync was required
- validation summary

## Notes

- Starter config is injected via alias `@anglefeint/site-config/*` in `astro.config.mjs` and `tsconfig.json`.
- Starter i18n is injected via alias `@anglefeint/site-i18n/*` in `astro.config.mjs` and `tsconfig.json`.
- Keep release notes explicit about breaking changes and required manual migrations.
- After a successful publish, sync starter so the dependency range and lockfile move together.
- Verify the published version and delivered starter refs. Select further independent technical installation checks when necessary; browser-containing remote-template checks require prior user consent. Clean owned temporary projects after checks.
- If npm succeeds but starter fails, keep the previous remote starter and fix/retry starter without republishing that version.
