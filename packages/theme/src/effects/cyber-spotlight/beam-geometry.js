// Build-time geometry only. Rotate each original square-clipped light into a
// tight local box, retaining its original pivot and finite far edge.
export function spotlightBeamGeometry(side) {
  let limits;
  if (side === 'left') {
    limits = [122, 139];
  } else if (side === 'right') {
    limits = [213, 230];
  } else {
    throw new RangeError('Unknown spotlight side');
  }
  const angle = (limits[0] + limits[1]) / 2 - 90;
  const radians = (angle * Math.PI) / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  function ray(degrees) {
    const theta = (degrees * Math.PI) / 180;
    const x = Math.sin(theta);
    const y = -Math.cos(theta);
    const reach = 1 / Math.max(Math.abs(x), Math.abs(y));
    return [x * reach, y * reach];
  }
  const source = [[0, 0], ray(limits[0]), [side === 'left' ? 1 : -1, 1], ray(limits[1])];
  const points = source.map(([x, y]) => [x * cosine + y * sine, -x * sine + y * cosine]);
  const width = Math.max(...points.map(([x]) => x));
  const top = Math.min(...points.map(([, y]) => y));
  const height = Math.max(...points.map(([, y]) => y)) - top;
  return { angle, width, height, top, pivot: -top / height, points };
}

export function spotlightBeamStyle(side, { clip = true } = {}) {
  const { angle, width, height, top, pivot, points } = spotlightBeamGeometry(side);
  function number(value) {
    return Number(value.toFixed(12));
  }
  const polygon = points
    .map(([x, y]) => `${number((x / width) * 100)}% ${number(((y - top) / height) * 100)}%`)
    .join(',');
  return [
    `--beam-angle:${angle}deg`,
    `--beam-width:${number(width)}`,
    `--beam-height:${number(height)}`,
    `--beam-top:${number(top)}`,
    `--beam-pivot:${number(pivot * 100)}%`,
    ...(clip ? [`clip-path:polygon(${polygon})`] : []),
  ].join(';');
}
