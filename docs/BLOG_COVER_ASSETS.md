---
doc_id: blog_cover_assets
doc_role: reference
doc_purpose: Persistent blog covers and Fragment images, automatic build preparation and explicit read-only validation.
doc_scope: [architecture, visual-system, starter-sync, validation]
update_triggers: [architecture-change, script-change, visual-change, package-change]
source_of_truth: true
depends_on:
  [
    packages/theme/src/covers/prepare.mjs,
    packages/theme/src/covers/integration.mjs,
    packages/theme/src/covers/card-tones.mjs,
    packages/theme/src/covers/project.mjs,
    packages/theme/src/covers/fragment-sources.mjs,
    packages/theme/src/covers/fragment-markdown.mjs,
    packages/theme/src/covers/fragment-render.mjs,
    packages/theme/src/covers/responsive.mjs,
    packages/theme/src/utils/blog-cover.ts,
    scripts/starter-manifest.mjs,
  ]
---

# Persistent content image assets

The persistent image format was introduced in 0.36.0; see the [delivery record](releases/0.36.0.md) for actual publication status. It is not included in 0.35.0. No new site-config fields or dependency are added. Blog List, tag archives sharing `BlogCards`, the article's main cover, and local Fragment images use the same persistent store. Homepage avatar GIFs, article-body images, related-card images and unrelated media keep their existing processing.

Normal build/CI doctor preparation requires 0.36.2 or later; see the [delivery record](releases/0.36.2.md). It is not included in 0.36.1. The explicit `prepare-covers --check` and config-sync paths remain read-only. No new setting, dependency or directory is required.

## User-owned inputs and persisted outputs

Existing `heroImage` paths stay valid, including images beside Markdown/MDX posts and in `src/assets/blog/default-covers/`. Users may also keep new originals in `src/assets/blog/covers/originals/` and reference them through ordinary `heroImage` frontmatter. Dropping an image there prepares its variants; it does not create or publish an article, or change the existing new-post default-cover selection. The generator scans both cover pools and local article references, deduplicating shared references across translations. Only referenced variants are copied to the deployed output.

```text
src/assets/blog/covers/
  originals/       # optional originals; existing covers need not move
  generated/      # persisted WebP derivatives, committed to Git
  manifest.json   # source hashes, recipe and output dimensions/hashes
```

Normal dev, `astro build`/`npm run build` and doctor use the same preparation engine, including CI. Valid source/recipe/output hashes reuse existing bytes; missing, stale or corrupted derivatives are regenerated before rendering. Doctor retains its existing Astro check/build/About assertions. `npx @anglefeint/astro-theme prepare-covers` prepares without a server/build; its explicit `--check` and config sync validate without writing. Originals must be present and committed. Committing the generated folder/manifest is recommended for reuse, but missing derivatives no longer prevent a normal build. There is no automatic Git commit and no deployment-cache requirement. Missing originals, invalid image data, escaping paths, malformed manifests and conflicting output bytes still fail.

The CLI follows the standard `src/` and `public/` project layout; the integration uses Astro's configured root/srcDir/publicDir/base. Projects with custom source/public directories or base-prefixed source references should prepare via the configured dev server or normal build. Do not add a second image configuration to site-config or generate replacement originals under public.

## Recipe, validity and lifecycle

The initial recipe generates widths 400/640/800/960/1200 plus a capped source width when needed, never enlarging a small source. It auto-orients raster pixels from EXIF and preserves the original aspect ratio; the uniform 2:1 card frame and object-fit: fill show the complete artwork with intentional non-proportional scaling. WebP quality 80/effort 4 retains the existing encoder-quality target; it is not a claim of lossless resize or compression. Originals are never recompressed or replaced. SVG and multi-frame images remain passthrough originals to avoid rasterizing vectors or flattening animation.

Names include a sanitized basename, source-path hash, original-content hash, recipe hash and width. Identical basenames in different directories cannot collide; content or recipe changes get different URLs. The manifest records SHA-256 of each output. Normal preparation reads hashes and reuses valid variants without touching bytes/mtime; it regenerates only missing/corrupted variants, or the affected source's variants after source/recipe changes. A check never repairs files and does not need the Astro cache. Unreferenced/older generated files are not automatically deleted, and checks ignore obsolete entries not needed by current sources. Remove unused generated files deliberately rather than deleting user-owned source directories automatically.

Output writes are atomic within the project; linked output/source paths cannot escape the project. All preparation validates source checksums, the recipe signature, expected widths and output hashes, encoding only derivatives needing repair. Config sync and explicit --check never run the encoder. After preparation, the build copies referenced bytes unchanged to `dist/_blog-covers/`; conflicting output bytes fail rather than overwrite custom files. Deployment uses ordinary static assets, not an image server or deployment cache. Dev serves this same namespace, debounces/serializes preparation and disposes the watcher on server shutdown.

## Rendering and priority

`BlogCards.astro` resolves each entry through its public collection `filePath`, using a build-only virtual manifest. Activated `<img>` elements use the persisted URLs, `srcset`, layout-specific `sizes`, async decode and reserved dimensions; they do not call Astro Image for a second conversion. The first two actual covers on each archive page are native eager/high-priority candidates, retaining the existing priority policy across desktop and mobile without a featured first-card layout. Remaining images stay lazy/auto. This is limited to two candidates, not a guarantee of which image Lighthouse will select.

`BlogCover.astro` now places each recipe in an inert template and a matching noscript fallback. The existing inline preference read precedes cover markup. A parse-time bootstrap activates Cards immediately; a restored List view leaves all cover templates inert, including eager/high candidates. `blog-cover-loading.js` activates remaining templates when switching to Cards, without recreating already loaded images on later switches. No JavaScript defaults to Cards and uses the noscript images. This trades direct HTML-preloader discovery for early parser-time activation on JS-enabled Cards; no LCP or network improvement percentage is claimed without browser measurement. Source URLs, srcsets, priorities, cropping, view preference, pagination and tags remain unchanged. Synthetic callers without a collection filePath and SVG/animated covers use the supplied original URL.

封面激活组件将图片属性放入惰性模板，并提供属性相同的无 JavaScript 后备图片。已有视图偏好读取先于封面：默认卡片在解析阶段激活，已记住的列表不激活任何封面，切到卡片才补加载，已加载图片不重复创建。该方案改变原生预加载扫描器的直接发现时机，不承诺未经浏览器测量的 LCP 或下载提升比例；原 URL、srcset、优先级及布局偏好保持。

The package article route passes `post.filePath` to `BlogPost.astro`, which renders the primary cover with persisted srcset/sizes, reserved original dimensions and eager/high priority. The compact article monitor uses desktop 3:1 and mobile 2:1 frames with object-fit: fill, stretching the full source to the frame without cropping or letterboxing; aspect-ratio distortion is intentional. Its one-shot Canvas intro draws the complete selected DOM image with five-argument full-source scaling to exactly the same compact frame as the steady image. The selected source is drawn whole without density-corrected source-pixel crop coordinates. No independent original-image request is made. Source changes refresh rasterization only during the intro; completion releases its buffers and leaves subsequent selection to the ordinary image. The existing 1200px maximum variant bounds download size; choosing a candidate remains the browser's DPR/sizes decision. Custom layout callers without filePath retain the supplied original URL.

文章封面保持桌面 3:1、移动端 2:1 的紧凑外框，图片以 fill 非等比例拉伸到外框，完整显示、不裁切、不留黑边，允许宽高比失真；入场复用当前响应式图片，以五参数整图拉伸并匹配最终构图，不使用自然尺寸作为源图像素裁切坐标。只在入场期间响应换图并重建栅格，结束后释放缓存，后续选图由普通图片处理；不另请求原图。

## Fragment images

The existing `theme.fragments.enabled` switch gates Fragment discovery in the Astro integration (including dev refresh) and in `prepare-covers`/doctor via the project-config adapter. When disabled, old Fragment Markdown and its local image references are not inspected or required; broken or missing Fragment-only originals/derivatives do not block dev/build. This does not skip blog covers or delete any files. Re-enabling restores image preparation/validation. The low-level `prepareCovers` API accepts `fragmentsEnabled` explicitly and does not load site config itself.

Keep existing Fragment Markdown image links, reference-style images and raw HTML `img` links. A root path such as `/images/fragments/photo.png` reads `public/images/fragments/photo.png`; a relative path reads from the Markdown file's directory. Public originals stay in place. Remote/data URLs are not downloaded by preparation; SVG and animation keep their original formats. Do not infer references from fenced/inline code or frontmatter. Missing supported local image files fail preparation clearly; linked sources cannot escape the project.

The existing `prepare-covers` command now prepares these images too. Dev watches referenced public images as well as content/source assets; normal dev/build/doctor (including CI) prepare, while config sync and explicit --check only validate. Commit Fragment originals plus the same `src/assets/blog/covers/manifest.json` and generated files. The directory name is retained for compatibility; a separate Fragment derivative folder or new setup step is not required. Only currently referenced variants deploy, including images referenced exclusively by Fragments.

The documented Satteri MDAST plugin replaces supported local image nodes with stable source markers before Astro's image conversion. Feed and Home render those markers using current manifest data and remove them from delivered HTML. This keeps image-only edits fresh without embedding stale hashed URLs in cached Markdown output. Final `img` elements receive srcset/sizes, async decoding and missing width/height; explicit author dimensions remain, with the missing counterpart calculated from the source ratio. The first image of each feed page is eager/high, remaining feed images and homepage thumbnails are lazy. Homepage thumbnails reuse the generated candidates with their own smaller sizes hint. Remote images retain their source and author dimensions; relative vector/animated Markdown images retain Astro's existing path handling.

Feed math CSS is included only if enabled and the current page's rendered cards contain formula markup. Other pages' formulas do not force it onto a plain page. Text, code, comment controls, anchors and pagination remain unchanged. Tests: `tests/fragment-images.unit.test.mjs`, `tests/fragment-images-render.test.mjs`, `tests/fragment-preview-render.test.mjs` and the existing fragments static-render suite.

## Module boundaries

The image integration owns preparation, its cached manifest snapshot, the virtual-module adapter and Markdown processor configuration. The root integration only supplies the existing mathematics and Fragments enabled flags; it does not store image data or broker callbacks between modules. A snapshot updates once per preparation, rather than rebuilding all image data for every Markdown document.

| Module                                          | Responsibility                                          | Dependency boundary                                                         |
| ----------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------- |
| `covers/project.mjs`                            | Read the feature flag for CLI preparation               | Project-config loading stays outside the source collector/encoder           |
| `covers/fragment-sources.mjs`                   | Extract source references and resolve local paths       | Preparation/source inspection; no Satteri compiler or page renderer         |
| `covers/fragment-markdown.mjs`                  | Adapt source references to stable Markdown markers      | Public Satteri plugin API; no image encoding or final page rendering        |
| `covers/fragment-render.mjs`                    | Turn markers into final image HTML                      | HTML and supplied manifest only; no filesystem, Markdown parser or compiler |
| `covers/responsive.mjs` and `covers/types.d.ts` | Shared image selection/srcset and manifest types        | No page markup, route queries or encoding; callers retain layout/priority   |
| `covers/integration.mjs`                        | Coordinate the above at Astro/Vite lifecycle boundaries | State stays private; pages consume virtual data and rendering helpers       |

`utils/blog-cover.ts` remains the collection-filePath adapter for BlogCards/BlogPost and delegates selection to the same responsive helper. Feed priority remains in `utils/fragment-html.ts`; thumbnail sizes remain in FragmentSignal. These policies differ by context and do not belong in the encoder. The shared image store/encoder and its persisted-file contract remain unchanged.

## Decisions and limits

| Decision                                                         | Reason                                                                                                   | Practical limit                                                                                                                  |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Persist variants and hashes in the project                       | Missing files can be repaired locally; deployment copies validated bytes without relying on a host cache | Commit originals, manifest and generated files together; this applies to these image paths, not every media pipeline in the site |
| Preserve original/variant aspect ratio; let callers size display | One source serves archive, detail and Fragment contexts without destructive source crops                 | Article monitors intentionally use nonuniform fill; archive/Fragment layouts retain their own fit rules                          |
| WebP quality 80, capped at 1200px                                | Reuse the existing modest-size encoding target with a bounded candidate set                              | Resizing/re-encoding is lossy; high-DPR large displays are bounded by the maximum candidate; originals remain available          |
| Share selection and encoding, keep layout/priority in callers    | Feed, article and thumbnail layouts have different needs                                                 | Two archive candidates or one feed candidate are heuristics, not a guarantee of Lighthouse's chosen LCP element                  |
| Render stable Fragment markers against current data              | Replacing an image need not change Markdown to get the new hashed URL                                    | Pages must use the renderer; a marker is an internal compilation detail, never a public image URL                                |
| Reuse the DOM hero image in Canvas                               | Avoid loading the original independently from the responsive cover                                       | Draw the whole selected source with full-frame destination scaling; refresh only during intro, then release buffers/listeners    |

No network image service, runtime encoder or extra theme toggle is introduced. Remote images retain their author's URL/dimensions; the local preparation command cannot fix their payload or infer remote dimensions. Supported relative SVG/animated Markdown paths retain Astro handling. A synthetic custom BlogPost caller without collection filePath uses its original image URL instead of guessing a manifest entry.

## Troubleshooting

| Symptom                                                   | Check and action                                                                                                                                                                                                                                     |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Explicit check reports missing/stale/modified derivatives | Run local `prepare-covers` or normal dev/build to repair derivatives; normal CI builds also prepare them. Review source/manifest/generated changes; missing originals or invalid paths remain errors                                                 |
| A new public Fragment image is not prepared               | Reference it in an actual Fragment Markdown/HTML image. Public is not scanned as a general image library; source pools and actual references define the inventory                                                                                    |
| Output still uses the original                            | Check whether the source is remote, vector/animated, a relative passthrough, or a custom layout lacking filePath. These fallbacks are intentional                                                                                                    |
| Replacing a source appears to show an old image           | Check the generated source/content hash and current manifest. During development of the pipeline itself, stop an older dev process before preparing with changed code, then restart; an old in-memory implementation can overwrite a newer inventory |
| Many old generated files remain                           | Obsolete/unreferenced files are deliberately not deleted automatically. Review cleanup separately; current references alone determine copied build output                                                                                            |
| A generated URL works locally but not after publishing    | Deploy all static output, including `_blog-covers`; preserve the configured base path. Do not copy only HTML                                                                                                                                         |

Read-only diagnosis: `npx @anglefeint/astro-theme prepare-covers --check`. A check does not repair files. A passing hash/build check proves file consistency and rendering contracts; it does not establish image taste, exact browser candidate selection or a PageSpeed improvement.

## Ownership and technical evidence

| Responsibility                                           | Source                                                                                                                              | Checks                                                                         |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Inventory, recipe, reuse and strict read-only validation | `packages/theme/src/covers/prepare.mjs`                                                                                             | `tests/blog-covers.unit.test.mjs`                                              |
| Dev hook, virtual data, static asset copy                | `packages/theme/src/covers/integration.mjs`                                                                                         | unit hooks, watcher disposal and isolated static build                         |
| Native image selection, dimensions and base URLs         | `packages/theme/src/utils/blog-cover.ts`, `components/BlogCards.astro`, `layouts/BlogPost.astro`, `scripts/blogpost/hero-canvas.js` | `tests/blog-covers-render.test.mjs`, `tests/hero-image.unit.test.mjs`          |
| Fragment source/compiler/HTML boundaries                 | `packages/theme/src/covers/fragment-sources.mjs`, `fragment-markdown.mjs`, `fragment-render.mjs`, `utils/fragment-html.ts`          | `tests/fragment-images.unit.test.mjs`, `tests/fragment-images-render.test.mjs` |
| Homepage candidate extraction and thumbnails             | `packages/theme/src/utils/fragment-preview.ts`, `layouts/HomePage.astro`, `components/FragmentSignal.astro`                         | `tests/fragment-preview.test.mjs`, `tests/fragment-preview-render.test.mjs`    |
| Local command and doctor/upgrade preparation             | `packages/theme/src/cli.mjs`                                                                                                        | doctor focused regression and CLI checks                                       |
| Generated starter content ownership and explicit staging | `scripts/starter-manifest.mjs`, `tools/maintainer/sync-starter.mjs`                                                                 | starter focused tests and packed independent validation                        |

The package ships `src/covers` through its file list; only implementation is package-owned. The starter receives an empty originals placeholder and generates its own derivatives from its own onboarding covers through local doctor, never copies the demo manifest wholesale. Maintainer staging enumerates manifest-owned filenames rather than staging an entire user directory. Independent installed tests explicitly prepare after installation before build assertions. Existing eleven consumer scripts and dependency-only upgrader remain; no copied runtime implementation or new configuration surface is introduced. Browser/visual review and PageSpeed comparisons are user-owned, not implied by a static build.

## Article edge derivatives

The ordinary responsive-cover recipe, committed originals/variants and explicit check contract remain unchanged. During dev/build, `covers/edges.mjs` creates Sobel edge derivatives only for article-used variants, caching them by input SHA and recipe in disposable `.astro/anglefeint-cover-edges`. It does not modify source images or the persistent cover manifest; cache files are never required in Git or consumer starter templates. Missing/corrupt edge cache rebuilds; linked cache paths cannot escape the project. Config sync does not generate them.

The existing cover integration serves/copies these bytes through `_blog-covers/`, checking hashes at export. Only the article's `<img>` receives a source→edge map, and the client lazily requests one matching its selected currentSrc at low priority. No client Sobel, getImageData or edge-work Canvas remains. Unsupported/passthrough assets or failed edge loading skip only the edge scan, retaining the 2.5s pixel reveal without client pixel analysis; reduced motion and unavailable Canvas retain the ordinary image and CSS monitor; image/card discovery and source priority stay unchanged. One additional edge request replaces per-visit pixel processing; build-time work is not free, and no frame-rate improvement is claimed without measurement.

普通响应式封面配方、需提交的原图／派生及显式检查契约不变。构建和开发时，边缘模块仅处理文章使用的派生，以输入 SHA 和配方缓存于可丢弃的 .astro 目录，不改用户原图或持久封面清单，不要求提交缓存，也不进入 starter 模板。缺失／损坏会重建，路径链接不能越界，配置同步不编码。沿用原 _blog-covers 导出并校验 SHA；文章仅传递该封面映射，客户端低优先级请求一张与 currentSrc 匹配的边缘图，不再读像素或生成边缘工作 Canvas。无法使用派生时保留普通图片和 CSS 外壳；增加请求以交换每次访问的计算移除，不宣称已测帧率。

The client pixel-reveal buffer reuses only the current reduced sample while its dimensions and prepared base stay unchanged. A new sample size or a fresh base preparation invalidates it, including forced reloads at the same URL; source/edge changes and changed backing dimensions retain their existing preparation boundaries. Final composition/tint still runs each animation frame. This adds neither a cache of all pixelation levels nor a frame-rate cap, and changes no derivative recipe, request selection or asset ownership. See `scripts/blogpost/hero-intro.js` and `tests/hero-image.unit.test.mjs` (under the theme source and repository tests respectively).

客户端像素恢复仅复用当前档位的缩图；尺寸或已准备底图不变时不重复缩图，换档或重新准备底图时失效，包括同 URL 强制重载；源图／边缘图及 backing 尺寸变化沿用原准备边界。每帧最终合成和染色继续执行，不缓存所有档位、不增加帧率上限，不改变派生配方、请求选择或素材归属。实现与测试见上方源码表。

## Prepared card color

During dev/build, `covers/card-tones.mjs` prepares normal and hover tones for referenced raster article-cover variants, with the normal endpoint reusing the prepared original bytes without dimming, desaturation, sepia, hue shift or an additional encode. The hover endpoint uses saturation 1.05, contrast 1.02 and brightness 1.03, encoded at WebP quality 85/effort 4; that endpoint is lossy. The disposable `.astro/anglefeint-card-tones` cache checks recipe/input/output hashes, repairs missing/corrupt bytes and rejects escaping cache paths. Neither originals nor the persistent cover manifest are rewritten; config sync and explicit cover check do not generate this cache. The existing integration serves/exports hashed derivatives, and package directory exports already include the module. No starter file/configuration is added.

`blogCardCover` supplies paired responsive images only to Blog/Tag cards. Article covers, their matching edge maps and Fragment images retain the ordinary variants. SVG/multi-frame/transparent assets retain the original CSS filter path; transparent covers use one image to preserve background coverage. Normal and hover images share geometry/cropping. `BlogCover.astro` keeps both recipes in the same inert List template, activating them only for Cards; noscript supplies matching images. Primary priorities stay unchanged, hover images are lazy/low-priority, and each visible card may download/decode two images. CSS crossfades the hover image over 0.3s, with reduced-motion transitions disabled. The CSS fallback also preserves original colors at rest and uses the same mild hover parameters. GPU savings and visual equivalence require separate browser validation; static build checks establish wiring and export only.

开发／构建时为文章引用的栅格封面生成常态、悬停态调色，常态直接复用普通派生的原始字节，不压暗、不降饱和、不泛黄、不偏色，也不二次编码；悬停态仅使用饱和度 1.05、对比度 1.02、亮度 1.03，以 WebP 85／effort 4 有损编码。缓存检查配方、输入和输出哈希，缺失／损坏重建、路径不能越界，不改原图与持久清单，配置同步及显式检查不编码。仅 Blog／标签卡片选择双态图，文章封面、边缘图与片段仍用普通派生，SVG／动态图及透明图片保留单图 CSS 回退。两态图同尺寸／裁剪，列表模板保持惰性，无脚本有对应图片；主图优先级不变，悬停图原生懒加载、低优先级，每个可见卡片可能请求及解码两张图。0.3 秒交叉淡变在减少动画时禁用，CSS 回退也保持默认原色并使用同样轻微的悬停参数；静态构建仅验证资源连接与导出，不代替视觉或 GPU 验证。
