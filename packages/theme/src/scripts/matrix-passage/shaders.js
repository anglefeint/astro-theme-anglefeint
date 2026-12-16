import { CROW_MOTION_GLSL } from './crow-motion.js';
import { CODE_RAIN_GLSL } from './code-rain.js';

import { WALL_SIGNAL_COUNT } from './wall-signals.js';

export const vertexSource = `
    attribute vec3 position; attribute vec2 uv; attribute float shade;
    attribute vec4 birdOrigin; attribute vec4 birdState;
    uniform mediump float flowTime;
    uniform float camera; uniform float aspect; uniform float doorAngle; uniform float doorMode; uniform float hinge; uniform float doorway;
    uniform mat4 view; uniform mat4 projection;
    varying vec2 texcoord; varying float brightness; varying float distance; varying vec3 worldPoint; varying vec3 localPoint;
    ${CROW_MOTION_GLSL}
    void main() {
            localPoint = position;
            vec3 point = position;
      if (doorMode > 2.5) {
        point = animateCrow(point, birdOrigin, birdState, flowTime);
      }
      if (doorMode > 0.5 && doorMode < 1.5) {
        float x = point.x - hinge; float z = point.z - doorway;
        point.x = hinge + cos(doorAngle) * x - sin(doorAngle) * z;
        point.z = doorway + sin(doorAngle) * x + cos(doorAngle) * z;
      }
      vec4 cameraPoint = view * vec4(point, 1.0);
      gl_Position = projection * cameraPoint;
      texcoord = uv; brightness = shade; distance = -cameraPoint.z; worldPoint = point;
    }
  `;
export const fragmentSource = `
    precision mediump float;
    uniform sampler2D image; uniform float fade; uniform float flowTime; uniform float figureMode; uniform float surfaceFlow; uniform float wallRain; uniform float roadRain; uniform float lightBoost;
    uniform vec4 signalMotion[${WALL_SIGNAL_COUNT}];
    uniform vec4 signalShape[${WALL_SIGNAL_COUNT}];
    uniform float maskPass; uniform float localRain; uniform vec4 rainMotion; uniform vec4 rainLight; uniform vec4 doorSurface;
    uniform float crowMode;
    uniform float ceilingRain;
    uniform float recolor; uniform vec3 palettePrimary; uniform vec3 paletteAccent;
    varying vec2 texcoord; varying float brightness; varying float distance; varying vec3 worldPoint; varying vec3 localPoint;
    ${CODE_RAIN_GLSL}
    void main() {
      vec2 rainUV = localRain > 0.5 ? vec2((localPoint.x + doorSurface.x) / (2.0 * doorSurface.x), (localPoint.y - doorSurface.y) / doorSurface.z) : texcoord;
      vec2 sampleUV = rainUV;
      float rainHead = 0.0;
      float rainTrail = 0.0;
      float wallLight = 1.0;
      float roadLight = 1.0;
      vec3 emission = vec3(0.0);
      if (figureMode > 0.5) {
        sampleUV *= vec2(0.35, 0.3);
        float speed = 0.038 + 0.012 * sin(texcoord.x * 23.0);
        sampleUV.y -= flowTime * speed;
      } else if (wallRain > 0.5) {
        vec4 rain = sampleCodeRain(rainUV, localPoint.xz, localRain);
        sampleUV.y = rain.x; rainHead = rain.y; rainTrail = rain.z; wallLight = rain.w;
      } else if (ceilingRain > 0.5) {
        // Stable world-space lanes: adjoining ceiling panels share the same stream.
        float lane = floor(worldPoint.x * 10.0);
        float seed = rainRandom(lane + 137.0);
        float direction = seed < 0.48 ? -1.0 : 1.0;
        float speed = 0.07 + rainRandom(lane + 61.0) * 0.09;
        sampleUV.y -= flowTime * speed * direction;
        float trail = 1.0 - smoothstep(0.03, 0.30, fract(direction * rainUV.y - flowTime * speed - seed));
        roadLight = 0.62 + rainRandom(lane + 29.0) * 0.36 + trail * 0.28;
      } else if (roadRain > 0.5) {
        float lane = floor(worldPoint.x * 12.0);
        float seed = rainRandom(lane + 91.0);
        float direction = seed < 0.30 ? -1.0 : 1.0;
        float speed = 0.12 + rainRandom(lane + 7.0) * 0.10;
        sampleUV.y -= flowTime * speed * direction;
        float trail = 1.0 - smoothstep(0.02, 0.28, fract(direction * texcoord.y - flowTime * speed - seed));
        float featured = step(0.62, rainRandom(lane + 43.0));
        roadLight = mix(0.42, direction > 0.0 ? 1.55 : 0.80, featured) + trail * featured * 0.45;
      } else if (surfaceFlow > 0.5) {
        float speed = surfaceFlow > 1.5 ? 0.024 : 0.035;
        sampleUV.y -= flowTime * speed;
      }
      vec3 code = texture2D(image, sampleUV).rgb * brightness * lightBoost * roadLight;
      if (wallRain > 0.5) {
        code *= wallLight * (0.72 + rainTrail * 0.60 * rainLight.z);
        code *= vec3(0.78, 1.08, 0.82);
        // Highlight existing glyphs rather than painting solid light streaks.
        code += vec3(0.36, 0.48, 0.39) * rainHead * rainLight.z * min(1.0, code.g * 1.6);
        float side = localRain > 0.5 ? 0.0 : step(0.0, localPoint.x);
        // Signal coordinates have their own clock: neighboring columns cannot shear a cluster.
        for (int i = 0; i < ${WALL_SIGNAL_COUNT}; i++) {
          vec4 motion = signalMotion[i];
          vec4 shape = signalShape[i];
          if (motion.w > 0.0 && abs(shape.w - side) < 0.5) {
            vec2 center = vec2(motion.x, fract(motion.y + flowTime * motion.z));
            vec2 delta = rainUV - center;
            delta.y -= floor(delta.y + 0.5);
            vec2 local = delta / shape.xy;
            float radius = dot(local, local);
            if (radius < 9.0) {
              float core = exp(-radius * 1.6) * motion.w;
              float halo = exp(-radius * 0.48) * motion.w;
              vec2 glyphUV = vec2(rainUV.x + shape.z, rainUV.y - flowTime * motion.z);
              float glyph = smoothstep(0.08, 0.55, texture2D(image, glyphUV).g);
              // A pale multi-glyph center plus real glow even between the glyphs.
              emission += vec3(0.72, 1.0, 0.84) * core * (0.30 + glyph * 1.65);
              emission += vec3(0.12, 0.36, 0.23) * halo;
            }
          }
        }
      }
      if (localRain > 0.5) {
        float handleDistance = length((rainUV - vec2(doorSurface.w, 0.5)) * vec2(1.0, 1.4));
        float anchor = smoothstep(0.045, 0.16, handleDistance);
        code *= mix(0.60, 1.0, anchor);
        emission *= rainLight.w * anchor;
      }
      code += emission;
      if (crowMode > 0.5) {
        // A pale-green body floor keeps the silhouette readable over bright ground code.
        float glyph = smoothstep(0.08, 0.55, texture2D(image, sampleUV).g);
        code = code * 1.5 + vec3(0.12, 0.40, 0.22) + vec3(0.26, 0.38, 0.30) * glyph;
      }
      if (figureMode > 0.5) {
        float pulse = smoothstep(0.93, 0.99, fract(texcoord.y * 0.55 - flowTime * 0.12));
        code += vec3(0.12, 0.22, 0.15) * pulse * min(1.0, code.g * 2.0);
      }
      float mist = min(0.22, max(0.0, distance - 4.0) * 0.02);
      code = mix(code, vec3(0.012, 0.08, 0.022), mist);
      float darkness = 1.0 - smoothstep(20.0, 60.0, distance);
      // The square recedes into deep green while the first corridor retains its intensity.
      float square = smoothstep(6.0, 7.0, worldPoint.z);
      float depthLight = exp(-0.055 * max(0.0, distance - 6.0));
      float backdrop = smoothstep(23.0, 29.0, worldPoint.z);
      float behindOracle = exp(-pow((worldPoint.x + 0.55) / 5.0, 2.0)
                               -pow((worldPoint.y + 0.2) / 4.0, 2.0));
      darkness *= mix(1.0, depthLight, square) * (1.0 - 0.7 * backdrop * behindOracle);
      vec3 result = (maskPass > 0.5 ? emission : code) * darkness * (1.0 - fade);
      if (recolor > 0.5) {
        float intensity = max(result.r, max(result.g, result.b));
        float pale = min(result.r, result.b) / max(0.001, intensity);
        float accent = smoothstep(0.60, 0.95, sin(worldPoint.x * 0.7 + worldPoint.z * 0.32)) * 0.7;
        vec3 tint = mix(palettePrimary, paletteAccent, accent);
        result = mix(tint, vec3(1.0), pale * 0.65) * intensity;
      }
      gl_FragColor = vec4(result, 1.0);
    }
  `;
