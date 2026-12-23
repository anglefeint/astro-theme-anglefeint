import { createRain } from '../../effects/glass-rain/scene';
import { createWorkstation } from '../../effects/harbor-environment/workstation';
import type { Playback } from '../../effects/harbor-environment/clock';

export function mountWorkstation(root: HTMLElement, playback: Playback) {
  const scene = root.querySelector<HTMLElement>('.scene')!;
  const workstation = createWorkstation(scene, playback);
  const rain = createRain(scene.querySelector('glass-rain')!, {
    lit: scene.querySelector('img')!,
  });
  return { controllers: rain ? [workstation, rain] : [workstation] };
}
