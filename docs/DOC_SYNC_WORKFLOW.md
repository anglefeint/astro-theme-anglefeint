---
doc_id: doc_sync_workflow
doc_role: internal-guide
doc_purpose: Metadata-driven algorithm for deciding which repository documents must be updated after code or workflow changes.
doc_scope:
  - doc-sync
  - docs
  - workflow
  - validation
update_triggers:
  - docs-workflow-change
  - doc-process-change
  - workflow-change
source_of_truth: true
audience:
  - agent
  - maintainer
depends_on:
  - docs/DOC_METADATA_SPEC.md
  - docs/AI_WORKFLOW.md
machine_summary: Deterministic doc-sync procedure based on markdown metadata, dependency graph traversal, and minimal sufficient validation.
---

# Doc Sync Workflow (Metadata-Driven, Fully Dynamic)

Use this workflow when code/config/theme behavior changes and docs must be synchronized.

## Core Rule

This workflow defines the update algorithm, not the metadata schema itself.

- Responsibilities are defined inside each markdown file's own metadata.
- The canonical metadata schema is defined in `docs/DOC_METADATA_SPEC.md`.
- The workflow must never hardcode which specific docs are "always updated."
- Decision chain: discover -> read metadata -> compare against current code changes -> update or skip per file.

Implemented code is the authority for current feature behavior. Read the implementation, configuration defaults, callers and tests before rewriting its explanation. When prose disagrees with the implementation, correct the prose; do not change working code just to match old documentation. Record suspected code defects separately. `source_of_truth: true` identifies the canonical document within its documentation scope; it does not give prose precedence over code.

`suggest:docs` suggests review candidates from file paths and metadata. It does not read implementation semantics, generate documentation or prove that prose is accurate. `check:docs` validates metadata and explicitly encoded repository policies, not code/document agreement. Both can pass while a feature description is stale.

## Metadata Source

Use `docs/DOC_METADATA_SPEC.md` as the canonical metadata specification.

This workflow consumes that metadata; it does not redefine the schema.

## Metadata Contract

Maintained technical markdown should self-describe with one of these metadata sources:

1. top-level frontmatter
2. approved sidecar metadata file for public-facing markdown

Sidecar metadata is an exception mechanism for README-like documents that must stay clean in GitHub or npm surfaces.

Example frontmatter:

```yaml
---
doc_id: readme_en
doc_role: user-guide
doc_purpose: End-user setup and usage guide
doc_scope: [setup, commands, config]
update_triggers: [command-change, config-change]
source_of_truth: true
depends_on: [docs/ARCHITECTURE.md]
sync_targets: [README.zh-CN.md, README.ja.md, README.es.md, README.ko.md]
---
```

Example sidecar:

```yaml
doc_id: readme_en
doc_role: user-guide
doc_purpose: End-user setup and usage guide
doc_scope:
  - setup
  - commands
  - config
update_triggers:
  - command-change
  - config-change
source_of_truth: true
depends_on:
  - docs/ARCHITECTURE.md
sync_targets:
  - README.zh-CN.md
  - README.ja.md
  - README.es.md
  - README.ko.md
```

Minimum required keys:

- `doc_id`
- `doc_role`
- `doc_scope` (array)
- `update_triggers` (array)

Recommended keys:

- `doc_purpose`
- `source_of_truth`
- `depends_on`
- `sync_targets`

Fallback when `doc_purpose` is missing:

- Infer from first heading + first non-empty paragraph.
- Optional comment fallback allowed:
  - `<!-- doc_purpose: ... -->`

## Exclusions (by pattern, not by fixed filename list)

Both commands use `scripts/doc-discovery.mjs` for directory traversal, frontmatter and eligible README sidecars. Invalid array fields appear in the suggestion report under `metadataErrors` and fail the metadata check. Other documents remain available for routing.

Documentation discovery skips `node_modules` directories at every depth, including nested workspace dependencies. Dependency READMEs are not repository-owned documentation.

Both `suggest:docs` and `check:docs` also skip the repository-root `acceptance-results/` tree. It contains local acceptance reports, logs and release drafts; keep those artifacts for traceability without treating them as maintained documentation. This is an explicit directory exclusion, not general `.gitignore` support.

Exclude these from strict metadata enforcement unless explicitly requested:

- content markdown used as data (`src/content/blog/`, `src/content/fragments/` and `src/content/dl-data/`)
- asset helper markdown (for example image folder readmes)
- tool-owned workflow prompt markdown that is not a canonical repository doc

Instructional blog articles are still user-facing documentation even when the content schema excludes them from metadata enforcement. For configuration/install/upgrade guidance, inventory every publication surface: demo articles, distribution-template overrides and README translations. Follow the starter manifest to the actual source and generated destination; changing one surface is not evidence that the others are current. Maintainer-authored tutorials on the public demo must track implemented behavior too. This does not authorize overwriting personal consumer articles during upgrades.

## Trigger

Run this workflow whenever repository changes may alter documentation truth:

- naming/classes/selectors/scripts
- architecture/layout/components
- commands/CLI/install/upgrade
- config surface
- routing/i18n/SEO
- deployment/packaging/release

## Execution Chain

For package releases, decide whether existing users need a migration, an optional feature, a changed command or an important new default explained. Add only those notes under the first applicable version in `packages/theme/migrations.json` → `releases`. Use a title and a concise summary. Add ordered `details` lines for complete, copyable commands, configuration locations, previews and follow-up steps when needed. Use `@anglefeint/astro-theme@{version}` for the resolved target. Keep prerequisites separate from optional actions. Check the output in `tests/integration-upgrade.test.mjs`. A release may have no entry.

1. Start with the repository helper (release preparation may collect this output once through `release:flow prepare` alongside scope and virtual starter checks):
   - `npm run suggest:docs`
   - optional explicit paths:
     - `npm run suggest:docs -- src/site.config.ts docs/ARCHITECTURE.md`
   - For large explicit sets, `npm run suggest:docs -- --files-from acceptance-results/doc-inputs.json` reads a JSON string array without shell-length limits; an explicit empty array stays empty. Release preparation writes this input file and collects the output automatically.
   - Default input is the current Git working tree. `scripts/git-status.mjs` shares NUL-delimited status parsing with release preparation. It lists individual untracked files and keeps destination and source paths for renames and copies. Literal arrows, newlines and non-ASCII names remain part of the filename. For already committed work, inspect a deliberately chosen commit range and pass its changed paths explicitly. A clean worktree does not mean historical changes have been documented.
2. The helper will:
   - discover maintained markdown files
   - read metadata from frontmatter or approved sidecars
   - infer likely change domains from the changed file set
   - compute direct-hit docs from `doc_scope` / `update_triggers`
   - propagate dependent docs via `depends_on` / `sync_targets`
3. Use the suggested direct-hit and propagated docs as the review set. Broad domains may select every maintained document; a match is not an instruction to rewrite it.
4. Traverse each affected feature from user input/configuration through schema/adapter, route or build hook, component/script/style, generated output and relevant tests. Record concrete source paths and the observed behavior, including defaults, disabled/empty states and package-versus-starter ownership.
   - For dependency changes, trace both the original and replacement call sites and verify their public API status against the supported package's declarations/documentation. Distinguish our integration edits from dependency-source modifications. Keep internal implementation analysis out of end-user setup steps unless the user must act on it.
5. Compare those observations with the candidate documents. Update the responsible guide, architecture/visual reference and any public translations whose claims changed. Separate shipped features, proposals and release-time evidence. Keep historical release notes historical; do not rewrite an old release to describe today's code. Record why reviewed documents need no change.
6. Maintain a code-to-document map in the relevant architecture/project reference, with paths to the implementation and existing checks. Prefer extending existing references over creating a second implementation manual. For a broad retrospective audit, record the reviewed source revision/range and dispositions in a dated audit record.
7. Validate:
   - `npm run check:docs`
   - check added source/document links and compare examples against actual configuration/types/commands
   - docs-only corrections do not require runtime changes or a fresh build; run broader checks when behavior or executable commands were also modified, as defined in `docs/AI_WORKFLOW.md`
   - distinguish newly run checks from evidence reused from an earlier release
   - for release administration, prepare changes/compatibility/check-plan prose before source freeze; changing final refs/timings belong in the GitHub Release and ignored receipts. Prefer the [source handoff and announcement flows](RELEASE_TOOLS.md#source-handoff-and-announcement-execution): select checks once, retain normal hooks, and compose announcement mutations/readback from reviewed closeout notes. The [closeout prepare/verify helper](RELEASE_TOOLS.md#batched-stable-release-closeout) remains read-only. Make one tracked closeout batch only when substantive corrections or intentionally maintained ledger facts require it. Do not repeatedly commit a report of its own deployment or edit tracked prose between checks and commit merely to log passes. Receipts never skip validation; missing legacy timing is unknown, not zero or inferred waiting.
8. Report:
   - changed files used as input
   - direct-hit docs
   - propagated docs
   - skipped docs
   - metadata errors, if any
   - validation result
   - code/document mismatches corrected and any remaining uncertainty

### Reviewing committed changes in PowerShell

Choose the last reviewed source commit as the baseline; do not blindly use only the last commit (which may contain release notes alone):

```powershell
$docBaseline = '<last-reviewed-commit>'
$docInputs = @(git diff --name-only "$docBaseline..HEAD")
if ($LASTEXITCODE -ne 0) { throw 'Cannot resolve documentation review baseline' }
if ($docInputs.Count -gt 0) {
  npm run suggest:docs -- @docInputs
}
```

Review `git log` as well when an addition and later removal cancel out in the net diff. Removed experiments must not remain listed as current capabilities. Runtime facts belong in current references; exact package versions, publication commits and per-release test results belong in `docs/releases/` and should be linked instead of repeatedly copied into living overviews.

## Reusable Commands

These are capabilities, not a cumulative checklist. Select independent technical checks under [Validation policy](VALIDATION_POLICY.md). Browser/demo/Cloudflare activities require the specified user confirmation; documentation edits alone do not call for builds.

```bash
rg --files -g '*.md'
```

```bash
npm run suggest:docs
```

```bash
npm run check:docs
```

```bash
npm run release:tools -- list
```

```bash
npm run build
```
