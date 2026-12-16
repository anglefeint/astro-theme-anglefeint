import { RAIN_PROFILES } from './rain-profiles.js';
import { passageCamera } from './camera.js';
import { createSignalGlow } from './signal-glow.js';
import { vertexSource, fragmentSource } from './shaders.js';
// Owns GPU allocation, drawing and disposal; receives a completed scene.
export function createPassageRenderer(canvas, scene, ...resources) {
  const [materials, palette, viewport] = resources;
  return mountRenderer(canvas, scene, { materials, palette, viewport });
}
export function mountRenderer(canvas, scene, { materials, palette, viewport }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) {
    throw new Error('Perspective renderer unavailable');
  }
  const width = viewport?.width ?? innerWidth,
    height = viewport?.height ?? innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, width < 721 ? 1 : 1.5);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const program = linkProgram(gl);
  const uniforms = sceneUniforms(gl, program, scene, { width, height, palette });
  const textures = materials.map((material) => uploadTexture(gl, material));
  function uploadGroup(group) {
    return createGroup(gl, scene, group);
  }
  const groups = scene.groups.map(uploadGroup);

  const layout = bindLayout(gl, program, scene);
  gl.enable(gl.DEPTH_TEST);
  const background = palette?.recolor ? [0, 0, 0] : [0.001, 0.012, 0.003];
  gl.clearColor(...background, 1);
  const glow = createSignalGlow(gl, canvas.width, canvas.height, width < 721);
  let courtyardVisible = false;

  const resources = { gl, materials, textures, uniforms, layout };
  const { cameraUniform, viewUniform, projectionUniform, fadeUniform, maskPass } = uniforms;
  const { doorAngle, flowTime } = layout;
  function renderScene(target, mask) {
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(0, 0, target?.width ?? canvas.width, target?.height ?? canvas.height);
    gl.clearColor(...(mask ? [0, 0, 0] : background), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(maskPass, mask ? 1 : 0);

    for (const group of groups) {
      // The closed door occludes the courtyard in both the color and glow passes.
      if (group.behindDoor && !courtyardVisible) {
        continue;
      }
      drawGroup(resources, group);
    }
  }
  function draw({ distance, angle, elapsed, eyeY, pitch, yaw }) {
    courtyardVisible = angle !== 0;
    gl.useProgram(program);
    const camera = passageCamera({ distance, eyeY, pitch, yaw }, width / height);
    gl.uniformMatrix4fv(viewUniform, false, camera.view);
    gl.uniformMatrix4fv(projectionUniform, false, camera.projection);
    gl.uniform1f(cameraUniform, distance);
    gl.uniform1f(doorAngle, angle);
    gl.uniform1f(fadeUniform, 0);
    gl.uniform1f(flowTime, elapsed);
    if (glow) {
      glow.draw(renderScene);
    } else {
      renderScene(null, false);
    }
  }
  let disposed = false;
  draw.addGroups = (additional) => {
    if (disposed) {
      return;
    }
    for (const group of additional) {
      if (!groups.some((existing) => existing.id === group.id)) {
        groups.push(uploadGroup(group));
      }
    }
  };
  draw.dispose = () => {
    if (disposed) {
      return;
    }
    disposed = true;
    releaseResources(gl, program, { glow, textures, groups });
  };
  return draw;
}

function linkProgram(gl) {
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error('Corridor shader failed');
    }
    return shader;
  }
  const program = gl.createProgram();

  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error('Corridor program failed');
  }
  gl.useProgram(program);

  return program;
}

function sceneUniforms(gl, program, scene, { width, height, palette }) {
  gl.uniform1f(gl.getUniformLocation(program, 'recolor'), palette?.recolor ? 1 : 0);
  gl.uniform3fv(
    gl.getUniformLocation(program, 'palettePrimary'),
    palette?.primary ?? [0.38, 1, 0.5]
  );
  gl.uniform3fv(
    gl.getUniformLocation(program, 'paletteAccent'),
    palette?.accent ?? [0.69, 1, 0.75]
  );
  const cameraUniform = gl.getUniformLocation(program, 'camera');
  const viewUniform = gl.getUniformLocation(program, 'view');
  const projectionUniform = gl.getUniformLocation(program, 'projection');
  const maskPass = gl.getUniformLocation(program, 'maskPass');
  const fadeUniform = gl.getUniformLocation(program, 'fade');
  gl.uniform1f(gl.getUniformLocation(program, 'aspect'), width / height);
  gl.uniform1i(gl.getUniformLocation(program, 'image'), 0);
  const signalMotion = gl.getUniformLocation(program, 'signalMotion[0]');
  const signalShape = gl.getUniformLocation(program, 'signalShape[0]');
  const localRain = gl.getUniformLocation(program, 'localRain');
  const rainMotion = gl.getUniformLocation(program, 'rainMotion');
  const rainLight = gl.getUniformLocation(program, 'rainLight');
  const { doorHalf, doorTop, floor } = scene.dimensions;
  gl.uniform4fv(gl.getUniformLocation(program, 'doorSurface'), [
    doorHalf,
    doorTop,
    floor - doorTop,
    1 - 0.22 / (2 * doorHalf),
  ]);

  return {
    cameraUniform,
    viewUniform,
    projectionUniform,
    maskPass,
    fadeUniform,
    signalMotion,
    signalShape,
    localRain,
    rainMotion,
    rainLight,
  };
}

function uploadTexture(gl, material) {
  const handle = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, handle);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, material.canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    material.mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR
  );
  if (material.mipmap) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_2D);
    const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
    if (anisotropy) {
      gl.texParameterf(
        gl.TEXTURE_2D,
        anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
      );
    }
  }
  return handle;
}

function createGroup(gl, scene, group) {
  return {
    id: group.id,
    mode: group.mode,
    behindDoor: Boolean(group.behindDoor),
    profile: RAIN_PROFILES[group.rain],
    signals: group.rain === 'door' ? scene.doorSignals : scene.wallSignals,
    staticCode: Boolean(group.staticCode),
    roadRain: Boolean(group.roadRain),
    lightBoost: group.lightBoost ?? 1,
    stride: group.stride ?? 24,
    buffers: makeBuffers(gl, group.batches, group.stride),
  };
}

function makeBuffers(gl, valuesList, stride = 24) {
  return valuesList.map((values) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    return { buffer, count: values.length / (stride / 4) };
  });
}

function bindLayout(gl, program, scene) {
  const figureMode = gl.getUniformLocation(program, 'figureMode');
  const crowMode = gl.getUniformLocation(program, 'crowMode');
  const surfaceFlow = gl.getUniformLocation(program, 'surfaceFlow');
  const flowTime = gl.getUniformLocation(program, 'flowTime');
  const wallRain = gl.getUniformLocation(program, 'wallRain');
  const roadRain = gl.getUniformLocation(program, 'roadRain');
  const ceilingRain = gl.getUniformLocation(program, 'ceilingRain');
  const lightBoost = gl.getUniformLocation(program, 'lightBoost');
  const doorMode = gl.getUniformLocation(program, 'doorMode');
  const doorAngle = gl.getUniformLocation(program, 'doorAngle');
  gl.uniform1f(gl.getUniformLocation(program, 'hinge'), scene.doorway.hinge);
  gl.uniform1f(gl.getUniformLocation(program, 'doorway'), scene.doorway.depth);
  const attributes = [
    ['position', 3, 0],
    ['uv', 2, 12],
    ['shade', 1, 20],
  ].map(([name, size, offset]) => ({
    location: gl.getAttribLocation(program, name),
    size,
    offset,
  }));
  const birdAttributes = [
    ['birdOrigin', 24],
    ['birdState', 40],
  ].map(([name, offset]) => ({ location: gl.getAttribLocation(program, name), offset }));

  return {
    figureMode,
    crowMode,
    surfaceFlow,
    flowTime,
    wallRain,
    roadRain,
    ceilingRain,
    lightBoost,
    doorMode,
    doorAngle,
    attributes,
    birdAttributes,
  };
}

function drawGroup(resources, entry) {
  const { gl, uniforms, layout } = resources;
  const { localRain, rainMotion, rainLight, signalMotion, signalShape } = uniforms;
  const { roadRain, lightBoost, doorMode, figureMode, crowMode } = layout;
  const { mode, profile, signals, roadRain: road, lightBoost: boost } = entry;
  gl.uniform1f(localRain, profile?.local ? 1 : 0);
  if (profile) {
    gl.uniform4fv(rainMotion, profile.motion);
    gl.uniform4fv(rainLight, profile.light);
    gl.uniform4fv(signalMotion, signals.motion);
    gl.uniform4fv(signalShape, signals.shapes);
  }
  gl.uniform1f(roadRain, road ? 1 : 0);
  gl.uniform1f(lightBoost, boost);
  gl.uniform1f(doorMode, mode);
  gl.uniform1f(figureMode, mode === 2 ? 1 : 0);
  gl.uniform1f(crowMode, mode === 3 ? 1 : 0);

  drawBuffers(resources, entry);
}

function drawBuffers(
  { gl, materials, textures, uniforms, layout },
  { buffers: group, mode, profile, staticCode, stride }
) {
  const { localRain } = uniforms;
  const { ceilingRain, wallRain, surfaceFlow } = layout;
  for (let i = 0; i < group.length; i++) {
    if (!group[i].count) {
      continue;
    }
    gl.uniform1f(ceilingRain, materials[i].name === 'ceiling' && !staticCode ? 1 : 0);
    gl.uniform1f(localRain, profile?.local && materials[i].flow ? 1 : 0);
    gl.uniform1f(wallRain, profile && materials[i].flow ? 1 : 0);
    gl.uniform1f(
      surfaceFlow,
      mode === 2 || staticCode || materials[i].name === 'ceiling' ? 0 : materials[i].flow
    );
    gl.bindTexture(gl.TEXTURE_2D, textures[i]);
    gl.bindBuffer(gl.ARRAY_BUFFER, group[i].buffer);

    bindAttributes(gl, layout, mode, stride);
    gl.drawArrays(gl.TRIANGLES, 0, group[i].count);
  }
}

function bindAttributes(gl, { attributes, birdAttributes }, mode, stride) {
  for (const attr of attributes) {
    gl.enableVertexAttribArray(attr.location);
    gl.vertexAttribPointer(attr.location, attr.size, gl.FLOAT, false, stride, attr.offset);
  }
  for (const attr of birdAttributes) {
    if (mode === 3) {
      gl.enableVertexAttribArray(attr.location);
      gl.vertexAttribPointer(attr.location, 4, gl.FLOAT, false, stride, attr.offset);
    } else {
      gl.disableVertexAttribArray(attr.location);
      gl.vertexAttrib4f(attr.location, 0, 0, 0, 0);
    }
  }
}

function releaseResources(gl, program, { glow, textures, groups }) {
  glow?.dispose();
  for (const texture of textures) {
    gl.deleteTexture(texture);
  }
  for (const group of groups) {
    for (const { buffer } of group.buffers) {
      gl.deleteBuffer(buffer);
    }
  }
  for (const shader of gl.getAttachedShaders(program)) {
    gl.deleteShader(shader);
  }
  gl.deleteProgram(program);
}
