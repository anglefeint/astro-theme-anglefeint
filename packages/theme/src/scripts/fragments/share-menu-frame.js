const namespace = 'http://www.w3.org/2000/svg';
let frameSerial = 0;

// The surface clip and its single armor ring share one perimeter.
const outer = [
  [0, 5],
  [4.5, 2],
  [37, 2],
  [45, 1.3],
  [55, 1.3],
  [63, 2],
  [95.5, 2],
  [100, 5],
  [99, 30],
  [99.6, 45],
  [99, 60],
  [100, 95],
  [95.5, 98],
  [63, 98],
  [55, 98.7],
  [45, 98.7],
  [37, 98],
  [4.5, 98],
  [0, 95],
  [1, 60],
  [0.4, 45],
  [1, 30],
];
const innerContour = [
  [3, 8],
  [6, 6],
  [37, 6],
  [45, 5.3],
  [55, 5.3],
  [63, 6],
  [94, 6],
  [97, 8],
  [96.5, 30],
  [97, 45],
  [96.5, 60],
  [97, 92],
  [94, 94],
  [63, 94],
  [55, 94.7],
  [45, 94.7],
  [37, 94],
  [6, 94],
  [3, 92],
  [3.5, 60],
  [3, 45],
  [3.5, 30],
];
// A deeper material section stays inside the same outer silhouette; no detached rim.
const inner = innerContour.map(([x, y], index) => [
  outer[index][0] + (x - outer[index][0]) * 1.18,
  outer[index][1] + (y - outer[index][1]) * 1.18,
]);
export const FRAGMENT_SHARE_OUTLINE = `polygon(${outer.map(([x, y]) => `${x}% ${y}%`).join(',')})`;

const gradients = [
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
    'bronze',
    [
      ['0%', 'gold-lit'],
      ['28%', 'gold-body'],
      ['72%', 'gold-shade'],
      ['100%', 'shade'],
    ],
  ],
  [
    'glint',
    [
      ['0%', 'glint'],
      ['18%', 'muted'],
      ['30%', 'absent'],
      ['65%', 'absent'],
      ['76%', 'muted'],
      ['85%', 'absent'],
      ['100%', 'muted'],
    ],
  ],
];

export function createFragmentShareFrame(doc) {
  const svg = doc.createElementNS(namespace, 'svg');
  for (const [name, value] of Object.entries({
    class: 'fragment-share-menu__frame',
    viewBox: '0 0 100 100',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    focusable: 'false',
  })) {
    svg.setAttribute(name, value);
  }
  const clipId = `fragment-share-armor-${++frameSerial}`;
  svg.append(createDefinitions(doc, svg, clipId));
  const surface = doc.createElementNS(namespace, 'g');
  surface.setAttribute('clip-path', `url(#${clipId})`);
  svg.append(surface);
  for (const [kind, d] of framePaths()) {
    const path = doc.createElementNS(namespace, 'path');
    path.setAttribute('class', `fragment-share-menu__${kind}`);
    path.setAttribute('d', d);
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    surface.append(path);
  }
  return svg;
}

function createDefinitions(doc, svg, clipId) {
  const defs = doc.createElementNS(namespace, 'defs');
  const clip = doc.createElementNS(namespace, 'clipPath');
  clip.setAttribute('id', clipId);
  clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
  const mask = doc.createElementNS(namespace, 'path');
  mask.setAttribute('d', contour(outer) + contour(inner));
  mask.setAttribute('clip-rule', 'evenodd');
  clip.append(mask);
  defs.append(clip);
  for (const [name, stops] of gradients) {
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
  return defs;
}

function framePaths() {
  return [
    ['armor', contour(outer) + contour(inner)],
    ['bevel-light', band(0.13, 0.28)],
    ['groove', band(0.38, 0.53)],
    ['bevel-shadow', band(0.68, 0.98)],
    [
      'chips',
      'M9 2 12 2 11 3.8 9.5 3.4ZM29 2 31 2 30.5 3.1ZM99 23 100 22 100 26 98.1 25ZM0 66 1.6 67 1.8 70 0 69ZM67 97 71 96.5 72 98 68 98ZM89 97 91 96 92 98 89 98Z',
    ],
    [
      'abrasion',
      'M6 4 9 4M13 3.3 18 3.1M25 4.2 27 4M40 3.6 43 3.6M1.3 23 1.5 26M1.8 72 2.1 76M97.9 12 98.2 16M98 68 98.3 72M8 96.7 13 96.5M33 96.8 35 96.6M70 96 73 96.2M83 96.8 86 96.5',
    ],
    ['seams', 'M18 0 18.8 8M81.2 0 82 8M18.8 92 18 100M82 100 81.2 92'],
    [
      'wear',
      'M10 4.8 12 4.7M23 4.6 26 4.6M97.9 26 98.1 28M73 95.5 76 95.4M2.4 63 2 66M95 3.8 96 4.1',
    ],
    ['cloak', 'M4 11 8 5 25 5M75 95 92 95 96 89'],
    ['energy-shadow', 'M98 39 99 44 98.7 53 97.8 59 97.3 51Z'],
    ['energy-core', 'M98.1 42 98.35 45 98.05 53 97.85 55Z'],
    // Two small fasteners echo the feed's old temple frame without a second rim.
    [
      'corner-fittings',
      'M0.4 5.7 4.8 2.2 8.8 2.2 6.7 3.5 3.4 4.8 1.4 9.4ZM99.6 94.3 95.2 97.8 91.2 97.8 93.3 96.5 96.6 95.2 98.6 90.6Z',
    ],
    ['corner-scrape', 'M1.1 5.9 4.8 3 7.1 2.8M98.9 94.1 95.2 97 92.9 97.2'],
    ['stone-inlay', 'M47.2 2.9 49.7 1.6 52.8 2.7 50.3 4.3Z'],
    ['stone-facet', 'M47.2 2.9 49.7 1.6 50.3 4.3Z'],
    // Tiny inset temple inscriptions stay inside the existing armor clip.
    [
      'sigils',
      'M1.5 36 2.7 39 1.7 42 2.5 45 1.5 48M98.5 52 97.3 55 98.3 58 97.5 61 98.5 64M43 2.4 45 1.6 50 1.6 52 2.4M48 97.6 50 98.4 55 98.4 57 97.6',
    ],
  ];
}

function contour(points) {
  return `M${points.map((point) => point.join(' ')).join('L')}Z`;
}

// Bevel bands interpolate inside the armor, never offset outside its silhouette.
function inset(amount) {
  return outer.map(([x, y], index) => [
    x + (inner[index][0] - x) * amount,
    y + (inner[index][1] - y) * amount,
  ]);
}

function band(from, to) {
  return contour(inset(from)) + contour(inset(to));
}
