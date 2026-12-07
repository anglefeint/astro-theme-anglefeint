import { createEffectScope } from '../effects/lifecycle.js';

export function initArticleChrome() {
  const header = document.querySelector('body > header');
  const main = document.querySelector('main.ai-content');
  const toast = document.querySelector('.ai-stage-toast');
  if (!header || !main) return;
  const scope = createEffectScope('article-chrome');
  const update = () => {
    const height = `${header.getBoundingClientRect().height}px`;
    main.style.setProperty('--article-nav-height', height);
    // The fixed toast is a sibling of main and cannot inherit main's custom property.
    toast?.style.setProperty('--article-nav-height', height);
  };
  const observer = new ResizeObserver(update);
  observer.observe(header);
  // Cached articles retain their reading/effect state; only refresh the chrome offset.
  scope.listen(window, 'pageshow', update);
  scope.add(() => {
    observer.disconnect();
    main.style.removeProperty('--article-nav-height');
    toast?.style.removeProperty('--article-nav-height');
  });
  update();
  return scope.dispose;
}
