export class DomNode extends globalThis.EventTarget {
  constructor(tag = 'div', document) {
    super();
    this.tagName = tag.toUpperCase();
    this.ownerDocument = document;
    this.children = [];
    this.attrs = new Map();
    this.hidden = false;
    this._text = '';
    this.clientHeight = 126;
    this.scrollHeight = 504;
    this.scrollTop = 0;
    const classes = new Set();
    this.classList = {
      add: (...names) => names.forEach((n) => classes.add(n)),
      remove: (...names) => names.forEach((n) => classes.delete(n)),
      contains: (n) => classes.has(n),
      toggle: (n, on) => {
        if (on ?? !classes.has(n)) {
          classes.add(n);
        } else {
          classes.delete(n);
        }
      },
      [Symbol.iterator]: () => classes.values(),
    };
    Object.defineProperty(this, 'className', {
      get: () => [...classes].join(' '),
      set: (value) => {
        classes.clear();
        String(value)
          .split(/\s+/)
          .filter(Boolean)
          .forEach((n) => classes.add(n));
      },
    });
    const values = new Map();
    this.style = {
      setProperty: (k, v) => values.set(k, v),
      getPropertyValue: (k) => values.get(k) || '',
      getPropertyPriority: () => '',
      removeProperty: (k) => values.delete(k),
    };
    this.dataset = {};
    this.paused = true;
    this.ended = false;
    this.loadCount = 0;
    this.pauseCount = 0;
    this.playCount = 0;
  }
  get textContent() {
    return this._text + this.children.map((n) => n.textContent).join('');
  }
  set textContent(value) {
    this._text = String(value);
    this.children = [];
  }
  append(...nodes) {
    for (const node of nodes) {
      this.children.push(node);
      node.parentNode = this;
    }
  }
  appendChild(node) {
    this.append(node);
    return node;
  }
  replaceChildren(...nodes) {
    this._text = '';
    this.children = [];
    this.append(...nodes);
  }
  remove() {
    if (this.parentNode) {
      this.parentNode.children = this.parentNode.children.filter((n) => n !== this);
    }
    this.parentNode = undefined;
  }
  insertAdjacentElement(_where, node) {
    this.parentNode?.append(node);
  }
  getAttribute(key) {
    return this.attrs.get(key) ?? null;
  }
  setAttribute(key, value) {
    this.attrs.set(key, String(value));
  }
  removeAttribute(key) {
    this.attrs.delete(key);
  }
  hasAttribute(key) {
    return this.attrs.has(key);
  }
  toggleAttribute(key, on) {
    if (on) {
      this.setAttribute(key, '');
    } else {
      this.removeAttribute(key);
    }
  }
  get src() {
    return this.getAttribute('src') || '';
  }
  set src(value) {
    this.setAttribute('src', value);
  }
  matches(selector) {
    return selector.startsWith('.')
      ? this.classList.contains(selector.slice(1))
      : this.tagName === selector.toUpperCase();
  }
  closest(selector) {
    if (selector.split(',').some((part) => this.matches(part.trim()))) {
      return this;
    }
    return this.parentNode?.closest(selector) ?? null;
  }
  querySelectorAll(selector) {
    return this.children.flatMap((node) => [
      ...(node.matches(selector) ? [node] : []),
      ...node.querySelectorAll(selector),
    ]);
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
  focus() {
    this.ownerDocument.activeElement = this;
  }
  blur() {
    this.ownerDocument.activeElement = undefined;
  }
  play() {
    this.playCount++;
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.pauseCount++;
    this.paused = true;
  }
  load() {
    this.loadCount++;
  }
}
export function nativeEnvironment(t) {
  const names = [
    'window',
    'document',
    'Element',
    'HTMLElement',
    'ResizeObserver',
    'setTimeout',
    'clearTimeout',
    'matchMedia',
  ];
  const saved = names.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]),
    cleanup = [];
  const document = new DomNode('document');
  document.ownerDocument = document;
  document.hidden = false;
  document.readyState = 'complete';
  document.createElement = (tag) => new DomNode(tag, document);
  const window = new DomNode('window', document),
    frames = new Map(),
    timers = new Map(),
    observers = [];
  let serial = 0;
  window.requestAnimationFrame = (fn) => {
    frames.set(++serial, fn);
    return serial;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);
  window.setTimeout = (fn, delay) => {
    timers.set(++serial, { fn, delay });
    return serial;
  };
  window.clearTimeout = (id) => timers.delete(id);
  installGlobals(window, document, observers);
  t.after(() => {
    cleanup.forEach((fn) => fn());
    for (const [name, value] of saved) {
      if (value) {
        Object.defineProperty(globalThis, name, value);
      } else {
        delete globalThis[name];
      }
    }
  });
  return {
    window,
    document,
    frames,
    timers,
    observers,
    cleanup,
    node: (tag) => document.createElement(tag),
    flush() {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn());
    },
    timer(delay) {
      const entry = [...timers].find(([, v]) => delay === undefined || v.delay === delay);
      if (!entry) {
        throw new Error('Missing timer ' + delay);
      }
      timers.delete(entry[0]);
      entry[1].fn();
    },
    event(target, name, extra = {}) {
      const event = Object.assign(new globalThis.Event(name, { cancelable: true }), extra);
      target.dispatchEvent(event);
      return event;
    },
  };
}

function installGlobals(window, document, observers) {
  Object.assign(globalThis, {
    window,
    document,
    Element: class {
      static [Symbol.hasInstance](value) {
        return value instanceof DomNode && !['DOCUMENT', 'WINDOW'].includes(value.tagName);
      }
    },
    HTMLElement: class {
      static [Symbol.hasInstance](value) {
        return value instanceof DomNode && !['DOCUMENT', 'WINDOW'].includes(value.tagName);
      }
    },
    matchMedia: () => ({ matches: false }),
    setTimeout: window.setTimeout,
    clearTimeout: window.clearTimeout,
    ResizeObserver: class {
      constructor(callback) {
        this.callback = callback;
        observers.push(this);
      }
      observe() {}
      disconnect() {
        this.disconnected = true;
      }
    },
  });
}
