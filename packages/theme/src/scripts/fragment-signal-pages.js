import { createEffectScope } from './effects/lifecycle.js';
import { FRAGMENT_PREVIEW_PAGE_SIZE } from '../utils/fragment-preview-pagination.js';

/** Only same-origin detail links and bounded, text-only preview data reach the DOM. */
export function validateSignalPage(data, { page, totalCount, archiveURL }) {
  const totalPages = Math.ceil(totalCount / FRAGMENT_PREVIEW_PAGE_SIZE);
  if (
    data?.version !== 1 ||
    data.page !== page ||
    data.totalCount !== totalCount ||
    data.totalPages !== totalPages ||
    !Array.isArray(data.entries) ||
    data.entries.length !==
      Math.min(FRAGMENT_PREVIEW_PAGE_SIZE, totalCount - (page - 1) * FRAGMENT_PREVIEW_PAGE_SIZE)
  ) {
    throw new Error('Invalid preview page.');
  }

  function httpURL(value) {
    const url = new URL(value, archiveURL);
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Invalid preview URL.');
    }
    return url;
  }
  return data.entries.map((entry) => {
    const url = httpURL(entry.href);
    const root = new URL(archiveURL);
    const id = url.pathname.slice(root.pathname.length);
    if (
      url.origin !== root.origin ||
      !url.pathname.startsWith(root.pathname) ||
      !/^[A-Za-z0-9]{8}\/$/.test(id) ||
      url.search ||
      url.hash ||
      !Number.isFinite(Date.parse(entry.date))
    ) {
      throw new Error('Invalid preview entry.');
    }
    if (entry.title !== undefined && typeof entry.title !== 'string') {
      throw new Error('Invalid title.');
    }

    validateExcerpt(entry.preview, httpURL);
    return { ...entry, href: url.href };
  });
}

export function initFragmentSignalPages(root) {
  const form = root.querySelector('[data-signal-pager]');
  if (!form) {
    return;
  }
  const input = root.querySelector('[data-signal-page]');
  const previous = root.querySelector('[data-signal-prev]');
  const next = root.querySelector('[data-signal-next]');
  const list = root.querySelector('.fragment-signal-entries');
  const scroll = root.querySelector('.fragment-signal-scroll');
  const status = root.querySelector('[data-signal-page-status]');
  const totalCount = Number(root.dataset.previewTotal);
  const totalPages = Math.ceil(totalCount / FRAGMENT_PREVIEW_PAGE_SIZE);
  if (
    !input ||
    !previous ||
    !next ||
    !list ||
    !scroll ||
    !status ||
    !Number.isSafeInteger(totalCount) ||
    totalCount < 1
  ) {
    return;
  }
  const base = new URL(root.dataset.previewRoot, window.location.href);
  if (base.origin !== window.location.origin) {
    return;
  }
  const archiveURL = new URL('../', base);
  const scope = createEffectScope('fragment signal pages');

  return bindPager(
    { root, form, input, previous, next, list, scroll, status },
    { base, archiveURL, totalCount, totalPages },
    scope
  );
}

function validateExcerpt(preview, httpURL) {
  if (
    !preview ||
    typeof preview.text !== 'string' ||
    preview.text.length > 1500 ||
    (preview.code !== undefined && (typeof preview.code !== 'string' || preview.code.length > 2000))
  ) {
    throw new Error('Invalid excerpt.');
  }
  if (preview.image) {
    httpURL(preview.image.src);
  }
}

function bindPager(
  { root, form, input, previous, next, list, scroll, status },
  { base, archiveURL, totalCount, totalPages },
  scope
) {
  const initialNodes = [...list.childNodes].map((node) => node.cloneNode(true));
  const cache = new Map();
  let current = 1,
    sequence = 0,
    pending;
  const { setInput, syncInputWidth } = pageField(input);
  function update(busy = false) {
    previous.disabled = busy || current === 1;
    next.disabled = busy || current === totalPages;
    setInput(current);
    list.setAttribute('aria-busy', String(busy));
  }

  function stale(token) {
    return scope.disposed || token !== sequence;
  }
  async function go(page) {
    if (!Number.isSafeInteger(page)) {
      setInput(current);
      return;
    }
    page = Math.max(1, Math.min(totalPages, page));
    const token = ++sequence;
    pending?.abort();
    status.hidden = true;
    update(true);
    const request = new AbortController();
    pending = request;
    const timeout = scope.setTimeout(() => request.abort(), 12000);
    try {
      if (page !== 1 && !cache.has(page)) {
        const entries = await loadEntries(page, request.signal, { base, totalCount, archiveURL });
        if (stale(token)) {
          return;
        }
        cache.set(page, entries);
      }
      if (stale(token)) {
        return;
      }
      list.replaceChildren(
        ...(page === 1
          ? initialNodes.map((node) => node.cloneNode(true))
          : renderEntries(cache.get(page), page))
      );
      current = page;
      scroll.scrollTop = 0;
    } catch {
      if (!stale(token)) {
        status.textContent = root.dataset.previewError;
        status.hidden = false;
      }
    } finally {
      scope.clearTimeout(timeout);
      if (!stale(token)) {
        update();
      }
    }
  }

  bindPagerInputs(
    scope,
    { previous, next, input, form },
    { go, setInput, syncInputWidth },
    () => current
  );
  scope.add(() => {
    pending?.abort();
    cache.clear();
  });
  form.hidden = false;
  update();
  return scope.dispose;
}

function bindPagerInputs(
  scope,
  { previous, next, input, form },
  { go, setInput, syncInputWidth },
  currentPage
) {
  scope.listen(previous, 'click', () => void go(currentPage() - 1));
  scope.listen(next, 'click', () => void go(currentPage() + 1));
  scope.listen(input, 'input', syncInputWidth);
  scope.listen(form, 'submit', (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (/^\d+$/.test(value)) {
      void go(Number(value));
    } else {
      setInput(currentPage());
    }
  });
}
async function loadEntries(page, signal, { base, totalCount, archiveURL }) {
  const response = await fetch(new URL(`${page}.json`, base), {
    signal,
    cache: 'no-cache',
  });
  if (!response.ok) {
    throw new Error('Preview unavailable.');
  }
  return validateSignalPage(await response.json(), { page, totalCount, archiveURL });
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function renderEntries(entries, page) {
  return entries.map((entry, index) => {
    const li = element('li');
    const link = element('a', 'fragment-signal-entry');
    link.href = entry.href;
    const meta = element('div', 'fragment-signal-entry-meta');
    const number = element(
      'span',
      'fragment-signal-index',
      String((page - 1) * FRAGMENT_PREVIEW_PAGE_SIZE + index + 1).padStart(2, '0')
    );
    number.setAttribute('aria-hidden', 'true');
    const date = element('time', '', entry.date.slice(0, 10).replaceAll('-', '.'));
    date.dateTime = entry.date;
    meta.append(number, date);
    link.append(meta);
    if (entry.title) {
      link.append(element('strong', '', entry.title));
    }
    if (entry.preview.text) {
      link.append(element('p', '', entry.preview.text));
    }
    if (entry.preview.image) {
      link.append(thumbnail(entry.preview.image));
    }
    if (entry.preview.code) {
      const pre = element('pre', 'fragment-signal-code');
      pre.append(element('code', '', entry.preview.code));
      link.append(pre);
    }
    li.append(link);
    return li;
  });
}

function thumbnail(data) {
  const image = element('img', 'fragment-signal-thumbnail');
  image.src = data.src;
  image.alt = typeof data.alt === 'string' ? data.alt : '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.sizes = '(max-width: 480px) calc(100vw - 4rem), 366px';
  for (const key of ['width', 'height']) {
    if (Number.isSafeInteger(data[key]) && data[key] > 0) {
      image[key] = data[key];
    }
  }
  if (
    typeof data.srcset === 'string' &&
    data.srcset
      .split(',')
      .every((part) =>
        /^\/(?!\/)[^\s,:?#]*_blog-covers\/[a-z0-9-]+\.webp [1-9]\d*w$/.test(part.trim())
      )
  ) {
    image.srcset = data.srcset;
  }

  return image;
}

function pageField(input) {
  function syncInputWidth() {
    input.style.width = `${Math.max(1, Math.min(6, input.value.length))}ch`;
  }
  function setInput(page) {
    input.value = String(page);
    syncInputWidth();
  }
  return { setInput, syncInputWidth };
}
