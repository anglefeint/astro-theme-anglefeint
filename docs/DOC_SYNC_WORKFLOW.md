# Document sync

[繁體中文](../translations/docs/DOC_SYNC_WORKFLOW.zh-Hant.md)

## Execution chain

1. Review the diff, including deletions and both paths of renames. Trace the affected command, setting or route from its implementation to its consumers. Start with the [architecture map](ARCHITECTURE.md).
2. Run `npm run suggest:docs` or reuse the same release preparation report. For a focused review, supply paths or a literal name such as `npm run suggest:docs -- --term blogPageSize`. Search old names too. A report cannot detect every behavioral change.
3. Edit the guide that owns the decision. Remove retired instructions and examples. Keep the README for setup, tutorials for tasks and references for constraints. Point to code for changing defaults. Check existing translations and [Starter sources](../scripts/starter-manifest.mjs) when user instructions change.
4. Run `npm run check:docs` for local guide links and README commands. Verify affected examples against code and use [validation policy](VALIDATION_POLICY.md) for other checks. Report changes and gaps briefly.

## Inputs and history

The default input is the working tree including untracked paths. For committed work supply paths from a reviewed range or `--files-from <file>` with a JSON string array. An empty array selects nothing. Use `--json` for the complete list. Working-tree reviews also look for camelCase keys on changed settings lines and map Starter templates to their destinations. Terminal output groups tutorial translations. Matches are literal references in current guides and shipped tutorials. Review corresponding translations together. History stays in Git and [release notes](releases/README.md). Completed plans and audits need no routine updates.

## Upgrade notes

Add a [migration](../packages/theme/migrations.json) only for an owner action, check or choice. Put package manager operations in `details`. Distinguish previews from changes requiring approval. Set an exclusive `until` when a newer instruction replaces one. Check adjacent and skipped upgrades in [upgrade tests](../tests/integration-upgrade.test.mjs). Follow [release handoff](RELEASE_TOOLS.md#source-handoff-and-announcement-execution) for evidence and timing.
