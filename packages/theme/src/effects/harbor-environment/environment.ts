import { createLayer } from './sequence';
import { createClock } from './clock';

export function createHarborEnvironment(scene: HTMLElement) {
  return createClock(createLayer(scene, 'on'), createLayer(scene, 'off'));
}
