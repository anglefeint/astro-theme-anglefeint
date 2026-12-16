import { vertex, fragment } from './home-mirror-shaders.js';
// A small refracting surface samples the existing rain; it never renders a second rain scene.
const instances = new WeakMap();

export function createHomeMirror(background, { onDispose } = {}) {
  const canvas = document.querySelector('.home-mirror');
  if (!(canvas instanceof HTMLCanvasElement)) {
    return;
  }
  if (instances.has(canvas)) {
    return instances.get(canvas);
  }
  if (canvas.dataset.state === 'repaired') {
    return;
  }

  const mirror = prepareMirror(canvas, background);
  if (!mirror) {
    return;
  }
  const { surface, reduced } = mirror;
  const motion = createMotion();

  function measure() {
    measureMirror(mirror, motion);
  }
  function draw(now) {
    paintMirror(mirror, motion, now, finishRepair);
  }
  function setState(value) {
    if (canvas.dataset.state !== value) {
      canvas.dataset.state = value;
    }
  }
  function finishRepair() {
    setState('repaired');
    surface.hidden = true;
    dispose();
  }
  const unbind = bindMirror(mirror, motion, { measure, draw, setState, finishRepair });
  function dispose() {
    if (motion.disposed) {
      return;
    }
    motion.disposed = true;
    unbind();
    releaseMirror(mirror);
    instances.delete(canvas);
    onDispose?.();
  }
  function pause() {
    if (motion.paused || motion.disposed) {
      return;
    }
    motion.pausedAt = performance.now();
    motion.paused = true;
    motion.hovered = false;
    if (motion.repairStart === undefined) {
      setState('cracked');
    }
  }
  function resume() {
    if (motion.disposed) {
      return;
    }
    if (motion.paused && motion.repairStart !== undefined) {
      motion.repairStart += performance.now() - motion.pausedAt;
    }
    motion.paused = false;
    motion.last = 0;
    if (reduced.matches) {
      motion.blend = 0;
    }
    draw(performance.now());
  }
  const controller = { draw, start: resume, resume, pause, dispose };
  instances.set(canvas, controller);
  return controller;
}

function prepareMirror(canvas, background) {
  const surface = canvas.closest('.home-mirror-surface');
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
  });
  if (!gl) {
    surface.hidden = true;
    return;
  }

  const gpu = setupMirror(gl, surface);
  if (!gpu) {
    return;
  }
  const sample = document.createElement('canvas');
  const ctx = sample.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  return { background, canvas, surface, gl, ...gpu, sample, ctx, reduced, fine };
}

function setupMirror(gl, surface) {
  const shaders = [];
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      shaders.forEach((item) => gl.deleteShader(item));
      gl.deleteProgram(program);
      surface.hidden = true;
      return;
    }
    shaders.push(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    shaders.forEach((item) => gl.deleteShader(item));
    gl.deleteProgram(program);
    surface.hidden = true;
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const locations = Object.fromEntries(
    ['liquid', 'time', 'pointer', 'size', 'seamColor', 'repair', 'signalMotion'].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ])
  );

  return { shaders, program, buffer, texture, locations };
}

function measureMirror({ canvas, sample, gl, locations }, motion) {
  motion.rect = canvas.getBoundingClientRect();
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  const width = Math.round(motion.rect.width * dpr);
  const height = Math.round(motion.rect.height * dpr);
  const resized = canvas.width !== width || canvas.height !== height;
  if (canvas.width !== width) {
    canvas.width = width;
  }
  if (canvas.height !== height) {
    canvas.height = height;
  }
  if (sample.width !== width) {
    sample.width = width;
  }
  if (sample.height !== height) {
    sample.height = height;
  }
  if (resized) {
    gl.viewport(0, 0, width, height);
  }
  const color = getComputedStyle(canvas.closest('main'))
    .borderTopColor.match(/[\d.]+/g)
    ?.map(Number);
  if (color) {
    gl.uniform4f(
      locations.seamColor,
      color[0] / 255,
      color[1] / 255,
      color[2] / 255,
      color[3] ?? 1
    );
  }
}

function paintMirror(mirror, motion, now, finishRepair) {
  const { canvas, gl, locations, reduced } = mirror;
  if (motion.disposed || motion.paused || document.hidden || now - motion.last < 1000 / 30) {
    return;
  }
  const dt = Math.min(100, now - motion.last) / 1000;
  motion.last = now;
  const progress =
    motion.repairStart === undefined ? 0 : Math.min(1, (now - motion.repairStart) / 850);
  if (progress >= 1) {
    finishRepair();
    return;
  }
  const repair = progress * progress * (3 - 2 * progress);
  const opacity = String(1 - repair);
  if (canvas.style.opacity !== opacity) {
    canvas.style.opacity = opacity;
  }
  if (motion.rect.bottom < 0 || motion.rect.top > innerHeight) {
    return;
  }
  motion.blend +=
    (Number(motion.hovered && !reduced.matches) - motion.blend) * (1 - Math.exp(-dt * 4.5));

  sampleRain(mirror, motion);
  gl.uniform1f(locations.liquid, motion.blend);
  gl.uniform1f(locations.time, now / 1000);
  gl.uniform1f(locations.signalMotion, reduced.matches ? 0 : 1);
  gl.uniform1f(locations.repair, repair);
  gl.uniform2fv(locations.pointer, motion.pointer);
  gl.uniform2f(locations.size, motion.rect.width, motion.rect.height);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
}

function bindMirror(
  { canvas, surface, fine, reduced },
  motion,
  { measure, draw, setState, finishRepair }
) {
  function move(event) {
    if (
      motion.repairStart !== undefined ||
      motion.paused ||
      !fine.matches ||
      reduced.matches ||
      event.pointerType === 'touch'
    ) {
      return;
    }
    motion.pointer = [
      (event.clientX - motion.rect.left) / motion.rect.width,
      (event.clientY - motion.rect.top) / motion.rect.height,
    ];
    motion.hovered =
      motion.pointer[0] >= 0 &&
      motion.pointer[0] <= 1 &&
      motion.pointer[1] >= 0 &&
      motion.pointer[1] <= 1;
    setState(motion.hovered ? 'liquid' : 'cracked');
  }
  function leave() {
    if (motion.repairStart !== undefined) {
      return;
    }
    motion.hovered = false;
    setState('cracked');
  }

  function scroll() {
    motion.rect = canvas.getBoundingClientRect();
    leave();
  }

  function mend() {
    if (motion.repairStart !== undefined || motion.disposed || motion.paused) {
      return;
    }
    motion.repairStart = performance.now();
    motion.hovered = false;
    surface.disabled = true;
    setState('repairing');
    if (reduced.matches) {
      finishRepair();
    }
  }

  function clickRegion(event) {
    if (canRepair(event, motion, surface)) {
      mend();
    }
  }
  measure();
  setState('cracked');
  draw(performance.now());
  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerleave', leave);
  document.addEventListener('click', clickRegion);
  surface.addEventListener('click', mend);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', scroll, { passive: true });

  return function unbind() {
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerleave', leave);
    document.removeEventListener('click', clickRegion);
    surface.removeEventListener('click', mend);
    window.removeEventListener('resize', measure);
    window.removeEventListener('scroll', scroll);
  };
}

function releaseMirror({ gl, texture, buffer, program, shaders, canvas, sample }) {
  gl.deleteTexture(texture);
  gl.deleteBuffer(buffer);
  gl.deleteProgram(program);
  shaders.forEach((shader) => gl.deleteShader(shader));

  canvas.height = 0;
  canvas.width = 0;
  sample.height = 0;
  sample.width = 0;
}

function canRepair(event, motion, surface) {
  if (event.detail === 0 || motion.disposed || motion.paused || motion.repairStart !== undefined) {
    return false;
  }
  const interactive = event.target.closest('a, button, input, textarea, select, [contenteditable]');
  if (interactive && interactive !== surface) {
    return false;
  }

  return (
    event.clientX >= motion.rect.left &&
    event.clientX <= motion.rect.right &&
    event.clientY >= motion.rect.top &&
    event.clientY <= motion.rect.bottom
  );
}

function sampleRain({ gl, texture, sample, background, ctx }, motion) {
  ctx.clearRect(0, 0, sample.width, sample.height);
  const sx = background.width / innerWidth,
    sy = background.height / innerHeight;
  if (background.width && background.height) {
    ctx.drawImage(
      background,
      motion.rect.left * sx,
      motion.rect.top * sy,
      motion.rect.width * sx,
      motion.rect.height * sy,
      0,
      0,
      sample.width,
      sample.height
    );
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  if (motion.textureWidth !== sample.width || motion.textureHeight !== sample.height) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sample);
    motion.textureWidth = sample.width;
    motion.textureHeight = sample.height;
  } else {
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sample);
  }
}

function createMotion() {
  return {
    last: 0,
    blend: 0,
    hovered: false,
    disposed: false,
    pointer: [0.69, 0.27],
    paused: false,
    pausedAt: 0,
    textureWidth: 0,
    textureHeight: 0,
  };
}
