export function createTerminalLoader({ signal, maxLength = 262144 }) {
  const cache = new Map();
  return {
    async read(file) {
      if (signal.aborted) {
        throw new Error('disposed');
      }
      if (typeof file.content === 'string') {
        if (file.content.length > maxLength) {
          throw new Error('tooLarge');
        }
        return file.content;
      }
      if (cache.has(file.path)) {
        return cache.get(file.path);
      }

      const data = await fetchDocument(file.url, signal, maxLength);
      if (signal.aborted) {
        throw new Error('disposed');
      }
      while (cache.size >= 4) {
        const key = cache.keys().next().value;
        cache.delete(key);
      }
      cache.set(file.path, data.content);
      return data.content;
    },
    dispose() {
      cache.clear();
    },
  };
}

async function fetchDocument(source, signal, maxLength) {
  const url = new URL(source, location.href);
  if (url.origin !== location.origin || !/^https?:$/u.test(url.protocol)) {
    throw new Error('source');
  }
  const response = await fetch(url, { signal, credentials: 'same-origin' });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('source');
  }

  const text = await readStream(response.body, maxLength);
  const data = JSON.parse(text);
  if (typeof data.content !== 'string') {
    throw new Error('source');
  }
  if (data.content.length > maxLength) {
    throw new Error('tooLarge');
  }

  return data;
}

async function readStream(body, maxLength) {
  // Consume a bounded stream, not an unbounded response.json() allocation.
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let text = '',
    bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      bytes += value.byteLength;
      if (bytes > maxLength * 6 + 1024) {
        throw new Error('tooLarge');
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    await reader.cancel().catch(() => {});
  }

  return text;
}
