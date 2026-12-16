export class Node extends globalThis.EventTarget {
  constructor() {
    super();
    this.attrs = new Map();
    this.classes = new Set();
    this.classList = {
      add: (...names) => names.forEach((name) => this.classes.add(name)),
      remove: (...names) => names.forEach((name) => this.classes.delete(name)),
      contains: (name) => this.classes.has(name),
      toggle: (name, on) => (on ? this.classes.add(name) : this.classes.delete(name)),
    };
    this.style = {};
    this.dataset = {};
    this.children = [];
    this.one = new Map();
    this.many = new Map();
    this.textContent = '';
    this.hidden = false;
    this.inert = false;
  }
  querySelector(selector) {
    return this.one.get(selector) || null;
  }
  querySelectorAll(selector) {
    return this.many.get(selector) || [];
  }
  getAttribute(name) {
    return this.attrs.get(name) ?? null;
  }
  setAttribute(name, value) {
    this.attrs.set(name, String(value));
  }
  removeAttribute(name) {
    this.attrs.delete(name);
  }
  toggleAttribute(name, on) {
    if (on) {
      this.setAttribute(name, '');
    } else {
      this.removeAttribute(name);
    }
  }
  append(...nodes) {
    this.children.push(...nodes);
  }
  replaceChildren(...nodes) {
    this.children = nodes;
  }
  focus() {
    this.focused = true;
  }
  click() {
    this.dispatchEvent(new globalThis.Event('click'));
  }
}

export function environment(t) {
  const doc = new Node();
  doc.body = new Node();
  doc.head = new Node();
  doc.createElement = () => new Node();
  const ids = new Map();
  doc.getElementById = (id) => ids.get(id) || null;
  const win = new Node();
  win.clearTimeout = globalThis.clearTimeout;
  win.scrollY = 0;
  const originals = new Map();
  const cleanup = [];
  function install(name, value) {
    originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  install('document', doc);
  install('window', win);
  install('HTMLElement', Node);
  install('requestAnimationFrame', () => 1);
  install('cancelAnimationFrame', () => {});
  win.setTimeout = globalThis.setTimeout;
  win.requestAnimationFrame = globalThis.requestAnimationFrame;
  win.cancelAnimationFrame = globalThis.cancelAnimationFrame;
  install('matchMedia', () => ({ matches: true }));
  install('location', { pathname: '/en/about/', hash: '' });
  install('localStorage', { getItem: () => null, setItem() {} });
  t.after(() => {
    cleanup.forEach((dispose) => dispose());
    originals.forEach((descriptor, name) => {
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        delete globalThis[name];
      }
    });
  });
  return { doc, win, ids, install, cleanup };
}
