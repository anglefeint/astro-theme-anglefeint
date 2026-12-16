import { contentTools } from './content.js';
import { dlDataTools } from './dldata.js';

// The browser adapter owns only registration and same-origin I/O.
export function createTools(options) {
  return [
    ...contentTools(options),
    ...(options.loadPublic ? dlDataTools(options.loadPublic, options.navigate) : []),
  ];
}

const registered = new WeakSet();
export async function registerTools(context, tools) {
  if (!context?.registerTool || registered.has(context)) {
    return;
  }
  registered.add(context);
  for (const definition of tools) {
    try {
      await context.registerTool(definition);
    } catch (error) {
      console.warn('[WebMCP] Cannot register ' + definition.name, error);
    }
  }
}

export function mount({ index, kinds, dlData, search, searchBundle }, browser = globalThis) {
  const { document, navigator, location } = browser;
  const context = document.modelContext?.registerTool
    ? document.modelContext
    : navigator.modelContext;
  if (!context?.registerTool) {
    return;
  }
  function sameSite(path) {
    const url = new URL(path, location.origin);
    if (url.origin !== location.origin) {
      throw new Error('Expected a same-origin resource');
    }
    return url;
  }
  async function read(path) {
    const response = await browser.fetch(sameSite(path), {
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) {
      throw new Error('Public resource unavailable');
    }
    return response;
  }
  let pending;
  const payload = dlData && document.getElementById('dl-data-payload');
  return registerTools(
    context,
    createTools({
      kinds,
      search,
      searchBundle,
      origin: location.origin,
      loadIndex:
        index &&
        (() =>
          (pending ??= read(index)
            .then((response) => response.json())
            .catch((error) => {
              pending = undefined;
              throw error;
            }))),
      readMarkdown: async (path) => (await read(path)).text(),
      loadPublic: payload ? () => JSON.parse(payload.textContent) : undefined,
      navigate: (path) => location.assign(sameSite(path).href),
    })
  );
}
