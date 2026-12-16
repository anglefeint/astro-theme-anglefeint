import { Buffer } from 'node:buffer';

// Parse only the authored spotlight recipe. Fail rather than silently rasterize
// unsupported CSS if its color syntax changes in a future design.
export function parseSpotlightGradient(css) {
  const palette = Object.fromEntries(
    [...css.matchAll(/--beam-(soft|mid|core):\s*(\d+),\s*(\d+),\s*(\d+)/g)].map(
      ([, name, r, g, b]) => [name, [Number(r), Number(g), Number(b)]]
    )
  );
  const stops = [
    { degrees: 81.5, rgba: [0, 0, 0, 0] },
    ...[...css.matchAll(/rgba\(var\(--beam-(soft|mid|core)\),\s*([\d.]+)\)\s*([\d.]+)deg/g)].map(
      ([, name, alpha, degrees]) => ({
        degrees: Number(degrees),
        rgba: [...palette[name], Number(alpha)],
      })
    ),
    { degrees: 98.5, rgba: [0, 0, 0, 0] },
  ];
  if (
    !css.includes('transparent 0deg 81.5deg') ||
    !css.includes('transparent 98.5deg 360deg') ||
    stops.length !== 7 ||
    stops.some((s, i) => i && s.degrees <= stops[i - 1].degrees)
  ) {
    throw new Error('Spotlight gradient recipe changed; review the texture generator.');
  }
  return stops;
}

export function sampleSpotlight(stops, degrees) {
  if (degrees <= stops[0].degrees || degrees >= stops.at(-1).degrees) {
    return [0, 0, 0, 0];
  }
  const end = stops.findIndex((s) => s.degrees >= degrees);
  const a = stops[end - 1],
    b = stops[end];
  const t = (degrees - a.degrees) / (b.degrees - a.degrees);
  const alpha = a.rgba[3] * (1 - t) + b.rgba[3] * t;
  return [
    ...[0, 1, 2].map((i) => (a.rgba[i] * a.rgba[3] * (1 - t) + b.rgba[i] * b.rgba[3] * t) / alpha),
    alpha,
  ];
}

function inside(points, x, y) {
  let sign = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(cross) < 1e-12) {
      continue;
    }
    const next = Math.sign(cross);
    if (sign && next !== sign) {
      return false;
    }
    sign = next;
  }
  return true;
}

export function rasterizeSpotlight(geometry, stops, width) {
  const height = Math.round((width * geometry.height) / geometry.width);
  const data = Buffer.alloc(width * height * 4);
  const offsets = [
    [0.25, 0.25],
    [0.75, 0.25],
    [0.25, 0.75],
    [0.75, 0.75],
  ];
  function samplePixel(px, py) {
    const sum = [0, 0, 0, 0];
    for (const [ox, oy] of offsets) {
      const x = ((px + ox) / width) * geometry.width;
      const y = geometry.top + ((py + oy) / height) * geometry.height;
      if (!inside(geometry.points, x, y)) {
        continue;
      }
      const rgba = sampleSpotlight(stops, (Math.atan2(x, -y) * 180) / Math.PI);
      for (let i = 0; i < 3; i++) {
        sum[i] += rgba[i] * rgba[3];
      }
      sum[3] += rgba[3];
    }
    return sum;
  }
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const sum = samplePixel(px, py);
      const i = (py * width + px) * 4;
      if (!sum[3]) {
        continue;
      }

      for (let c = 0; c < 3; c++) {
        data[i + c] = Math.round(sum[c] / sum[3]);
      }
      data[i + 3] = Math.round((sum[3] / offsets.length) * 255);
    }
  }
  return { data, width, height, channels: 4 };
}
