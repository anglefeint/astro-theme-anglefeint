---
doc_id: starter_agent_guide
doc_role: user-guide
doc_purpose: Instructions for AI assistants working on this personal blog.
doc_scope: [agent-guidance, setup, commands, config]
update_triggers: [workflow-change, command-change, config-change]
source_of_truth: true
depends_on: [README.md]
sync_targets: [CLAUDE.md, .cursor/rules/00-repo.mdc]
---

# Working on this blog

This is a personal blog built from the Anglefeint starter. Help its owner configure the site, write content and customize pages. Follow the owner's requests, preserve their existing work, and reply in their language.

## Start here

Read [README.md](README.md) or the owner's language version, then inspect `package.json` and the existing `src/site.config.ts` and its imports from `src/settings/`. Read only the tutorial needed for the task:

- [Setup and deployment](src/content/blog/en/starter-guide-1-configure-your-site.md)
- [Writing and content](src/content/blog/en/starter-guide-2-languages-and-routing.md)
- [Optional features](src/content/blog/en/starter-guide-3-comments-about-and-theme-toggles.md)

The same guides exist under `src/content/blog/<locale>/`. Actual local configuration and code determine behavior; examples should be merged into the existing configuration.

## Where to work

| Task                                         | Location                                                                   |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| Site name, domain, author, SEO and analytics | `src/settings/site.ts`                                                     |
| Feature switches, footer and comments        | `src/settings/theme.ts`                                                    |
| Social links, playlist and DL Data           | `src/settings/social.ts`, `music.ts`, `dl-data.ts`                         |
| DL Data topics, translations and relations   | `src/settings/dl-data/*.json`                                              |
| Languages, homepage and About copy           | `src/settings/locales/index.ts` and `<locale>.ts`                          |
| Unified entry; older single-file setups      | `src/site.config.ts`                                                       |
| Articles                                     | `src/content/blog/<locale>/<slug>.md` or `.mdx`                            |
| Article-relative images                      | Beside the article                                                         |
| Public images, icons and audio               | `public/`; URLs omit `public`, e.g. `/music/song.mp3`                      |
| New custom pages                             | `npm run new-page -- projects --theme cyber`, then edit the generated page |

Keep configuration imports/exports. Inspect the entry before editing: new starters assemble user-owned settings modules; older single-file configurations remain valid. Edit the existing object in the matching module instead of declaring duplicate keys in the entry. Resolve defaults only once through defineThemeConfig at the entry; never import that entry back into settings modules. Arrays replace earlier arrays: preserve entries when adding tracks or links. Inspect `.env` and hosting overrides when site identity behaves differently from the file.

Builds generate llms indexes and article Markdown automatically. Do not add a conflicting public/llms.txt placeholder.

The theme package owns standard routes, configuration defaults/types, i18n, effects and build integrations. Do not copy those implementations into this project or edit node_modules. Use src/site.config.ts and its personal src/settings modules, custom CSS and new custom pages for personal changes. Standard Home, Blog, Tags, About, Decoder, RSS and terminal paths are reserved; choose other paths for custom pages. Public configuration comes from @anglefeint/astro-theme/config.

For 0.48.2 or later, inspect built files locally with `npx @anglefeint/astro-theme@0.48.2 doctor ai --json`. Add `--full` for all indexed documents. Only add `--live` if the owner requests a deployed-site check. Report static WebMCP checks separately from tool execution or actual search indexing. Deploy the generated `_headers` with the site.

When upgrading, read the version notes in the CLI output and summarize relevant choices in the owner's language. From 0.44.1, consult `node_modules/@anglefeint/astro-theme/migrations.json` and the adjacent README if you missed the output. Use `npm run upgrade -- --check` for a read-only check. The guide selects notes by version alone. Check the owner’s settings before recommending changes. An upgrade request alone does not authorize optional changes.

- `npx @anglefeint/astro-theme@latest config split --dry-run` previews moving supported inline settings into `src/settings/`. Keeping a single file is supported.
- `npx @anglefeint/astro-theme@latest data init --dry-run` previews four editable DL Data topics. It does not require config split. Preserve personal DL Data files and stop on legacy content conflicts.

Prefer the exact version printed by the CLI. Review previews with the owner before applying either command without `--dry-run`. Retain backups.

Preserve the manager and matching lockfile. For standalone schema-1 projects with the 0.47.0 upgrader, preview using `npm run upgrade -- --check`, `pnpm run upgrade --check`, `yarn run upgrade --check` (Classic or Yarn 4 node_modules) or `bun run upgrade --check` (bun.lock, Node runtime). Apply with the same manager's `run upgrade` after approval. Existing npx scripts remain valid. Keep user scripts, content and configuration intact. Avoid mixing locks or converting projects. For pre-0.27 copies migrate to a fresh starter.

If interrupted, stop all installers. Save recent changes and preview using `npx @anglefeint/astro-theme@latest upgrade --recover`. Review the dependency backup and ask before using its confirmation command. Never deploy partial dist. Run the project's doctor after recovery.

## Site search

The header, DL Data terminal and WebMCP `search_site` use one language-specific Pagefind index. Configure `theme.search.enabled` and `theme.search.sources` (`articles`, `fragments`, `dlData`). Each defaults to true. Respect post-level `search: false`. Run `npm run build` to refresh the index used by dev and preview. Search settings do not restrict public access.

## WebMCP and ARD (0.45.0+)

Explain the two independent options in the owner's language. An upgrade preserves the existing settings. New starters enable both, omitted fields stay off. To opt in, edit the existing `site` object in `src/settings/site.ts` or the inline `src/site.config.ts`. Set `webMcp: { enabled: true }` for public tools in supported browsers and `ard: { enabled: true }` for discovery. Preserve the owner's choices and other fields. Build and preview locally to verify. Check `/.well-known/ard.json` and its links to `_agents/<module>/SKILL.md`. Deploy the full output, including dot directories. Do not edit generated guides.

## Content and languages

- Create one article with `npm run new-post -- my-post --locales en` (use the requested locale). Without `--locales`, it creates skeletons for all enabled languages, not translations.
- Required article frontmatter: `title`, `description`, `pubDate`. Slugs use lowercase letters, numbers and hyphens. Matching translations use the same slug.
- Omitted locale settings inherit defaults. Disable unwanted languages with `meta.enabled: false`; keep the default locale enabled. `--locales` does not enable languages.
- There is no draft or future-date publication filter. Keep unfinished articles outside `src/content/blog/`.
- The default homepage prefix setting only changes the homepage; article routes remain `/<locale>/blog/<slug>/`.
- Add music the owner is permitted to use and preserve required attribution. The starter includes no demo recordings.

## Validate and finish

Use the package manager already chosen by the owner; README gives npm and pnpm commands. From the project root:

- `npm run dev` for local editing. Search requires a built preview.
- `npm run check:no-build` for a quick Astro type check.
- `npm run doctor` before delivery: it includes checks and a build. Then `npm run preview` and verify the changed pages. Do not repeat `check` and `build` after a successful `doctor` without a reason.
- Do not recreate generated adapters: this starter uses package-owned runtime modules.

For a custom page, available themes are `base`, `ai`, `cyber`, `hacker`, `matrix`; creation does not add a navigation item or translate its body. Preserve the four page atmospheres, accessibility, reduced motion and mobile usability when changing visuals.

Report what changed, what was verified and any remaining limitations. Local preview does not publish the site. Follow the owner's deployment instructions; this blog does not need the upstream theme's npm publishing or starter synchronization workflow.

## Post and Fragment sharing images

When the owner asks for a body image, add it in Markdown and preserve any existing `ogImage`. Leave automatic sharing cards in place unless the owner requests a custom sharing image. Keep `heroImage` separate. For a custom card, set `ogImage` in the entry's frontmatter. Use the local original without resizing it. The theme builds a separate 1200×630 JPEG, aiming for 500 KB or less, and fills any extra space with a blurred background. Keep important details near the center for platforms that crop previews.

After building, check the detail page's `og:image`, `twitter:image`, dimensions and type. Use the Fragment detail URL, since a list URL with `#ID` shares the list card. Remote HTTPS images are not fetched during the build. Verify their availability separately.

## Fragments

Read `src/content/blog/en/starter-guide-5-fragments.md` (or its localized version). This optional feature and its popup comments default off. User Markdown belongs in `src/content/fragments/<locale>/`; preserve stable frontmatter IDs and all user files. Use `npx @anglefeint/astro-theme@latest new-fragment` to create skeletons for all enabled project languages by default; `--locales en,zh` selects specific languages. Files created together share one ID and timestamp; content is not translated automatically. New starters also offer `npm run new-fragment`. Enable through existing `theme.fragments`; do not copy standard routes into this project. Comment mapping is independent of article comments. Rebuild/redeploy after changes.
