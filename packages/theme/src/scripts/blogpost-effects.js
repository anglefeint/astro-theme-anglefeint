import { initMobileTools } from './blogpost/mobile/index.js';
import { initCodeCopy } from './blogpost/code-copy.js';
import { initArticleChrome } from './blogpost/chrome.js';
import { initSectionLinks } from './blogpost/section-links.js';
import { initImagePreview } from './blogpost/image-preview.js';
import { initReadProgress } from './blogpost/read-progress.js';
import { initArticleDecorations } from './blogpost/decorations.js';
import { initArticleMotion } from './blogpost/motion.js';

import { createEffectScope, mountOptionalEffect } from './effects/lifecycle.js';

let disposePost;
export function initBlogpostEffects() {
  disposePost?.();
  const scope = createEffectScope('article');
  function mount(label, init) {
    return mountOptionalEffect(scope, label, init);
  }
  mount('mobile tools', initMobileTools);
  mount('article chrome', initArticleChrome);
  mount('code copy', initCodeCopy);
  mount('section links', initSectionLinks);
  mount('image preview', initImagePreview);
  mount('reading progress', initReadProgress);
  mount('motion', initArticleMotion);
  mount('decorations', initArticleDecorations);
  function dispose() {
    scope.dispose();
    if (disposePost === dispose) {
      disposePost = undefined;
    }
  }
  disposePost = dispose;
  // Keep a cached document alive; its modules already pause on visibility changes.
  scope.listen(window, 'pagehide', (event) => {
    if (!event.persisted) {
      dispose();
    }
  });
  scope.listen(document, 'astro:before-swap', dispose);
  return dispose;
}
