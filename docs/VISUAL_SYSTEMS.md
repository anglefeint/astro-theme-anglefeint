# Visual systems

## Design intent and change principles

Keep Anglefeint cinematic, lightweight and straightforward to publish. Treat the identities below as creative direction. Read the linked implementation for exact dimensions, animation parameters and feature switches. The [effect guide](REUSABLE_EFFECTS.md) owns reusable APIs and their lifecycle.

| Surface                   | What to preserve                                                                       | Start here                                                                                                                                                                   |
| ------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home · Matrix             | Green code rain, terminal text, mirrored surfaces and the white rabbit                 | [Home effects](../packages/theme/src/scripts/home-effects.js), [home styles](../packages/theme/src/styles/home-page.css)                                                     |
| Blog and tags · Cyberpunk | Sweeping light beams, neon halos, rain and night-market depth inspired by Blade Runner | [City](../packages/theme/src/styles/blog-city.css), [lifecycle](../packages/theme/src/scripts/cyber-atmosphere-lifecycle.js)                                                 |
| About · Hacker            | Terminal typography, virtual files and interactive tools                               | [About](../packages/theme/src/scripts/about/), [terminal](../packages/theme/src/scripts/terminal/)                                                                           |
| Articles · AI             | Network imagery, monitors and reading feedback                                         | [Reading controls](../packages/theme/src/scripts/blogpost/), [article styles](../packages/theme/src/styles/blog-post.css)                                                    |
| Decoder Lab · Cypherpunk  | Local text and byte tools with clear inputs and outputs                                | [Decoder](../packages/theme/src/scripts/decoder/), [workbench styles](../packages/theme/src/styles/decoder-page.css)                                                         |
| Fragments · StarCraft     | Brood War-inspired industrial panels, cut corners, amber details and signal previews   | [Feed](../packages/theme/src/styles/fragments-feed.css), [shell](../packages/theme/src/styles/starcraft-shell.css), [interactions](../packages/theme/src/scripts/fragments/) |

Compare signature effects in motion before and after tuning. Fix local readability problems at the affected layer. Preserve dramatic rain, light beams and glow. Optimize work through bounded canvas sizes, resource reuse, visibility and lifecycle controls. Keep controls usable by keyboard and touch, respect reduced motion and allow longer translations to wrap. Follow the [local review and consent rules](VALIDATION_POLICY.md).

## Route decisions

- **Home.** The trace labels reveal independently on hover or selection. Keep the cursor with the trace. Preserve a usable initial Fragment batch without JavaScript. The [preview](../packages/theme/src/scripts/fragment-signal-pages.js) and full archive have independent pagination. See [ownership](ARCHITECTURE.md#homepage-preview-ownership) and [demo cases](FRAGMENT_DEMO_CASES.md).
- **Archives.** Cards and rows present the same posts. The [demo grid](../src/settings/theme.ts) uses complete rows of equal cards on desktop. Page size belongs to configuration. Maintain readable final partial rows, empty lists and translated labels. Keep assets within the [cover pipeline](BLOG_COVER_ASSETS.md).
- **Reading.** Preserve scrolling, text selection, table overflow, code copying, image preview, heading links and focus return. Separate decorative layers from interactive hit targets. The [article controller](../packages/theme/src/scripts/blogpost-effects.js) coordinates local effects with motion preferences.
- **About and Decoder.** Keep the terminal and reading controls responsive while optional tools load. The [About lifetime](../packages/theme/src/scripts/about/lifetime.js) owns cleanup. Closing or switching a tool must prevent late async work from reviving it. The virtual shell exposes only its own commands.
- **Fragments.** Clip corner artwork without clipping focus, menus or long content. Keep popups clear of clipped panels. The [comments dialog](../packages/theme/src/scripts/fragment-comments.js) owns focus, scroll locking and cleanup. Dates and sharing use the stable detail link.
- **Sharing and music.** Keep copy and share independent. Native cancellation should leave the clipboard alone. The [music controller](../packages/theme/src/scripts/music/controller.js) owns playback. Player expansion and playback resumption are separate choices. Keep scene CSS scoped to the player.

## DL Data (`body.data-terminal-page`)

Use one CRT bezel around the header, workspace and footer. Fade the green reflection across the header into the workspace. Let each pane start with its content, without a separate title bar. The near-black glass and green phosphor draw on [cool-retro-term](https://github.com/Swordfish90/cool-retro-term).

Use evenly spaced indentation and pixel icons to distinguish folders, chapters and documents. The current document uses dark text on bright green in the directory and a darker green highlight in Files. Preserve independent pane scrolling, readable source material and a clear active pane on touch screens.

The [stylesheet entry](../packages/theme/src/styles/data-terminal/index.css) coordinates the enclosure, screen layout, reader and site chrome. The [terminal](../packages/theme/src/scripts/data-terminal/) owns interaction. Keep the source document visually independent of the terminal treatment. [DL Data](DL_DATA.md) owns topic structure, reader isolation and private workspace boundaries.
