import { createEffectScope } from '../effects/lifecycle.js';

export function initArticleChrome() {
  const header = document.querySelector('body > header');
  const main = document.querySelector('main.ai-content');
  if (!header || !main) return;
  const scope = createEffectScope('article-chrome');
  const update = () =>
    main.style.setProperty('--article-nav-height', `${header.getBoundingClientRect().height}px`);
  const observer = new ResizeObserver(update);
  observer.observe(header);
  // Cached articles retain their reading/effect state; only refresh the chrome offset.
  scope.listen(window, 'pageshow', update);
  scope.add(() => {
    observer.disconnect();
    main.style.removeProperty('--article-nav-height');
  });
  update();
  return scope.dispose;
}
