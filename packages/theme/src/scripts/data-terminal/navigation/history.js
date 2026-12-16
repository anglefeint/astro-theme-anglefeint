import { parseRoute } from './parse.js';
import { navigationUrl } from './serialize.js';

export function createNavigation({ base, signal, restore }) {
  function read() {
    const route = parseRoute(new URL(location.href), base);
    // Search spans collections. Only this history entry knows the original shell directory.
    const origin = window.history.state?.dlBeforeSearch;
    if (route.query && origin) {
      return { ...route, category: origin.category, cwd: origin.cwd };
    }
    return route;
  }
  let last = location.href;
  // A traversal can deliver both events. pushState itself delivers neither.
  function onChange() {
    if (last === location.href) {
      return;
    }
    last = location.href;
    restore(read(), window.history.state?.dlBeforeSearch);
  }
  window.addEventListener('popstate', onChange, { signal });
  window.addEventListener('hashchange', onChange, { signal });
  return {
    read,
    push(state, pane, beforeSearch) {
      const url = navigationUrl(state, pane, base, location.href);
      if (url.href !== location.href) {
        window.history.pushState(beforeSearch ? { dlBeforeSearch: beforeSearch } : null, '', url);
        last = url.href;
      }
      return read();
    },
  };
}
