---
doc_id: reusable_effects
doc_role: reference
doc_purpose: Explain the reusable visual effect boundaries and their existing theme adapters.
doc_scope: [architecture, visual-system, validation]
update_triggers: [architecture-change, script-change]
source_of_truth: true
depends_on: [docs/ARCHITECTURE.md, docs/VISUAL_SYSTEMS.md]
---

# Reusable effects

`packages/theme/src/effects/` contains visuals that accept their own elements or state, without looking up blog-specific markup or importing site configuration. This is part of the existing theme package, not a separate library. The current reusable groups and their page adapters are listed below. Other existing effects remain at their current locations; this directory does not claim they have all been extracted.

| Source                                                         | Responsibility                                                                      | Theme adapter                                                                                                                                                                                             |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `effects/matrix-rain/matrix-rain.js`                           | Canvas rendering, sizing, frame subscriptions and resource disposal                 | `scripts/home-matrix.js` selects the homepage canvas and passes theme FPS and pointer feedback; `scripts/home-effects.js` owns visibility, reduced motion, cached-page lifecycle and mirror subscriptions |
| `effects/matrix-rain/glyphs.js`                                | Shared glyph alphabet and font stack                                                | `scripts/matrix-glyphs.js` preserves the existing import path for passage materials                                                                                                                       |
| `effects/signal-loading/SignalLoading.astro`                   | Decorative CSS signal bars and scanning line, with a static reduced-motion fallback | Available for custom consumers; FragmentComments now uses its own Maelstrom binding-current decoration with the same hidden-root lifecycle contract                                                       |
| `effects/cyber-spotlight/CyberSpotlight.astro`                 | CSS light surface and two rotating beams, with container/viewport sizing            | `layouts/shells/CyberShell.astro` supplies viewport mode; `styles/theme-cyber.css` supplies the layer; `components/CyberAtmosphere.astro` supplies the Tags variant                                       |
| `effects/white-rabbit/WhiteRabbit.astro` and `white-rabbit.js` | SVG/canvas presentation and one explicitly bound trigger                            | `components/HomeWhiteRabbit.astro` and `styles/home-page.css` own layout; `scripts/home-rabbit-decode.js` owns mode assignment and grouped controls                                                       |
| `effects/cyber-rain/CyberRain.astro` and `cyber-rain.js`       | CSS drop presentation and independent 48-drop initialization                        | `components/CyberAtmosphere.astro` supplies viewport/scene styling; `scripts/cyber-rain-dust.js` supplies page selection and the original random source                                                   |
| `effects/cyber-dust/`                                          | Root/CSS and independent 22-particle initialization                                 | CyberAtmosphere retains optional scene styling but omits the dust root; the adapter supports independent roots and preserves the original random stream                                                   |
| `effects/ai-background/`                                       | Ambient markup/CSS and article Canvas graph                                         | BlogPost supplies viewport placement; the article adapter retains lazy startup                                                                                                                            |
| `effects/network-backdrop/`                                    | Sparse SVG graph and component lifecycle                                            | shared/NetworkBackdrop supplies Decoder's viewport placement/body isolation                                                                                                                               |
| `effects/red-queen/`                                           | Monitor, play/loading controls and media player                                     | BlogPost supplies assets/labels; article CSS and script adapter supply placement/autoplay                                                                                                                 |
| `effects/key-button/`                                          | Keyhole SVG and cancellable unlock animation                                        | Home preview chooses what unlocking opens; no corridor import                                                                                                                                             |
| `effects/blink-cursor/`                                        | CSS block/underline/terminal blink rendering                                        | Host chooses geometry, color and activation                                                                                                                                                               |
| `effects/startup-text/`                                        | Configurable SSR/DOM typing sequence using one pure timing model                    | Home supplies its existing flags and default text                                                                                                                                                         |
| `effects/hidden-signal/`                                       | Hover/selection reveal for arbitrary text roots                                     | Home supplies its layout and grouped lifecycle                                                                                                                                                            |
| `effects/cyber-environment/`                                   | Two static sibling CSS ambient layers                                               | CyberShell chooses viewport mode; atmosphere owns Tags palette                                                                                                                                            |

## Matrix rain

```js
import { mountMatrixRain } from '@anglefeint/astro-theme/effects/matrix-rain/matrix-rain.js';

const canvas = document.querySelector('#my-rain');
const rain = mountMatrixRain(canvas, { fps: 45 });
rain?.start();
// When the owner is hidden or should show a reduced-motion fallback:
rain?.pause();
rain?.resume();
// On removal:
rain?.dispose();
```

The renderer mounts **paused**. The caller owns when it runs, including document visibility, reduced motion and navigation cleanup. This avoids adding a second lifecycle manager beside the existing homepage manager. A non-canvas or unavailable 2D context returns `undefined`. Mounting the same live canvas returns its existing controller; the first mount's options remain in force. A disposed canvas can be mounted again.

Set the canvas size through CSS (for example `width: 100%; height: 240px`). Default `sizing: 'element'` follows its CSS box using a ResizeObserver and window resize events, without assigning inline CSS dimensions. Use `sizing: 'viewport'` for the homepage's full-window renderer; this preserves its original sizing and avoids creating an extra observer. Position, stacking order and pointer transparency belong to the host page.

`fps` defaults to 45, is clamped to 15–60 and falls back to 45 for non-finite input. DPR stays capped at 2. The three rain layers, glyphs, colors, trail lengths, speed and head-only glow are unchanged. `onPointerMove(event)` is an optional callback while running; homepage CSS variables are updated by the adapter, not the renderer.

The renderer caches rounded column positions, layer font strings and resting colors by layer/trail length when resized. Each painted frame sets the fixed shadow color once and changes font only between layers. Native fallback changes shadow blur only for column heads and their reset; ready cached heads need no live shadow. Mouse-driven glyph wake has been removed: there are no pointer-distance, wake-decay or dynamic wake-color calculations. The optional `onPointerMove` callback still supplies host chrome feedback; the homepage mirror's independent hover/liquid behavior remains unchanged. Density, speed, trail length, head glow, DPR, FPS and drawing order are unchanged.

The atlas measures the grid once and tracks readiness per glyph and pixel phase. The demand queue paints up to eight entries per batch, copies ready pixels and closes the temporary bitmap even if disposal interrupts preparation.

Head rendering separates the renderer, `glyph-phases.js` (pure physical-pixel grid planning), `head-glyph-atlas.js` (pixels and bounded glyph demand), and `head-glyph-cache.js` (font readiness, scheduling and lifecycle). The renderer supplies each layer's integer CSS grid. DPR 1/2 use integral phases; 1.25/1.5/1.75 cache the exact grid phases without rounding positions or interpolating integer-phase glyphs. Other DPR values and off-grid coordinates retain native heads. Tails, mirror sampling/shader formulas, motion, density, FPS and the 80ms time cap are unchanged.

Each current layer retains at most one atlas capped at 4,194,304 pixels and a small eight-cell scratch canvas. Only glyph/phase combinations actually requested by visible heads enter the bounded demand set. An asynchronous batch paints at most eight glyphs on scratch, resolves them through `createImageBitmap`, copies the bitmap into atlas cells, and closes it. Unready heads retain native text/glow. The cache rotates between pending layers and yields a frame before scheduling another idle batch; it does not pre-rasterize every combination in one task or accumulate an entire atlas of deferred shadows. Missing bitmap support, context/metrics/allocation failures and oversized layers retain native rendering. No readback, historical DPR cache or public configuration is added.

Resize bursts are applied once at the next paint. Equivalent dimensions skip canvas changes, height and DPR changes preserve columns, and width changes rebuild them. The trail renderer recycles drop slots and clips contiguous rows while keeping glow-aware head bounds separate. Saved font/color/glow/DPR/grid values control invalidation, including mutations to reused style objects. Pause cancels scheduled work but preserves valid ready cells; a finishing bitmap may populate the same live atlas without starting paused work. Font changes/disposal invalidate old resources; late bitmaps are closed without reviving them. Disposal zeros atlas and scratch backing stores and removes font listeners.

列头按运动绘制、纯像素相位规划、图集像素与有限需求队列、字体／调度／生命周期拆分。DPR 1、2 及 1.25、1.5、1.75 的已知网格相位可缓存，不取整位置、不插值字形；其他 DPR、未知相位、尚未准备、缺少位图支持或超预算时保持原始绘制。每层仍只有一个最多 4,194,304 像素的图集，另有八格临时画布；仅准备屏幕内实际需要的字符，每批最多八个，用 createImageBitmap 完成小批栅格工作后复制并关闭位图，每批之间让出一帧。不读回像素，不积累历史缓存，不改尾迹、镜面、密度、速度或发光。等价窗口变化复用部分完成的缓存；字体／颜色／发光／DPR／网格变化才失效。暂停保留可用图块、取消调度；销毁清空图集及临时画布，迟到位图只释放、不复活任务。

Targeted local Firefox checks for the batched implementation compared 33 glyph/phase groups across DPR 1/1.25/1.5/2 against direct text, with at most 5/255 channel difference from the extra bitmap/compositing stages (not pixel identity). The oversized DPR 1.25/32px layer deliberately kept native rendering. Two reversed-order 60Hz scrolling comparisons at fractional DPR showed reduced steady callback cost and long-interval frequency; cold startup still includes native/font work before entries become ready. These local observations are not a guarantee for every browser/GPU or proof of the cause on another reader's machine.

本地 Firefox 对 33 组字形／相位做离屏像素对照，新增位图和合成后的最大通道差为 5/255，不宣称逐像素一致；DPR 1.25 的 32px 层因超预算保留直绘。分数 DPR 的两轮逆序 60Hz 滚动对照显示稳定回调耗时和长间隔减少；冷启动在缓存就绪前仍有字体及原生绘制开销，不能保证所有浏览器／GPU 同样表现，也不能据此确认另一位读者机器的卡顿原因。

`tests/matrix-rain-render-equivalence.test.mjs` runs the current renderer with and without pointer input. It compares drawing commands, random calls, backing size and notifications throughout each sequence. Every 60th comparison starting with the initial frame also contributes to a stored digest for each of four viewport cases. Separate checks cover clipping and work per frame. This checks drawing commands, not browser pixels or GPU performance. `tests/e2e/home-interaction.spec.mjs` records the browser contract for continued chrome feedback without glyph wake; it is not part of default technical validation.

The deterministic draw trace exercises the native fallback when the fixture has no FontFaceSet. `tests/matrix-rain-head-cache.test.mjs` separately checks atlas placement/reuse and font, scale, pause, stale-task and disposal boundaries. Targeted Firefox pixel/performance checks require the validation-policy consent; they do not imply the browser regression suite ran.

代码雨已移除鼠标唤亮，不再逐字计算鼠标距离、余亮衰减或动态唤亮颜色。各层字体、列横坐标及静态颜色继续使用缓存，密度、速度、尾迹、列头发光、DPR、帧率与绘制顺序保持不变。宿主的鼠标回调仍保留：首页背景光晕及镜面的独立悬停液化交互不变。确定性测试以旧版关闭唤亮后的绘制结果为参照，验证鼠标输入不会改变字符画面；该检查不等同于浏览器像素对比或 GPU 性能实测。

`glyph-bounds.js` caches the measured ink extents of all rain characters per font. Once the FontFaceSet is loaded, the renderer skips only glyphs whose ink and conservative shadow/antialias padding lie completely outside the canvas. It still advances every column, chooses every random glyph and runs frame subscribers at the same points. Pending/missing font information or incomplete text metrics keep the original drawing path. Font loading events invalidate the few metric records; disposal clears them and the scope's font listeners. This adds no raster canvas, image request or frame loop and does not change mirror sampling.

字符边界模块按字体缓存所有字符的真实墨迹范围。字体加载完成后，仅跳过墨迹、抗锯齿余量及列头发光均完全落在画布外的字符；所有列的运动、随机选择及帧订阅仍照常执行。字体未就绪或缺少度量时保留原绘制，字体事件清除度量，退出释放记录和监听；不新增栅格画布、图片请求或动画循环，不修改镜面取样。边缘字符与发光范围使用保守边界，不减少屏幕内字符密度。

On a metric-cache miss, the bounds helper selects the supplied font explicitly and restores the caller's font in a finally block, including incomplete metrics or measurement failures. Cache hits do not touch context font state. `glyph-padding.js` is the common backing-pixel allowance for both head rasterization and viewport clipping; neither module imports the other's implementation. The combined renderer test drives real head-cache and bounds modules through font loading/reloading, native fallback, pending atlas cancellation, listener removal and disposal; late font events cannot restart work.

度量缓存未命中时由模块显式选用传入字体，并通过 finally 恢复调用方字体；度量不完整或异常也恢复，缓存命中不改画笔状态。列头栅格化与屏幕外判断共用 glyph-padding.js 的 backing 像素余量，不相互导入实现。组合测试通过真实列头缓存与字符范围模块验证字体加载／重载、原生回退、待构建任务取消、监听移除及退出清理，迟到事件不会复活资源。

`tests/matrix-rain-glyph-bounds.unit.test.mjs` covers ink unions, edge/glow margins, DPR and unsupported-metric fallback; the active clipping trace in `tests/matrix-rain-render-equivalence.test.mjs` compares visible paint order, random calls and shared-frame notifications through resize. Its 600-tick command case reduces native glyph submissions from 724,577 to 567,927; this is work-count evidence, not browser timing or pixel identity. A user-approved local Firefox headless ABBA comparison is recorded in [the audit](CODE_DOC_AUDIT.md#2026-12-07-matrix-rain-offscreen-work-and-firefox-comparison); it does not establish a 100× speedup or a mobile result.

针对性测试覆盖字符范围并集、边缘／发光、DPR 和缺少度量回退；主动裁剪对照保持可见绘制顺序、随机调用及 resize 前后的共用帧通知。600 次模拟时钟下文字提交从 724,577 次降至 567,927 次，该计数不是浏览器耗时或像素完全一致证明。经用户明确授权的本地 Firefox 无头 ABBA 对照见审计记录，不作为百倍提速或移动端结论。

The controller exposes `start()`, `resume()`, `pause()`, `dispose()` and `subscribeFrame(callback)`. Subscription returns an unsubscribe function. A subscriber may pause and resume during delivery. The pending frame ID prevents the outer draw from scheduling a second loop. The homepage mirror still draws from the rain's existing frame callback; extraction adds no animation loop. Disposal cancels the renderer's frame, removes its listeners/observer, clears subscriptions and releases canvas backing dimensions.

## Signal loading

```astro
---
import SignalLoading from '@anglefeint/astro-theme/effects/signal-loading/SignalLoading.astro';
---

<div id="my-loading">
  <SignalLoading active />
</div>
<p role="status">Loading…</p>
```

`active` defaults to `false`. For client-side changes, set the component root's `hidden` property: `container.querySelector('[data-signal-loading]').hidden = !isLoading`. Hidden instances have no active animation rule. The component has no client script, framework runtime, dialog selector or Giscus dependency. Its scoped CSS owns five cyan/pink bars, their 1.3-second staggered pulse, and the 2.2-second scanning line. Reduced motion keeps the decoration static.

The root is decorative (`aria-hidden="true"`); the caller supplies localized status text, an appropriate live region and any error/retry behavior. Parent layout owns margins, width constraints and panel scrolling. In Fragments, close/cleanup also hides the component, so closing during loading stops its animations. Two instances can be shown or hidden independently.

## Cyber spotlight

```astro
---
import CyberSpotlight from '@anglefeint/astro-theme/effects/cyber-spotlight/CyberSpotlight.astro';
---

<div class="light-panel"><CyberSpotlight /></div>
<style>
  .light-panel {
    position: relative;
    height: 300px;
    overflow: hidden;
  }
</style>
```

The default `sizing="container"` fills a positioned parent. Its CSS size container supplies `cqw`/`cqh` dimensions to the original diagonal-sized light surface, so resizing the host requires no JavaScript or observer. The parent decides whether light is clipped. `sizing="viewport"` uses a fixed full-viewport host; CyberShell uses this mode and the theme stylesheet sets `--spotlight-layer: 5`. The component defaults to layer 0, stays pointer-transparent and is decorative. Parent positioning, clipping and stacking are integration concerns.

The two conic gradients, sweep angles, 12s/24s cycles and right beam's -1.5s delay are preserved. `beam-geometry.js` runs at build/render time: it reorients each original square-clipped sector into a tight rectangle and emits the original finite sector as a clip polygon. Each beam rectangle is about 52% of its former area; the diagonal-sized outer clipping surface and original pivots remain. `spotlight.css` owns painting/motion; no client script, resize observer or animation frame loop is added. Reorientation can change raster sampling and edge antialiasing; geometric equivalence is not pixel identity or a GPU-memory guarantee. `tests/spotlight-geometry.unit.test.mjs` checks finite-sector membership and swept coordinates.

The reusable component defaults to `rendering="gradient"`, preserving CSS palette customization. About’s on-demand searchlight template selects `rendering="image"`: two lossless transparent PNG beams use the same finite bounds, pivots and CSS rotations. Their baked alpha replaces runtime polygon clipping only in image mode. CSS image-set supplies 2048px / 4096px long-axis variants (roughly 62 / 169 kB per beam); no client Canvas, image-generation work, resize listener or frame loop is added. Color changes to the image mode require regenerating assets with `node scripts/generate-spotlight-textures.mjs`; the maintainer script reads the authored CSS palette/stops and uses shared build-time beam geometry with premultiplied-alpha interpolation. Assets are package-owned under `src/assets/theme/spotlight/`, already covered by package directory exports; no starter manifest entry or public configuration switch is added. The PNGs are lossless encodings of a sampled gradient, not pixel-identical copies of browser vector rasterization.

通用组件默认 gradient 模式，保留 CSS 配色能力；About 按需光柱模板使用 image 模式，两档 2048／4096 长边透明 PNG 沿用原有限边界、转轴与旋转，图片 alpha 已包含裁剪，不再叠加运行时多边形裁剪。无客户端 Canvas 或逐帧绘制。配色／渐变变化后由维护脚本读取 CSS 与共用几何重新生成包内素材；PNG 无损编码不代表与浏览器渐变逐像素一致。

`--spotlight-left-duration` and `--spotlight-right-duration` retain scene timing overrides. CyberShell no longer imports or mounts the effect on Blog or Tags. About composes `components/about/SpotlightToggle.astro` inside its existing sidebar: localized toggle plus inert template. `scripts/about/spotlight.js` clones the effect only on activation; close cancels subtree animations, removes the root and its visibility listener. Reopening creates a fresh root. About’s own effect scope owns disposal on navigation/pagehide; bfcache restoration starts off. No persisted preference, interval, frame loop or observer is added. The inactive template keeps markup/asset references but no live animated element; browser resource caches are not forcibly evicted. Reduced motion retains static light directions.

光柱保留独立几何／样式组件，Blog／Tags 的 CyberShell 不再导入或挂载。About 右侧“探照灯”默认关闭：模板不参与渲染，点击才克隆光柱节点；关闭取消子树动画、移除节点及开启期间的可见性监听，重复打开重新创建。About 生命周期统一清理入口，但不与终端／解码器共享状态；缓存恢复默认关闭。没有常驻计时器、帧循环或观察器，不承诺强制清空浏览器资源缓存。减少动画保留静态光照。

## White rabbit

```astro
---
import WhiteRabbit from '@anglefeint/astro-theme/effects/white-rabbit/WhiteRabbit.astro';
---

<button id="rabbit-trigger"><WhiteRabbit />Explore</button>
<script>
  import { mountWhiteRabbit } from '@anglefeint/astro-theme/effects/white-rabbit/white-rabbit.js';
  const trigger = document.querySelector('#rabbit-trigger');
  const rabbit = mountWhiteRabbit(trigger, trigger?.querySelector('[data-white-rabbit]') ?? null, {
    mode: 'scan',
  });
  // The owner calls rabbit.pause()/resume() for visibility/motion changes,
  // rabbit.reset() when layout changes, and rabbit.dispose() when removed.
</script>
```

`WhiteRabbit.astro` owns the unchanged 32×36 SVG silhouette, canvas and their scoped presentation. Default visual dimensions are 22×28px, overridable by inherited `--rabbit-width`/`--rabbit-height`. The decorative, pointer-transparent root is visible without JavaScript. Its caller decides where to place it or whether to reveal it only on hover/focus. `components/HomeWhiteRabbit.astro` remains a compatibility/layout wrapper; homepage CSS supplies the original article/archive placement, reveal rules and 13×19px mobile dimensions.

`mountWhiteRabbit(trigger, element, { mode = 'scatter' })` binds fine-pointer entry/exit and keyboard focus to the explicitly supplied elements. Supported modes are `scatter`, `rain`, `rebuild` and `scan`; the homepage adapter retains its shuffled assignment. A live visual mounts once, with its first trigger/options retained. Invalid elements or missing visual markup return `undefined`. A valid mount returns its controller without requesting a Canvas context; if 2D is unavailable on first use, the SVG remains and subsequent triggers do not repeat context acquisition. The controller exposes `start()`/`resume()`, `pause()`, `reset()` and idempotent `dispose()`; disposal removes trigger listeners, cancels its frame, clears particles and releases backing dimensions, allowing remount.

The one-second animation retains 30fps drawing, DPR ≤2, glyph/color/glow parameters and silhouette sampling. It schedules frames only during a triggered animation, stopping on completion, exit, pause or disposal. Reduced motion shows the SVG without particles. The caller owns visibility, motion-change and resize coordination: `scripts/home-rabbit-decode.js` preserves one resize listener for the whole homepage group, while `scripts/home-effects.js` retains page lifecycle ownership. This avoids a global listener/observer per rabbit. The reusable renderer knows no home selectors, article rows or site configuration.

The Canvas markup starts with zero backing dimensions. Inactive mount/resume/pause/reset does no context acquisition, hit testing, size read or frame scheduling. The first eligible pointer/focus trigger reads the current SVG size and prepares a single small Canvas. Unchanged backing dimensions are retained across later triggers. `rabbit-silhouette.js` samples the original 56-point grid once for the current path, using one identity-transform save/restore scope; normalized points do not depend on CSS size or DPR. The renderer reuses those particle objects, rescales targets and refreshes the same random values/order on each trigger. Changing the path string replaces the current samples; no historical/global shape cache is retained.

Canvas 初始 backing 尺寸为零；未激活的挂载、恢复、暂停与 reset 不创建上下文、不采样、不读取尺寸、不排动画帧。首次有效指针／焦点触发才读取 SVG 尺寸并准备小画布；尺寸不变时不重复写 backing。独立 rabbit-silhouette.js 在一次单位变换保护范围内采样原 56 点网格，归一化结果只依赖当前 path，不依赖 CSS 尺寸或 DPR。粒子对象重复使用，每次触发仍按原顺序刷新随机值并缩放目标点；path 改变时替换当前数据，不维护历史或全局缓存。

Font/alignment/shadow-color state is prepared per activation rather than per frame/particle; repeated trigonometric work is reused while keeping the original four trajectories and paint order. Completion/leave/pause clears dirty pixels once and returns to SVG, retaining only the current small backing and particle data for replay. Ordinary browser repaint does not restart sampling or the animation. Resize reset stops an active animation; next use rechecks size/DPR and rescales without resampling an unchanged path. Disposal releases backing dimensions, samples, context references, listeners and pending frames; late callbacks do nothing. The extra memory is bounded by the live visuals/current shapes, not the number of replays.

字体、对齐及固定阴影颜色按激活准备，不再每帧／每粒子重写；重复三角计算复用，四种轨迹及绘制顺序保持。完成、离开、暂停只清除一次脏像素并回到 SVG，保留当前小画布和粒子数据供下次复用；普通页面重绘不会重新采样或启动动画。resize 的 reset 停止当前动画，下次检查实际尺寸／DPR 并重缩放，path 未变就不重采样。退出清零 backing 并释放粒子、上下文引用、监听及待执行帧，迟到回调无效；缓存量不随触发次数增长。

The rabbit surface owns the canvas context, sampled silhouette and backing dimensions. Trigger listeners control activation independently of frame scheduling.

`tests/white-rabbit.unit.test.mjs` checks seeded drawing digests and random call counts for all four modes, replay, path changes and resize/DPR. It also checks nine unused mounts, 100 replays, focus/pause/reset/disposal, touch/reduced motion, hidden/zero-sized hosts, unavailable contexts and sampler transform restoration. These are command/lifecycle checks, not screenshot or pixel-equality claims. User-approved Firefox timing observations and their limits are in [the audit](CODE_DOC_AUDIT.md#2026-12-07-white-rabbit-demand-initialization-and-replay-reuse).

白兔针对性测试对照冻结的原实现，检查四种模式、重复触发、换 path、resize／DPR 的有效绘制指令及随机序列，并覆盖九个未使用实例、100 次重播、焦点／暂停／重置／退出、触摸／减少动态、隐藏／零尺寸、上下文不可用及采样变换恢复。这些不是截图或像素完全一致证明；经用户确认的 Firefox 计时和限制见审计记录。

## Cyber rain

`effects/cyber-rain/CyberRain.astro` owns the decorative root and CSS; `cyber-rain.js` initializes explicitly supplied roots, with a colocated `.d.ts` interface. No dust element, route lookup or site configuration is required by the effect.

```astro
---
import CyberRain from '@anglefeint/astro-theme/effects/cyber-rain/CyberRain.astro';
---

<div id="rain-panel"><CyberRain /></div>
<script>
  import { mountCyberRain } from '@anglefeint/astro-theme/effects/cyber-rain/cyber-rain.js';
  const rain = mountCyberRain(document.querySelector('#rain-panel [data-cyber-rain]'));
  // The owner can call rain?.pause(), rain?.resume(), and rain?.dispose().
</script>
<style>
  #rain-panel {
    position: relative;
    height: 300px;
  }
</style>
```

Default `sizing="container"` fills a positioned parent and clips drops to its bounds. CSS container-height units make the fall distance follow that root's height without a resize listener/observer. `sizing="viewport"` keeps fixed positioning and the original `100vh` travel distance. The effect defaults to layer 0; theme CSS sets `--cyber-rain-layer: 6`. Arbitrary root HTML attributes are forwarded, allowing the atmosphere adapter to retain its scene marker. Root and descendant CSS is narrowly namespaced by `[data-cyber-rain]`; JS-created drops do not require Astro scope attributes.

`mountCyberRain(root, { random = fastUnit })` creates 48 drops in four alternating types (`normal`, `thin`, `fog`, `skew`), preserving shapes, gradients, blur, -20px origin, duration/delay/opacity ranges and skew angle. It starts with CSS animations active and returns `start()`/`resume()`, `pause()` and idempotent `dispose()`. Repeated mounting of the same live root returns its controller without creating extra drops. Disposal removes only that instance's generated nodes and permits remount. Invalid roots return `undefined`. An optional random source must return values in [0, 1); the theme adapter passes its existing seeded generator and continues the same stream for dust only when a dust root is supplied. Blog/Tags currently supply rain only.

No JavaScript animation loop, timer or global listener is added. Pause/resume uses CSS play state. Viewports at most 720px hide every second drop, preserving the original mobile thinning rule. Reduced motion hides rain in both standalone and theme use. The caller owns page lifecycle and can pause/dispose when removing its custom view.

`components/CyberAtmosphere.astro` renders the viewport component and supplies Tags' 0.7 opacity and cool palette through `--cyber-rain-row`. The two rows of `effects/cyber-rain/rain.svg` each contain regular, thin and soft drops. Skew reuses the regular drop. The optional `--cyber-rain-background` shorthand replaces the entire sprite background, including its silhouette. `scripts/cyber-rain-dust.js` retains page selection and seeding, invoking the roots actually present (rain first, optional dust second) with the original shared random stream. Blog/Tags do not mount a dust root. Both generators are independent. No configuration or tutorial setup steps change.

The Blog/Tags adapter coordinates existing rain/dust controllers and SSR environment/spotlight roots through `scripts/cyber-atmosphere-lifecycle.js`. It pauses on hidden documents, cached-page suspension or explicit reduced motion; pageshow resumes preserved instances. Final navigation/replacement disposes controllers and event listeners, clears binding ownership and restores flags. The standalone generators retain caller-owned lifecycle and unchanged geometry; no rendering loop or resize observer is added.

博客／标签适配层通过独立生命周期协调器暂停和恢复现有实例：后台、缓存页面或明确的减少动态偏好下暂停；缓存恢复不重建雨滴，最终退出／替换释放并允许重新挂载。通用雨／浮尘生成器仍由调用者管理，无新增渲染循环。

## Cyber card feedback

`effects/cyber-card-feedback/CyberCoverScan.astro` and `CyberCardGlow.astro` are CSS-only layers inside a positioned archive cover/card. The scan retains the glowing stripe and 0.65s path through transform translation; its carrier occupies the cover height. The glow uses a stationary peak shadow under Cards hover/focus, with no repeating animation. Image-level outer shadows clipped by the cover wrapper are removed; wrapper edge tint and inset glow remain. `components/BlogCover.astro` owns image discovery separately: parser-time activation for Cards, inert templates for saved List and noscript fallback. Its `styles/blog-cover.css` owns every card's uniform 2:1 frame, complete normal-hover stretch (object-fit: fill), and the 12px lower-edge reflection; archive composition CSS owns the equal 3/2/1-column grid without a featured first card. Full-image reflection/inset tint is removed from generic card CSS. These selectors are restricted to archive cover roots, not article heroes. Neither feedback layer imports image-loading, storage or lifecycle code. Explicit reduced motion removes the moving scan; hover glow is static for all users. Fragments uses the separate StarCraftShell and imports neither Cyber background layers, the Blog archive stylesheet nor these Blog feedback components.

卡片视觉层只负责 0.65 秒 CSS 扫线及悬停／聚焦时的静态阴影，不再循环闪烁，也不引入存储、图片激活或生命周期代码；封面组件独立管理加载，其 blog-cover.css 管理普通卡片的 2:1 框、所有卡片（含首图）的完整拉伸与底部 12px 边缘反光（允许非等比例失真），首图框的响应式比例仍由归档布局负责；旧整图反光／内阴影染色移出通用卡片 CSS，文章头图不受影响。容器已裁掉的图片外阴影保持删除。明确减少动态偏好下移除扫线，Fragments 使用独立 StarCraftShell，不挂载赛博环境、扫光或雨，不导入 Blog 卡片样式或这些反馈组件。

## Cyber dust

`effects/cyber-dust/CyberDust.astro` and `cyber-dust.js` follow the same explicit-root pattern as rain. Render the component inside a positioned, sized parent and call `mountCyberDust(parent.querySelector('[data-cyber-dust]'))`. `sizing="viewport"` retains fixed page placement; default container mode is absolute. `mountCyberDust(root, { random = fastUnit })` returns `start()`/`resume()`, `pause()` and `dispose()`. Repeated live mounts reuse the controller; disposal removes only its own particles and permits remount.

The 22 particles retain 4–8px sizes, percentage positions, 0–10s delay, 8–20s duration, the original float keyframes and dual glow. Animation is CSS-only, without a timer/frame/observer/listener added by the initializer. Mobile viewports hide alternating particles (11 visible); reduced motion hides the effect. Generic roots default to layer 0; the theme adapter sets layer 2. Tags' existing color, glow and 0.45 opacity are supplied through `--cyber-dust-color`, `--cyber-dust-shadow` and the page adapter. Rain and dust need no paired root when mounted independently. CyberAtmosphere currently omits the dust root on Blog and Tags. The page adapter accepts either root independently and preserves rain-then-dust random-stream order when both are supplied.

## Article AI background

```astro
---
import AiBackground from '@anglefeint/astro-theme/effects/ai-background/AiBackground.astro';
---

<div id="ai-panel"><AiBackground /></div>
<script>
  import { mountAiNetwork } from '@anglefeint/astro-theme/effects/ai-background/ai-network.js';
  const dispose = mountAiNetwork(document.querySelector('#ai-panel canvas'));
  // Call dispose() before removing the host.
</script>
<style>
  #ai-panel {
    position: relative;
    height: 300px;
    overflow: hidden;
  }
</style>
```

The component owns gradient glow, haze, vignette, stripes, noise, hex grid, twelve thought particles and Canvas network markup. Default sizing is container; BlogPost passes `sizing="viewport"`. The renderer retains its deterministic graph, 30fps drawing, DPR ≤2, at most six signal paths, hidden-document pause and static reduced-motion rendering. Resize measurements use untransformed client dimensions, so CSS drift does not change graph geometry. Identical logical dimensions and capped DPR reuse the backing store and graph; a DPR-only change updates resolution without rebuilding nodes/edges. Zero-size notifications retain the current buffers. Reduced-motion size changes redraw the static graph without starting an animation loop. Options are `{ reducedMotion, observeResize }`; defaults use the current motion preference and container observation. Article orchestration passes `observeResize: false` and retains its previous idle startup/window resize behavior. Mounting the same canvas reuses its disposer. Disposal stops frames, removes listeners/observer and releases backing dimensions. The caller owns host removal and any remount when preference policy changes. No reading/hero/pointer interactions are imported by this component.

`ai-network-palette.js` owns the prepared sRGB palette corresponding to the former brightness(1.28)/saturate(1.08) intent. Values are computed once at module load, not per frame. The Canvas renderer retains its alpha, timing, geometry and signal policy; the full-surface CSS color filter is removed. Because clipping after composition can differ from clipping each primitive, this is not a claim of pixel-identical overlaps. No palette option or extra loop is added.

独立配色模块在加载时一次计算原亮度／饱和度意图，绘制器沿用透明度、几何、时序与信号策略，移除 CSS 整画布调色。先调各图元与合成后截断在交叉处可能不同，不宣称逐像素一致；不增加配置或动画循环。

In `ai-network.js`, the surface owns canvas sizing and graph reuse. The mount owns the frame loop and visibility listeners. Resize callbacks check disposal before touching the canvas so a late notification cannot restore a released backing buffer. Only layout size changes rebuild the seeded graph. Frame rendering reuses the graph for points, edges and signals. See `tests/ai-network-resize.unit.test.mjs`.

## SVG network backdrop

The SVG renderer reuses nodes while grid dimensions and signal density are unchanged. Widths up to 720 CSS pixels allow three signals and larger widths allow seven. `tests/network-backdrop.unit.test.mjs` covers this boundary, reuse and pending resize cancellation.

`effects/network-backdrop/NetworkBackdrop.astro` owns the separate sparse peer-to-peer SVG network used by Decoder Lab. Default container sizing fills a positioned parent; set `sizing="viewport"` for a fixed backdrop. Give a custom parent explicit dimensions and `isolation: isolate` to contain its negative background layer. Its static SVG fallback, mint palette variables, graph density bands, 20fps geometry updates, signal paths and reduced-motion behavior are retained. It is not the article Canvas network.

The component's small `entry.js` mounts marked SVG roots and owns visibility/pagehide/cached-pageshow recovery. `mountNetworkBackground(svg, { observeResize = true })` can also mount a supplied SVG directly and returns a disposer. Container sizing observes SVG dimensions; viewport roots skip the added observer and retain the existing window resize path. Disposal cancels frames and resize work, removes listeners/observer and leaves the last static SVG. `components/shared/NetworkBackdrop.astro` and `components/decoder/DecoderNetwork.astro` remain compatibility wrappers; the shared wrapper supplies Decoder's previous viewport sizing and body isolation. Old script/style paths forward to the single implementation.

## Red Queen monitor

```astro
---
import RedQueen from '@anglefeint/astro-theme/effects/red-queen/RedQueen.astro';
---

<div id="monitor">
  <RedQueen
    source="/media/first.mp4"
    secondarySource="/media/second.mp4"
    badge="Monitor"
    replayLabel="Play monitor"
  />
</div>
<script>
  import { mountRedQueen } from '@anglefeint/astro-theme/effects/red-queen/red-queen.js';
  const dispose = mountRedQueen(document.querySelector('#monitor [data-red-queen]'));
  // Call dispose() before removing the host.
</script>
```

The component includes the monitor shell, native media stage, badge/dot, loading state and replay button. Prefer MP4/WebM sources: browser media playback owns decoding, timing and buffering. The optional second source adds a playlist item. The component retains its `source`/`secondarySource` API; non-video sources use a browser image fallback with a 1400ms display window rather than manual ImageDecoder/GIF decoding. This fallback does not promise frame-accurate timing for arbitrary animated images.

The mounted player owns visibility and replay. A failed visibility resume collapses the monitor only if the same video is still current. A late failure from a replaced video leaves the new playback running. Each replay has a disposable playlist scope. Each item owns its native element, readiness timeout and release, so replacement can discard pending work without remounting the monitor.

`mountRedQueen(root, { reducedMotion, autoPlay = false })` returns an idempotent disposer and reuses an already mounted root. Article placement is still controlled by `blogpost/red-queen-tv.js` and `(width > 1300px)`; inline placement has no article breakpoint. Autoplay uses a cancellable 2s timer from mount, independent of document/window load; manual replay starts directly and cancels that timer. The monitor expands and native playback starts on loadeddata (or image load), with no oval boot placeholder or extra warmup; videos play once and hold 360ms/500ms before advancing, then collapse after 260ms. Visibility pauses native video and defers pending transitions. Teardown removes sources, calls native load/reset, aborts listeners and clears timers. Errors/timeouts return an enabled replay button. Reduced motion hides the monitor before any media is created. No Canvas, ImageDecoder pool, stage resize observer, JS frame loop or hidden polling loop remains.

The default article now supplies one `theme-redqueen.mp4` (933400 bytes): 72 source frames with variable 70ms/50ms cadence. The shots cut directly: the last first-shot frame starts at 2030ms, the second shot starts at 2100ms and the film ends at 4200ms. No extra hold is encoded between shots. Native ended then holds 500ms before the existing 260ms collapse. Only one video/source is created, so there is no second-resource handoff. Faststart places MP4 metadata ahead of media for progressive playback; slow networks may still buffer. The merged film is close in size to the prior pair (933400 versus 935038 bytes); the purpose is removing the source handoff, not a material transfer-size reduction. The offline recipe normalizes the second shot to 540×220 and bakes its former 5px CSS displacement for the default 260px monitor. This re-encoding/scaling is not pixel-identical. Mirror, zoom, tint and scanning remain CSS-owned; custom two-source players still use their existing secondary class. Original animations and separate MP4s remain available for compatibility/regeneration. `FFMPEG=/path/to/ffmpeg node scripts/prepare-theme-media.mjs` regenerates the separate films, merged VFR film and homepage avatar assets. Run `node scripts/prepare-home-avatar.mjs` for the density-specific idle animations and lossless hover strip alone; normal consumer builds need no FFmpeg or new dependency. A single-source native player also uses the final 500ms hold.

红皇后保留原组件／挂载接口及文章断点，文章默认改用一条 933400 字节的合并 MP4，共 72 帧，保留 70／50ms 可变帧间隔，由浏览器负责解码与播放；CSS 负责镜像、132% 缩放、位移、蓝色叠色与扫描纹理。非视频源仍可用浏览器图片回退，显示窗口 1400ms，不承诺任意 GIF 的逐帧时序。自动播放由挂载后的可取消 2 秒定时器独立启动，不等待整页图片／window.load；手动重播取消该定时器。视频 loadeddata／图片 load 就绪即展开播放，不再有椭圆占位和额外预热，两段直接切接，首段末帧 2030ms、第二段首帧 2100ms（相隔原本的 70ms），4200ms 结束，中间不插入额外停留，随后原生 ended 保留 500ms 停留及 260ms 收起；隐藏时暂停视频并推迟转换，错误可重播，销毁卸载媒体并清理监听／定时器，减少动画时不加载媒体。删除 Canvas、ImageDecoder 池、逐帧定时器和隐藏轮询；视频有损编码及 CSS 叠层不宣称像素一致或必然硬件加速。合并文件 933400 字节，与原两段合计 935038 字节接近，以单一视频资源代替片段间换源，faststart 支持渐进播放但慢网仍可能缓冲。第二段离线统一为 540×220 并固化默认 260px 监视器的原 5px 位移，重编码／缩放不承诺像素一致；自定义两源播放器仍保留次段 CSS 类，单源原生播放器也使用最终 500ms 停留。原动画及分段视频保留兼容和再生成，临时 FFmpeg 只用于维护者离线转换，不进入用户依赖。

## Key button

`key-button/KeyButton.astro` includes the existing keyhole/key SVG, hover/focus reveal and insertion/turn animation. Supply a localized `label`; normal button attributes such as `id` and `class` are forwarded. Its default layout is an inline button. Homepage CSS alone places it in the terminal monitor.

```js
import { mountKeyButton } from '@anglefeint/astro-theme/effects/key-button/key-button.js';
const key = mountKeyButton(document.querySelector('#unlock'), {
  onUnlock: () => openMyPanel(),
});
// key?.reset() cancels an unfinished unlock; key?.dispose() removes the binding.
```

The duration defaults to 600ms. `onStart` may return false to veto activation; `onUnlock` reports completion, and optional `signal` disposes the binding on abort. Repeated clicks during insertion are ignored. Reduced motion completes immediately without an animation timer. The effect does not import a terminal, passage player or navigation code. `home-signal-preview.js` retains its own activation, expansion, lazy import and retained-player policy; cancellation resets the supplied key controller. Mirror and corridor implementations are unchanged by this extraction.

## Blink cursor

`blink-cursor/BlinkCursor.astro` renders a decorative block or underline cursor. Props are `shape` (`block` by default), `active` (true) and `period` (milliseconds, 1000 by default). CSS variables control width, height, gap and alignment; color follows currentColor. `mountCursor(element, options)` applies the same presentation to an existing span and returns `setActive(boolean)`/`dispose()`. No JS animation timer or frame loop is used. Reduced motion keeps it static.

Home's latest heading uses an underline with its original 1400ms period and geometry. The trace signal uses a block with 1000ms period, inactive until the parent signal is revealed. Startup typing reuses the terminal cursor keyframe but retains its own finite visibility window. The three blink duty cycles remain as before; they are not flattened to one timing.

## Startup text

`startup-text/StartupText.astro` accepts `config` and renders all text/timing markup on the server. `mountStartupText(root, config)` supplies the same effect to an existing DOM element, returning a disposer that restores the original content/attributes. No HTML is interpreted and no per-character JS timer or DOM measurement is introduced. The shared pure `model.js` computes timing variables, grapheme counts and monospace width cells once; CSS width/steps animations perform the reveal. CJK/emoji use two cells and other graphemes one; use a monospace font for the intended layout.

```js
import { mountStartupText } from '@anglefeint/astro-theme/effects/startup-text/startup-text.js';
const stop = mountStartupText(document.querySelector('#intro'), {
  startup: [{ text: 'Connecting...', delay: 250, duration: 1500 }],
  message: [{ text: '你好，世界', duration: 800 }],
  fadeAt: 2500,
  fadeDuration: 1000,
  messageAt: 3500,
});
```

Segments accept `text`, `delay`, `duration`, `cursorDelay`, `cursorFor`, `blinks` and optional `initial` reserved leading cells (used for the completion's leading space). All times are milliseconds. Message delays are relative to `messageAt`; startup delays are relative to entry. Cursor delay defaults to the typing delay; the first default cursor starts immediately, independently of the 250ms text delay. Empty startup/message arrays omit those groups. Without startup the default message starts immediately. Existing Home switches map to empty arrays without adding site-config fields; the original Initialize/done/Wake Up/Follow text and 0.25/5.25/8.6/13.25-second typing starts, 7.6–8.6-second fade and finite cursor windows are preserved. Reduced motion shows the final message statically; a startup-only configuration retains its static text rather than going blank. Repeated DOM mounts reuse their disposer; dispose before binding a new configuration.

## Hidden signal

`hidden-signal/HiddenSignal.astro` accepts `text` or slot content, forwarding normal span attributes. It conceals content with opacity until fine-pointer hover or a non-collapsed text selection intersects its subtree. The content remains selectable; this is a decorative reveal, not access control. Layout, fonts, semantic labels and text content belong to the caller.

```js
import { mountHiddenSignal } from '@anglefeint/astro-theme/effects/hidden-signal/hidden-signal.js';
const stop = mountHiddenSignal(document.querySelector('#secret'), { text: 'A hidden signal' });
```

For several existing roots use `mountHiddenSignals(elements, { signal })`, which shares one selectionchange/pageshow listener pair for the group, as Home does. Each signal independently tracks whether its own text is selected, including select-all and touch selection. Clearing selection hides it again unless hovered. A nested BlinkCursor is animated only while the signal is revealed; reduced motion keeps it static. Disposal clears selection flags and removes listeners. Home retains its pirate/trace layout, colors and content; they are not required by the reusable binding.

## Cyber environment

`cyber-environment/CyberEnvironment.astro` renders two static sibling CSS layers: tinted base gradient and vignette. The former fog gradients are painted directly into the base at neutral translation and midpoint opacity 0.85 (stop alphas 0.119/0.051/0.051); there is no fog node or animation. Default `sizing="container"` uses a positioned, explicitly sized parent with `overflow: hidden; isolation: isolate`; viewport mode keeps the original fixed page positioning. Sibling layers preserve their original z-index relationships instead of introducing a new wrapper stacking context. Rain, dust and spotlights remain separate effects.

```js
import { mountCyberEnvironment } from '@anglefeint/astro-theme/effects/cyber-environment/environment.js';
const environment = mountCyberEnvironment(document.querySelector('#scene'));
// environment?.pause(), .resume(), .dispose()
```

The DOM binding adds only its own two nodes, supports idempotent mounting and removes only those nodes on disposal. Base/vignette stacking remains unchanged. Pause/resume remain compatible controller methods but no environment animation is running, including under reduced motion. It adds no JS timers, observers or animation loop. CyberShell composes the viewport component; CyberAtmosphere retains Tags' rain/light palette and timing overrides outside this effect. Styling and entry paths live in this directory; no body selector or site config is required by the effect itself.

The former full-screen glitch, faint haze and ambient flicker layers are removed entirely, including layer entries, gradients/keyframes and page/mobile/reduced-motion overrides. No disabled or hidden copies remain. The former main fog motion is removed and its stationary tint is merged into the base. Rain, spotlights and card-local hover/cover feedback remain independent. The earlier bounded-glow prototype was not adopted; the user subsequently chose removal of the low-value haze/flicker layers instead.

全屏故障闪光、淡薄雾和背景闪动光晕已完整删除，清理节点清单、渐变／关键帧及页面／移动端／减少动画覆盖，不保留关闭或隐藏版本；主要雾光取中间透明度 0.85、位移归零后并入底色，删除独立雾节点和动画；环境仅剩带静态染色的底色与暗角两层，保留控制器暂停／恢复／销毁接口兼容。雨、双光柱和卡片自身的交互／封面反馈独立保留。此前局部光晕原型未采用，用户随后选择直接删除视觉价值较低的薄雾与闪动光晕。

## Validation and delivery boundary

The standalone fixture binds two independent keys/cursors/startup hosts/signals/environment roots to arbitrary DOM. New cases cover cancellable completion, reduced-motion immediate completion, cursor activation, safe configurable text, original typing timings, content restoration, independent text selection and ownership-safe layer cleanup. `startup-text.test.mjs` covers default scheduling, omitted groups and grapheme/width-cell computation. Existing Home status/interaction/lifecycle tests retain selection, key cancellation, retained preview, shared rain/mirror frames, motion preferences and GPU cleanup. Package checks require each new component, CSS, runtime and declaration. No author setup step or independent package is added.

Independent fixture cases additionally cover dust ownership/pause/mobile thinning, two container-sized article backdrops, two SVG backdrops and two Red Queen players with their own buttons. Red Queen's reduced-motion unit test reads its extracted implementation and still forbids media requests/images/timers. Decoder page tests retain SVG failure isolation, resizing, signal motion and cached-page lifecycle; cinematic tests retain article canvas movement/static reduced motion. The article adapters retain deferred startup; the network backdrop reads untransformed canvas client dimensions on resize, reusing unchanged backing dimensions/geometry (with optional element observation), while the Red Queen player observes its stage only for the lifetime of an active canvas.

网络尺寸读取未受 CSS 漂移动画影响的 canvas clientWidth／clientHeight，同尺寸复用 backing 与几何数据；元素模式可额外观察容器变化，文章红皇后仍仅在活动画布存在时观察舞台。

Spotlight and rabbit standalone cases and `tests/e2e/scene-effects.spec.mjs` additionally cover host sizing, independent triggers/cleanup, idle drawing, responsive homepage placement, Blog/Tags timing and reduced-motion behavior. No agent screenshot or appearance judgment is implied by these functional assertions.

`tests/fixtures/reusable-effects.astro` is built only into the isolated E2E fixture, not the demo. `tests/e2e/reusable-effects.spec.mjs` checks two arbitrary canvas elements, container resizing, independent pause/resume, idempotent mounting, disposal/remount and two independently controlled signal components outside any dialog. Existing home interaction/lifecycle and fragment tests retain route, motion, shared-frame, readiness, retry and scroll regression coverage.

The existing package's `files` and `./effects/*` export include this directory. `check-theme-pack-cli.mjs` checks the extracted assets are present in the tarball. They are package-owned and are not copied into starter-managed files. No site configuration, consumer tutorial steps, npm dependency or independent package is added. These are local implementation contracts; publication and remote starter delivery require their normal separate release gates.

The JavaScript renderers/initializers have colocated `.d.ts` interfaces for options, lifecycle controls and their `undefined` return on invalid inputs. The package tarball check requires these declarations alongside the implementation, keeping custom Astro/TypeScript callers type checked.

## Shared numeric reveal glyph atlas

`tests/numeric-reveal.unit.test.mjs` checks seeded digit drawing and compares atlas output with direct painting. Numeric reveal, Matrix rain and White Rabbit share `tests/fixtures/paint-digest.mjs`. It rounds numbers to six decimal places and hashes the ordered commands with SHA-256. For future optimizations, run the tests against the current checkout before editing. If a digest changes, compare the command streams for the same seed and frame sequence. Update only the affected expectation after reviewing and documenting an intentional difference. Keep the independent behavior and resource assertions. No historical renderer copy is required.

`numeric-reveal.js` separates DOM preparation and restoration, digit painting and finish listeners. Each playback owns its frame subscription and releases its canvas and glyph atlas on completion or cancellation. Its private sibling `numeric-glyph-atlas.js` owns a per-play Canvas containing 0–9 in the resolved normal/highlight colors at the existing DPR. Frames retain digit changes, alpha, positions and phosphor trails, replacing repeated text rasterization calls with image blits. It adds no global cache or permanent loop. Missing atlas support retains native text painting. Both display and atlas backing stores are zeroed on finish/disposal. About and Decoder Lab share this renderer while retaining separate host lifecycles.

数字揭示模块保留原结果 DOM，并负责动画、时钟、可见性与清理；旁侧私有字形模块仅负责每次播放的两色 0–9 图集，以原 DPR 预绘制。逐帧保留数字变化、透明度、位置和残影，改用贴图绘制；没有全局缓存或常驻循环，图集不可用时保留原生文字绘制。结束／销毁清空显示和图集缓冲；About 与 Decoder Lab 共用渲染器，各自管理宿主生命周期。
