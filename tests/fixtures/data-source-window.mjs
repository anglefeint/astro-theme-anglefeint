// Native-window fixture for state/lifecycle tests; no browser or layout acceptance.
export function sourceWindowTemplate(f) {
  const template = f.node('template');
  template.content = { firstElementChild: { cloneNode: () => create() } };
  function create() {
    const viewer = f.node('dialog');
    viewer.hidden = true;
    viewer.show = () => {
      viewer.open = true;
    };
    viewer.close = () => {
      viewer.open = false;
    };
    viewer.getBoundingClientRect = () => ({ left: 200, top: 100, width: 400, height: 300 });
    const fields = new Map([
      ['[data-record-title]', f.node('h2')],
      ['[data-source-frame]', f.node('iframe')],
      ['[data-source-frames]', f.node('div')],
      ['[data-reader-source]', f.node('a')],
      ['[data-source-drag]', f.node('div')],
      ['[data-source-action="close"]', f.node('button')],
    ]);
    fields.forEach((node) => viewer.append(node));
    fields.get('[data-source-frame]').remove();
    fields.get('[data-source-frames]').append(fields.get('[data-source-frame]'));
    viewer.querySelector = (selector) => fields.get(selector) || null;
    return viewer;
  }
  f.window.innerWidth = 1000;
  f.window.innerHeight = 700;
  return template;
}
