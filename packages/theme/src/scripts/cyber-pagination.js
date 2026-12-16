import { bindPaginationJump } from './pagination-jump.js';
import { randomUnit, selectVisualVariant } from '../utils/random/index.js';
import { applyNeonVariant } from './effects/neon-palette.js';

export function initCyberPagination(root = document, random = randomUnit) {
  root.querySelectorAll('[data-pagination-component="cyber"]').forEach((wrap) => {
    if (!(wrap instanceof HTMLElement)) {
      return;
    }
    function toInt(value, fallback) {
      const parsed = Number.parseInt(value ?? '', 10);
      return Number.isFinite(parsed) ? parsed : fallback;
    }
    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    const styleEnabled = wrap.dataset.styleEnabled === 'true';
    const styleMode = wrap.dataset.styleMode || 'random';
    const variants = clamp(toInt(wrap.dataset.styleVariants, 9), 1, 12);
    const fixedVariant = clamp(toInt(wrap.dataset.styleFixedVariant, 1), 1, variants);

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
