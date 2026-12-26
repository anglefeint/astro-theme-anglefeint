import { compactQuery } from '../../utils/compact-viewport';
import { bindGuide } from './guide';
import { scenery } from './scenery';

export function mountJourney(root: HTMLElement) {
  const el = (id: string) => root.querySelector<HTMLElement>('#' + id)!;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('nav button'));
  const end = buttons.length - 1;
  const scene = scenery(
    root,
    buttons.map((button) => Number(button.dataset.x))
  );
  const labels = root.dataset;
  const seek = root.querySelector<HTMLInputElement>('#seek')!;
  const exit = root.querySelector<HTMLAnchorElement>('#exit')!;
  const play = el('play'),
    cruise = el('cruise'),
    tunnel = el('tunnel'),
    car = el('marker'),
    passed = el('passed'),
    distance = el('distance');
  const compact = matchMedia(compactQuery);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let position = 0,
    station = 0,
    announced = -1,
    gear = 1,
    velocity = 0,
    dwell = 0,
    frame = 0,
    last = 0;
  let cruising = false,
    crossing = 0,
    paused = reduced.matches,
    express = true;
  const events = new AbortController();
  const options = { signal: events.signal };
  function label(node: HTMLElement, text: string) {
    node.title = text;
    node.setAttribute('aria-label', text);
  }
  function playing() {
    return !paused && station !== end;
  }
  function playback() {
    const state = station === end ? 'replay' : paused ? 'play' : 'pause';
    label(play, labels[state]!);
    play.dataset.state = state;
  }
  const { showStation, reading } = bindGuide(root);
  const pad = (n: number) => String(n).padStart(2, '0');
  function announce() {
    announced = station;
    const button = buttons[station],
      name = button.querySelector('span')!.textContent!,
      localName = button.dataset.label!;
    el('number').textContent =
      pad(station + 1) + ' / ' + pad(buttons.length) + ' · ' + labels.features;
    el('title').textContent = name;
    showStation(station);
    exit.href = button.dataset.href!;
    label(exit, labels.exit + ' · ' + name);
    seek.setAttribute('aria-valuetext', name + ' · ' + localName);
    buttons.forEach((b, i) => {
      b.classList.remove('approaching');
      b.classList.toggle('done', i < station);
      b.setAttribute('aria-current', i === station ? 'step' : 'false');
    });
  }
  function progress() {
    if (announced !== station) announce();
    const fraction = position / end;
    seek.valueAsNumber = position;
    car.style.transform = 'translateX(' + -fraction * 100 + '%)';
    passed.style.transform = distance.style.transform = 'scaleX(' + fraction + ')';
    scene.move(position);
    approach();
  }
  function approach() {
    buttons[station + 1]?.classList.toggle(
      'approaching',
      !express && playing() && position - station > 0.72
    );
  }
  function advance(seconds: number) {
    const remaining = station + 1 - position;
    // Brake only for an actual stop. Velocity is measured in stations per second.
    const target = express && station + 1 < end ? 0.1 : Math.min(0.1, Math.sqrt(0.12 * remaining));
    velocity = Math.max(velocity - 0.06 * seconds, Math.min(target, velocity + 0.06 * seconds));
    position += velocity * seconds;
    if (position >= station + 1) {
      if (!express || station + 1 === end) return jump(station + 1);
      station++;
    }
    scene.speed(velocity * 10 * gear);
    progress();
  }
  function coast(seconds: number) {
    position += seconds * 0.1;
    // A passing tunnel covers both the skyline and its reflection at the wrap.
    if (position >= end - 0.1 || crossing > 0) {
      const elapsed = crossing + seconds;
      if (crossing < 1 && elapsed >= 1) {
        position = (elapsed - 1) * 0.1;
      }
      crossing = elapsed >= 2 ? 0 : elapsed;
      tunnel.hidden = !crossing;
      tunnel.style.transform = 'translateX(' + (crossing - 1) * 90 + '%)';
    }
    position = Math.min(end, position);
    scene.move(position);
  }
  // Coalesce slider input and playback into one position update per display frame.
  let pending = false;
  function tick(now: number) {
    frame = 0;
    const elapsed = last ? (now - last) / 1000 : 0;
    const dt = Math.min(0.1, elapsed);
    last = now;
    if (pending) return jump(seek.valueAsNumber);
    if (cruising) coast(dt);
    else if (playing()) {
      if (dwell <= 0) advance(dt * gear);
      else if (!reading()) dwell -= elapsed;
    }
    schedule();
  }
  function schedule() {
    if (!frame && !document.hidden && (cruising || playing() || pending))
      frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    last = 0;
    scene.weather(!document.hidden && !reduced.matches, compact.matches);
    schedule();
  }
  function jump(value: number) {
    pending = false;
    last = 0;
    position = value;
    station = Math.floor(value);
    velocity = 0;
    dwell = position === station ? Number(buttons[station].dataset.dwell) : 0;
    scene.speed(0);
    playback();
    progress();
    schedule();
  }
  buttons.forEach((button, i) => (button.onclick = () => jump(i)));
  seek.oninput = () => {
    paused = true;
    pending = true;
    schedule();
  };
  root.onkeydown = (event) => {
    if (cruising) {
      if (event.key === 'Escape') {
        setCruise(false);
      }
      return;
    }
    if (
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      (event.target as Element).closest('#train-audio')
    )
      return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = event.key === 'ArrowLeft' ? Math.floor(position) + 1 : Math.ceil(position) - 1;
    jump(Math.min(end, Math.max(0, next)));
    if (event.target !== seek) buttons[station].focus();
  };
  play.onclick = () => {
    paused = playing();
    if (station === end) return jump(0);
    last = 0;
    scene.speed(playing() ? velocity * 10 * gear : 0);
    playback();
    approach();
    schedule();
  };
  for (const id of ['express', 'local'])
    el(id).onclick = () => {
      express = id === 'express';
      approach();
      el('express').ariaPressed = String(express);
      el('local').ariaPressed = String(!express);
    };
  const speed = el('speed');
  speed.onclick = () => {
    gear = gear === 8 ? 1 : gear * 2;
    speed.style.setProperty('--gear', (1 + Math.log2(gear)) * 25 + '%');
    speed.querySelector('span')!.textContent = gear + '×';
  };
  const full = el('full');
  let idleTimer = 0;
  function showFullscreen() {
    full.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => full.classList.add('idle'), 3000);
  }
  function setCruise(active: boolean) {
    cruising = active;
    root.classList.toggle('cruising', active);
    cruise.ariaPressed = String(active);
    label(cruise, active ? labels.guide! : labels.cruise!);
    cruise.focus({ preventScroll: true });
    last = dwell = 0;
    if (active) {
      root.onpointermove = showFullscreen;
      showFullscreen();
      scene.speed(1);
    } else {
      root.onpointermove = null;
      clearTimeout(idleTimer);
      full.classList.remove('idle');
      crossing = 0;
      tunnel.hidden = true;
      station = Math.floor(position);
      velocity = playing() ? 0.1 : 0;
      scene.speed(velocity * 10 * gear);
      progress();
      playback();
    }
    schedule();
  }
  cruise.onclick = () => setCruise(!cruising);
  full.hidden = !document.fullscreenEnabled;
  full.onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
  document.addEventListener(
    'fullscreenchange',
    () => label(full, document.fullscreenElement ? labels.leave! : labels.full!),
    options
  );
  document.addEventListener('visibilitychange', sync, options);
  compact.addEventListener('change', sync, options);
  reduced.addEventListener(
    'change',
    () => {
      paused = true;
      if (cruising) setCruise(false);
      scene.speed(0);
      playback();
      approach();
      sync();
    },
    options
  );
  function enterGuide() {
    const key = location.hash.slice(1);
    const index = buttons.findIndex((button) => button.dataset.station === key);
    if (cruising) setCruise(false);
    jump(Math.max(0, index));
  }
  window.addEventListener('hashchange', enterGuide, options);
  enterGuide();
  sync();
  return () => {
    clearTimeout(idleTimer);
    events.abort();
    cancelAnimationFrame(frame);
    scene.dispose();
  };
}
