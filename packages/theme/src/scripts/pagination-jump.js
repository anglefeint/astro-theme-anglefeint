// Neutral form behavior; the caller owns markup and visual identity.
export function bindPaginationJump(form) {
  if (!(form instanceof HTMLFormElement) || form.hasAttribute('data-pagination-jump-ready')) {
    return;
  }

  const blogRoot = form.getAttribute('data-blog-root');
  const totalPages = parseInt(form.getAttribute('data-total-pages'), 10);
  const enterToGo = form.getAttribute('data-enter-to-go') !== 'false';
  const input = form.querySelector('.pagination-jump-input');
  form.setAttribute('data-pagination-jump-ready', '');

  function normalizeRoot(root) {
    return root.endsWith('/') ? root : `${root}/`;
  }

  function toHref(pageNum) {
    const root = normalizeRoot(blogRoot);
    return pageNum === 1 ? root : `${root}${pageNum}/`;
  }

  function runJump() {
    const normalized = input.value.replace(/[^\d]/g, '');
    const value = Number.parseInt(normalized || '1', 10);
    if (!Number.isFinite(value)) {
      return;
    }
    const target = Math.max(1, Math.min(totalPages, value));
    const href = toHref(target);
    const jump = new CustomEvent('pagination-jump', {
      detail: href,
      bubbles: true,
      cancelable: true,
    });
    if (form.dispatchEvent(jump)) {
      window.location.assign(href);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runJump();
  });

  if (!enterToGo) {
    input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') {
        return;
      }
      event.preventDefault();
    });
  }
}
