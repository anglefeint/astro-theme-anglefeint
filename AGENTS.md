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
| DL Data official topics and local topics     | `@anglefeint/astro-theme/data/*.json` and `src/settings/dl-data/*.json`    |
| Languages, homepage and About copy           | `src/settings/locales/index.ts` and `<locale>.json`                        |
| Unified entry                                | `src/site.config.ts`                                                       |
| Articles                                     | `src/content/blog/<locale>/<slug>.md` or `.mdx`                            |
| Article-relative images                      | Beside the article                                                         |
| Public images, icons and audio               | `public/`; URLs omit `public`, e.g. `/music/song.mp3`                      |
| New custom pages                             | `npm run new-page -- projects --theme cyber`, then edit the generated page |

Keep configuration imports/exports. The entry assembles user-owned settings modules. Edit the existing object in the matching module instead of declaring duplicate keys in the entry. Resolve defaults only once through defineThemeConfig at the entry; never import that entry back into settings modules. Arrays replace earlier arrays: preserve entries when adding tracks or links. Inspect `.env` and hosting overrides when site identity behaves differently from the file.

Builds generate llms indexes and article Markdown automatically. Do not add a conflicting public/llms.txt placeholder.

The theme package owns standard routes, configuration defaults/types, i18n, effects and build integrations. Do not copy those implementations into this project or edit node_modules. Use src/site.config.ts and its personal src/settings modules, custom CSS and new custom pages for personal changes. Keep custom pages clear of the reserved routes for Home, Help, Blog, Tags, About, DL Data, Decoder, RSS, terminal JSON and `/robots.txt`. Enabling Fragments also reserves its feed, detail and JSON routes. Public configuration comes from @anglefeint/astro-theme/config.

After building, use `npx astro-theme doctor ai --json` for local AI discovery diagnostics. Only use `--live` when the owner explicitly requests a live check. Deploy the complete output, including `_headers`.

## Upgrades

Save work and stop local servers. Preserve the project's package manager, lockfile and custom scripts. Preview with `npm run upgrade -- --check` or the equivalent command for that manager. Explain the applicable actions from the CLI in the owner's language. Apply only authorized changes. An upgrade does not authorize optional imports.

If interrupted, save recent edits and preview recovery with `npx @anglefeint/astro-theme@latest upgrade --recover`. Review the backup before confirming. Never deploy a partial build.

## Site search

The header, DL Data terminal and WebMCP `search_site` use one language-specific Pagefind index. Configure `theme.search.enabled` and `theme.search.sources` (`articles`, `fragments`, `dlData`). Each defaults to true. Respect post-level `search: false`. Run `npm run build` to refresh the index used by dev and preview. Search settings do not restrict public access.

## WebMCP and ARD

Explain the two independent options in the owner's language. An upgrade preserves the existing settings. New starters enable both, omitted fields stay off. To opt in, edit the existing `site` object in `src/settings/site.ts` or the inline `src/site.config.ts`. Set `webMcp: { enabled: true }` for public tools in supported browsers and `ard: { enabled: true }` for discovery. Preserve the owner's choices and other fields. Build and preview locally to verify. Check `/.well-known/ard.json` and its links to `_agents/<module>/SKILL.md`. Deploy the full output, including dot directories. Do not edit generated guides.

## Content and languages

- Run `npm run new-post -- my-post` for all enabled languages by default. For a requested language, use `npm run new-post -- my-post --locales en` with its locale code. For articles and Fragments, explicit `--locales` takes precedence over `ANGLEFEINT_LOCALES`, which overrides the enabled language list. Translate the generated files separately.
- Required article frontmatter: `title`, `description`, `pubDate`. Slugs use lowercase letters, numbers and hyphens. Matching translations use the same slug.
- Register languages in src/settings/locales/index.ts in menu order. Remove a key to unpublish it without deleting the translation or content. Keep the default registered. Edit the local JSON files. Missing fields use theme defaults. --locales only selects scaffold output.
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

Read `src/content/blog/en/starter-guide-5-fragments.md` (or its localized version). This optional feature and its popup comments default off. User Markdown belongs in `src/content/fragments/<locale>/`. Preserve stable frontmatter IDs and all user files. Use `npm run new-fragment` for all enabled languages by default or `npm run new-fragment -- --locales en,zh-hant` for English and Traditional Chinese. Older starters without that script can use `npx @anglefeint/astro-theme@latest new-fragment`. Files created together share one ID and timestamp. Each new invocation creates another Fragment. Enable through existing `theme.fragments`. Keep standard routes in the package. Comment mapping is independent of article comments. Rebuild and redeploy after changes.
