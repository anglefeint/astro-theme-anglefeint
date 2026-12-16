let engine, pendingEngine;
let importAttempt = 0;
export function resetSearch() {
  engine = undefined;
}

export async function searchFiles() {
  const api = await loadEngine();
  const filters = await api.filters?.();
  return Object.keys(filters?.file ?? {});
}

export async function loadEngine(bundle = document.querySelector('[data-search]')?.dataset.bundle) {
  if (!bundle) {
    throw new Error('Search disabled');
  }
  if (engine) {
    return engine;
  }
  if (!pendingEngine) {
    pendingEngine = importEngine(bundle)
      .then((value) => (engine = value))
      .finally(() => {
        pendingEngine = undefined;
      });
  }
  return pendingEngine;
}

// A URL is a lookup key, never a request destination.
export function lookupKey(value) {
  let key = value.trim();
  if (/^(?:https?:\/\/|\/|#|(?:blog|fragments|dldata)\/)/i.test(key)) {
    try {
      const url = new URL(key, 'https://local.invalid/');
      const hash = url.hash.slice(1);
      const record = new URLSearchParams(hash.split('?')[1]).get('record');
      const parts = url.pathname.split('/').filter(Boolean);
      const blogIndex = parts.indexOf('blog');
      const slug = blogIndex < 0 ? parts.at(-1) : parts.slice(blogIndex + 1).join('/');
      key = record || decodeURIComponent(!slug || slug === 'fragments' ? hash : slug);
    } catch {
      return key;
    }
  }
  return key.replace(/^fragment-(?=[a-z0-9]{8}\.md$)/i, '').replace(/\.(md|url)$/i, '');
}

export async function searchSite(term, bundle) {
  const key = lookupKey(term);
  if (!key) {
    return [];
  }
  const api = await loadEngine(bundle);
  return (await api.search(key))?.results ?? [];
}

async function importEngine(bundle) {
  const response = await fetch(`${bundle}anglefeint.json`);
  if (!response.ok) {
    throw new Error('Missing search index');
  }
  const { languages } = await response.json();
  if (
    !languages.some(
      (language) => language.toLowerCase() === document.documentElement.lang.toLowerCase()
    )
  ) {
    return { search: async () => ({ results: [] }) };
  }
  const url = `${bundle}pagefind.js?attempt=${importAttempt++}`;
  return import(/* @vite-ignore */ url);
}
