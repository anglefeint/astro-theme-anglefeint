# AI workflow

Start with [AGENTS.md](../AGENTS.md). Read the nearest relevant code and guide. Reuse existing commands and preserve unrelated work.

## Implementation

- Develop on the source side of `main` → `starter`. The [manifest](../scripts/starter-manifest.mjs) maps source files and template overrides to the generated branch. Fix distribution failures in the source.
- Trace configuration through [package wiring](ARCHITECTURE.md) to user-visible behavior. Check enabled and disabled states, locale fallbacks, SEO and user file ownership where affected.
- For a complex change, agree on intended behavior and user risks before coding. Keep plans temporary. Preserve lasting decisions and constraints in the relevant guide.
- Review the diff for things the change made unnecessary. Follow [documentation sync](DOC_SYNC_WORKFLOW.md) before handoff.

## Dependency integration boundaries

Use documented public APIs. Inspect upstream code read-only for diagnosis. Keep mapping, lifecycle and file ownership at the integration boundary. Never patch dependencies, modify installed code, monkey-patch internals or fork a vendor copy to work around an issue. Verify changes against supported declarations and the public interface. Protect meaningful integration risks with focused tests.

## Local visual feedback and consent

Use the [validation policy](VALIDATION_POLICY.md) to select checks, manage a local dev server for UI work and obtain consent for exceptions. Choose the smallest evidence that covers the actual risk. Keep Astro and Vite cache directories private to each temporary build when symlinking dependencies. Report what was run, what remains unverified and any failure.

## Release decision

Follow the [maintainer release decision](MAINTAINER_WORKFLOW.md#release-decision-gate) and [tool catalog](RELEASE_TOOLS.md). Package runtime, exports, schema or CLI changes require a new package version for delivery. A guide or Starter-only change can be delivered independently when the published package already supports it.

For an authorized release, follow the [source handoff](RELEASE_TOOLS.md#source-handoff-and-announcement-execution) and [package sequence](PACKAGE_RELEASE.md). Preserve normal hooks, audits and explicit staging. Verify the exact download and tag before Starter delivery. If the registry accepts an upload but verification fails, retry verification only. Use `npm run release:starter` for distribution. Check the final source, tag and GitHub Release identities before reporting completion.
