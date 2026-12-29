// Keep the larger silhouettes in the margins, with one upper-right pass near the fleet.
const lanes = [
  { y: 48, size: 56, seconds: 24, progress: 0.39 },
  { y: 25, size: 48, seconds: 20, progress: 0.45 },
  { y: 23, size: 23, seconds: 34, progress: 0.61 },
  { y: 62, size: 66, seconds: 22, progress: 0.84 },
  { y: 67, size: 28, seconds: 31, progress: 0.19 },
  { y: 17, size: 19, seconds: 29, progress: 0.73 },
];

export function createRockField(layer: HTMLElement) {
  const rocks = lanes.map((lane, index) => {
    const node = document.createElement('span');
    node.className = 'space-rock';
    node.style.backgroundPosition = `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%`;
    layer.append(node);
    return { node, pass: newPass(node, index, 0, lane.progress) };
  });

  return function update(time: number, compact: boolean) {
    const count = compact ? 2 : rocks.length;
    for (let i = 0; i < count; i++) {
      const rock = rocks[i];
      if (time >= rock.pass.end) {
        rock.pass = newPass(rock.node, i, time + 1000 + Math.random() * 3500, 0);
      }
      const { start, duration, x, y, dx, dy, spin } = rock.pass;
      const progress = (time - start) / duration;
      if (progress <= 0) {
        rock.node.style.opacity = '0';
        continue;
      }
      const style = rock.node.style;
      style.opacity = String(Math.min(1, progress / 0.12, (1 - progress) / 0.22));
      style.transform = `translate(${x + dx * progress}vw, ${y + dy * progress}vh)
        translate(-50%, -50%) rotate(${spin * (progress - 0.5)}deg)`;
    }
  };
}

function newPass(node: HTMLElement, index: number, time: number, progress: number) {
  const lane = lanes[index];
  node.style.setProperty('--size', Math.round(lane.size * (0.85 + Math.random() * 0.3)) + 'px');
  const duration = lane.seconds * (850 + Math.random() * 300);
  const start = time - duration * progress;
  const left = index % 2 === 0;
  const outward = Math.random() < 0.5;
  const edge = left ? 0 : 100;
  const distance = (left ? 1 : -1) * (16 + Math.random() * 9);
  const rise = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 10);
  return {
    start,
    end: start + duration,
    duration,
    x: outward ? edge + distance : edge,
    y: lane.y + Math.random() * 8 - 4 - rise / 2,
    dx: outward ? -distance : distance,
    dy: rise,
    spin: (Math.random() - 0.5) * 100,
  };
}
