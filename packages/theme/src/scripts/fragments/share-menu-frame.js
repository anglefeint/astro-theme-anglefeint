const namespace = 'http://www.w3.org/2000/svg';
let frameSerial = 0;

// The surface clip and its single armor ring share one perimeter.
const outer = [
  [0, 7],
  [6.5, 2],
  [37, 2],
  [45, 0],
  [55, 0],
  [63, 2],
  [93.5, 2],
  [100, 7],
  [99, 30],
  [99.6, 45],
  [99, 60],
  [100, 93],
  [93.5, 98],
  [63, 98],
  [55, 100],
  [45, 100],
  [37, 98],
  [6.5, 98],
  [0, 93],
  [1, 60],
  [0.4, 45],
  [1, 30],
];
const inner = [
  [3, 10],
  [8, 6],
  [37, 6],
  [45, 4],
  [55, 4],
  [63, 6],
  [92, 6],
  [97, 10],
  [96.5, 30],
  [97, 45],
  [96.5, 60],
  [97, 90],
  [92, 94],
  [63, 94],
  [55, 96],
  [45, 96],
  [37, 94],
  [8, 94],
  [3, 90],
  [3.5, 60],
  [3, 45],
  [3.5, 30],
];
const contour = (points) => `M${points.map((point) => point.join(' ')).join('L')}Z`;
export const FRAGMENT_SHARE_OUTLINE = `polygon(${outer.map(([x, y]) => `${x}% ${y}%`).join(',')})`;

// Bevel bands interpolate inside the armor, never offset outside its silhouette.
const inset = (amount) =>
  outer.map(([x, y], index) => [
    x + (inner[index][0] - x) * amount,
    y + (inner[index][1] - y) * amount,
  ]);
const band = (from, to) => contour(inset(from)) + contour(inset(to));

export function createFragmentShareFrame(doc) {
  const svg = doc.createElementNS(namespace, 'svg');
  for (const [name, value] of Object.entries({
    class: 'fragment-share-menu__frame',
    viewBox: '0 0 100 100',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    focusable: 'false',
  }))
    svg.setAttribute(name, value);
  const clipId = `fragment-share-armor-${++frameSerial}`;
  const defs = doc.createElementNS(namespace, 'defs');
  const clip = doc.createElementNS(namespace, 'clipPath');
  clip.setAttribute('id', clipId);
  clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
  const mask = doc.createElementNS(namespace, 'path');
  mask.setAttribute('d', contour(outer) + contour(inner));
  mask.setAttribute('clip-rule', 'evenodd');
  clip.append(mask);
  defs.append(clip);
  for (const [name, stops] of [
    [
      'metal',
      [
        ['0%', 'lit'],
        ['32%', 'body'],
        ['57%', 'shade'],
        ['77%', 'body'],
        ['100%', 'shade'],
      ],
    ],
    [
      'glint',
      [
        ['0%', 'glint'],
        ['34%', 'muted'],
        ['55%', 'shade'],
        ['84%', 'muted'],
        ['100%', 'shade'],
      ],
    ],
  ]) {
    const gradient = doc.createElementNS(namespace, 'linearGradient');
    gradient.setAttribute('id', `${clipId}-${name}`);
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '100%');
    for (const [offset, tone] of stops) {
      const stop = doc.createElementNS(namespace, 'stop');
      stop.setAttribute('offset', offset);
      stop.setAttribute('class', `fragment-share-menu__metal-${tone}`);
      gradient.append(stop);
    }
    defs.append(gradient);
    svg.style.setProperty(`--fragment-share-${name}`, `url(#${clipId}-${name})`);
  }
  svg.append(defs);
  const surface = doc.createElementNS(namespace, 'g');
  surface.setAttribute('clip-path', `url(#${clipId})`);
  svg.append(surface);
  for (const [kind, d] of [
    ['armor', contour(outer) + contour(inner)],
    ['bevel-light', band(0.13, 0.28)],
    ['bevel-shadow', band(0.7, 0.93)],
    ['seams', 'M18 0 18.8 8M81.2 0 82 8M18.8 92 18 100M82 100 81.2 92'],
    ['wear', 'M10 4.8 12 4.7M23 4.6 26 4.6M97.9 26 98.1 28M73 95.5 76 95.4'],
    ['cloak', 'M4 11 8 5 25 5M75 95 92 95 96 89'],
  ]) {
    const path = doc.createElementNS(namespace, 'path');
    path.setAttribute('class', `fragment-share-menu__${kind}`);
    path.setAttribute('d', d);
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    surface.append(path);
  }
  return svg;
}
