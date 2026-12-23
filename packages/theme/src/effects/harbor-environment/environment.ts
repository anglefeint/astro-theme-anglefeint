import { createLayer } from './sequence';
import { createClock, type Playback } from './clock';

export function createHarborEnvironment(scene: HTMLElement, playback: Playback) {
  return createClock(playback, createLayer(scene, 'on'), createLayer(scene, 'off'));
}
