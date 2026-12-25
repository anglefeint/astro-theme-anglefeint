import { createLayer } from '../../effects/harbor-environment/sequence';
import { createClock } from '../../effects/harbor-environment/clock';
import { createRain } from '../../effects/glass-rain/scene';

const cityWidth = 10192,
  cityHeight = 896,
  shoreline = 516;
const bandHeight = 3;
// Keep extra reflections on the leading edge between weather frames.
const margin = 96;

function shift(node: HTMLElement, x: number) {
  node.style.transform = 'translate3d(' + x + 'px,0,0)';
}

function reflection(city: HTMLImageElement, sea: HTMLCanvasElement) {
  const ctx = sea.getContext('2d')!;
  let scale = 0,
    span = 0,
    sourceHeight = 0,
    elapsed = 0;
  let x = 0,
    painted = 0;
  const rows: { y: number; sourceY: number; drift: number; phase: number }[] = [];

  function resize(width: number, height: number, zoom: number, top: number) {
    scale = zoom;
    const w = width + margin * scale;
    const density = Math.min(devicePixelRatio, 2048 / w, Math.sqrt(1152000 / (w * height)));
    sea.width = Math.round(w * density);
    sea.height = Math.max(1, Math.round(height * density));
    size(sea, w, height, top);
    span = w / scale;
    sourceHeight = (bandHeight * height) / (scale * sea.height);
    rows.length = 0;
    for (let y = 0; y < sea.height; y += bandHeight) {
      const t = y / sea.height;
      rows.push({ y, sourceY: shoreline + (t * height) / scale, drift: 4.4 * t, phase: t * 360 });
    }
    painted = -1;
  }
  function paint(dt: number) {
    if (!scale || sea.hidden || !city.naturalWidth) return;
    elapsed += dt;
    const start = Math.max(0, x - margin);
    const sx = city.naturalWidth / cityWidth,
      sy = city.naturalHeight / cityHeight;
    const a = elapsed * 1.45,
      b = elapsed * 2.1,
      c = elapsed * 0.91;
    for (const row of rows) {
      const d = row.phase;
      const wave =
        Math.sin(0.37 * d + a) + 0.52 * Math.sin(0.83 * d - b) + 0.45 * Math.sin(0.147 * d - c);
      ctx.drawImage(
        city,
        Math.max(0, Math.min(cityWidth - span, start + wave * row.drift)) * sx,
        Math.min(cityHeight - sourceHeight, row.sourceY + wave * 1.35) * sy,
        span * sx,
        sourceHeight * sy,
        0,
        row.y,
        sea.width,
        bandHeight
      );
    }
    if (painted !== start) {
      painted = start;
      shift(sea, (start - x) * scale);
    }
  }
  function move(left: number) {
    x = left;
    if (sea.hidden) return;
    if (painted < 0 || x < painted || x > painted + margin) paint(0);
    else shift(sea, (painted - x) * scale);
  }
  return { resize, move, paint };
}

function size(element: HTMLElement, w: number, h: number, y: number) {
  Object.assign(element.style, { width: w + 'px', height: h + 'px', top: y + 'px' });
}

export function scenery(root: HTMLElement, anchors: number[]) {
  const el = (id: string) => root.querySelector<HTMLElement>('#' + id)!;
  const city = root.querySelector<HTMLImageElement>('#city')!;
  const sea = root.querySelector<HTMLCanvasElement>('#sea')!;
  const surface = reflection(city, sea);
  const view = el('view'),
    panorama = el('panorama'),
    sky = el('sky'),
    water = el('tide'),
    rail = el('rail'),
    post = el('post');
  const atmosphere = createClock({ elapsedMs: 0 }, createLayer(view, 'on'));
  let wind = 0.045,
    targetWind = wind;
  const rain = createRain(
    root.querySelector('glass-rain')!,
    { lit: city, warmth: (_x, y, _w, h) => (y > h * 0.4 ? 0.55 : 0.1) },
    (_, seconds) => {
      wind += (targetWind - wind) * (1 - Math.exp(-5 * seconds));
      surface.paint(seconds);
    },
    () => wind
  );
  let width = 0,
    scale = 0,
    position = 0;
  let offsets: number[] = [];
  function move(value: number) {
    position = value;
    if (!width) return;
    const i = Math.min(Math.floor(position), offsets.length - 2);
    const x = offsets[i] + (offsets[i + 1] - offsets[i]) * (position - i);
    const travel = (offsets[0] - x) * scale;
    const progress = (offsets[0] - x) / (offsets[0] - offsets[offsets.length - 1]);
    shift(panorama, -x * scale);
    shift(sky, (-0.49 + progress * 0.455) * width);
    shift(water, (-0.3 + progress * 0.245) * width);
    shift(rail, ((travel * 13) % width) - width);
    shift(post, (((progress * 28 + 0.8) % 1) * 1.65 - 0.18) * width);
    surface.move(x);
  }
  const observer = new ResizeObserver(() => {
    width = view.clientWidth;
    const height = view.clientHeight;
    if (!width || !height) return;
    scale = Math.max(width / 1792, height / cityHeight);
    const crop = (cityHeight * scale - height) * 0.55;
    const horizon = shoreline * scale - crop;
    size(panorama, cityWidth * scale, cityHeight * scale, -crop);
    size(sky, 1.52 * width, height * 0.38, 0);
    size(water, width * 1.36, height - horizon, horizon);
    surface.resize(width, height - horizon, scale, horizon);
    offsets = anchors.map((x) =>
      Math.max(0, Math.min(cityWidth - width / scale, x - width / scale / 2))
    );
    move(position);
  });
  observer.observe(view);
  return {
    move,
    speed(value: number) {
      targetWind = 0.045 + 0.16 * Math.tanh(value * 0.4);
    },
    weather(active: boolean, compact: boolean) {
      sea.hidden = !active;
      if (active && !compact) atmosphere.resume();
      else atmosphere.pause();
      if (active) rain?.resume();
      else rain?.pause();
    },
    dispose() {
      observer.disconnect();
      rain?.dispose();
      atmosphere.dispose();
    },
  };
}
