import { bindPaginationJump } from './pagination-jump.js';
import { randomUnit, selectVisualVariant } from '../utils/random/index.js';
import { applyNeonVariant } from './effects/neon-palette.js';

/** @param {ParentNode} [root] */
export function initCyberPagination(root = document, random = randomUnit) {
  root.querySelectorAll('[data-pagination-component="cyber"]').forEach((wrap) => {
    if (!(wrap instanceof HTMLElement)) {
      return;
    }
    // CyberPagination.astro supplies the resolved, bounded style values.
    const styleEnabled = wrap.dataset.styleEnabled === 'true';
    const styleMode = wrap.dataset.styleMode;
    const variants = Number(wrap.dataset.styleVariants);
    const fixedVariant = Number(wrap.dataset.styleFixedVariant);

    if (wrap.hasAttribute('data-pagination-ready')) {
      return;
    }
    wrap.setAttribute('data-pagination-ready', '');
    const items = wrap.querySelectorAll('.pagination .pg-item');
    function setItem(item, variant) {
      item.className = item.className.replace(/\bpg-var-(?:\d+|random)\b/g, '').trim();
      item.classList.add(`pg-var-${variant}`);
      applyNeonVariant(item, variant);
    }
    if (!styleEnabled || styleMode === 'random' || styleMode === 'fixed') {
      function select() {
        return selectVisualVariant({
          count: variants,
          mode: styleEnabled ? styleMode : 'fixed',
          fixed: styleEnabled ? fixedVariant : 1,
          random,
        });
      }
      const variant = select();
      wrap.className = wrap.className.replace(/\bcyber-pg-v\d+\b/g, '').trim();
      wrap.classList.add(`cyber-pg-v${variant}`);
      applyNeonVariant(wrap, variant);
      items.forEach((item) => setItem(item, select()));
    }

    bindPaginationJump(wrap.querySelector('.pagination-jump'));
  });
}
