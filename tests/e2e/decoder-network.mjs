/* global window */
export function injectFailure() {
  const original = window.SVGElement.prototype.setAttribute;
  window.SVGElement.prototype.setAttribute = function (name, value) {
    if (name === 'cx' && this.closest('[data-network-background]')) {
      window.SVGElement.prototype.setAttribute = original;
      throw new Error('Injected decorative SVG failure');
    }
    return original.call(this, name, value);
  };
}

export function readNetworkGeometry(svg) {
  return Array.from(svg.querySelectorAll('circle, line'), (element) =>
    ['cx', 'cy', 'x1', 'y1', 'x2', 'y2', 'opacity'].map((name) => element.getAttribute(name))
  );
}
