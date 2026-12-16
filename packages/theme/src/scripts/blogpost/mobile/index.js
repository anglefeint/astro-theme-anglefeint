import { createEffectScope } from '../../effects/lifecycle.js';
import { bindOutline } from './outline.js';
export function initMobileTools() {
  const links = document.querySelector('.ai-title-heading > .link-actions');
  const toc = document.querySelector('.ai-article-toc');
  if (!links && !toc) {
    return;
  }
  const media = window.matchMedia('(max-width: 720px)');
  const scope = createEffectScope('mobile article tools');
  let mobile;
  function sync() {
    mobile?.dispose();
    if (!media.matches) {
      return;
    }
    const active = createEffectScope('reading dock');
    mobile = active;
    const dock = document.createElement('aside');
    dock.className = 'article-dock';
    dock.dataset.pagefindIgnore = '';
    document.body.append(dock);
    // Move the existing controls so labels, feedback and sharing stay in sync.
    function move(node) {
      const marker = document.createComment('article control');
      node.before(marker);
      dock.append(node);
      active.add(() => marker.replaceWith(node));
    }
    active.add(() => dock.remove());
    if (toc) {
      move(toc);
    }
    if (links) {
      move(links);
      const feedback = document.getElementById(links.dataset.feedbackId);
      if (feedback) {
        move(feedback);
      }
    }
    if (toc) {
      bindOutline(toc, active);
    }
  }
  scope.listen(media, 'change', sync);
  scope.add(() => mobile?.dispose());
  sync();
  return scope.dispose;
}
