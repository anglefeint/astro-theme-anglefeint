import { createRain } from '../../effects/glass-rain/scene';
import { createHarborEnvironment } from '../../effects/harbor-environment/environment';
import { createTrain } from '../../effects/harbor-train/train';
import { bindLamp } from './lamp';
import { lampStrength, lensLight } from './lamp-lighting';

export function mountArchive(
  root: HTMLElement,
  playback: { elapsedMs: number; trainSeconds: number }
) {
  const environment = createHarborEnvironment(root, playback);
  const lamp = bindLamp(root.querySelector('harbor-lamp')!, environment);
  const rain = createRain(
    root.querySelector('glass-rain')!,
    { lit: lamp.lit, dark: lamp.dark, sample: lamp.sample, warmth: lampStrength, lensLight },
    createTrain(playback)
  );
  return {
    controllers: rain ? [environment, rain] : [environment],
    onDispose: lamp.dispose,
  };
}
