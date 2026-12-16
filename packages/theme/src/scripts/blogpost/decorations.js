import { mountAnimationVisibility } from '../effects/animation-visibility.js';

export function initArticleDecorations() {
  const nodes = document.querySelectorAll('.ai-block-cursor, .hero-frame-dot, .ai-thinking-dots');
  const visibility = mountAnimationVisibility(nodes);
  const events = new AbortController();
  const thinking = document.querySelector('.ai-thinking-dots');
  const previous = thinking?.getAttribute('data-thinking-done');
  thinking?.addEventListener(
    'animationend',
    (event) => {
      if (event.target === thinking && event.animationName === 'ai-thinking-fade') {
        thinking.setAttribute('data-thinking-done', '');
      }
    },
    { signal: events.signal }
  );
  return () => {
    events.abort();
    visibility.dispose();
    if (thinking) {
      if (previous === null) {
        thinking.removeAttribute('data-thinking-done');
      } else {
        thinking.setAttribute('data-thinking-done', previous);
      }
    }
  };
}
