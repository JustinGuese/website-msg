/**
 * Which shape buffer each scene state draws. States: 0 summit, 1-5 services,
 * 6 horizon, 7 contact (summit again), 8 software, 9 quant.
 */
export const BUFFER_OF = [0, 1, 2, 3, 4, 5, 6, 0, 7, 8];
export const BUFFERS = 9;
export const STATES = BUFFER_OF.length;

const attributes = Array.from({ length: BUFFERS }, (_, i) => `attribute vec4 aP${i};`).join('\n');
const picks = BUFFER_OF.map((buffer, state) => `if (i == ${state}) return aP${buffer};`).join('\n  ');

export const vertex = /* glsl */ `
${attributes}
attribute float aSeed;
uniform float uMix, uTime, uIntro, uSize, uAspect;
uniform int uFrom, uTo;
uniform vec2 uPointer;
uniform mat4 uMat[${STATES}];
uniform float uDim[${STATES}];
varying float vTone, vAlpha;

vec4 pick(int i) {
  ${picks}
  return aP0;
}

void main() {
  // Particles leave one shape and reach the next at slightly different moments.
  float fp = smoothstep(0.0, 1.0, clamp(uMix * 1.5 - aSeed * 0.5, 0.0, 1.0));
  vec4 a = pick(uFrom);
  vec4 b = pick(uTo);
  vec3 p = mix((uMat[uFrom] * vec4(a.xyz, 1.0)).xyz, (uMat[uTo] * vec4(b.xyz, 1.0)).xyz, fp);

  float burst = sin(fp * 3.14159265);
  p += vec3(sin(aSeed * 91.0 + uTime), cos(aSeed * 57.0 + uTime * 1.3), sin(aSeed * 33.0 - uTime)) * burst * 0.55;
  p.y += sin(uTime * 0.8 + aSeed * 40.0) * 0.014;

  vec3 chaos = vec3(sin(aSeed * 1234.5), cos(aSeed * 987.6), sin(aSeed * 456.7)) * vec3(10.0, 7.0, 5.0);
  p = mix(chaos, p, smoothstep(0.0, 1.0, clamp(uIntro * 1.7 - aSeed * 0.7, 0.0, 1.0)));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  vec2 ndc = gl_Position.xy / gl_Position.w;
  float near = smoothstep(0.28, 0.0, length((ndc - uPointer) * vec2(uAspect, 1.0)));

  float spark = step(0.965, aSeed);
  vTone = clamp(mix(a.w, b.w, fp) + near * 0.5, 0.0, 1.0);
  vAlpha = mix(uDim[uFrom], uDim[uTo], uMix) * (0.55 + 0.45 * spark + near * 0.5)
    * (0.85 + 0.15 * sin(uTime * 2.0 + aSeed * 200.0));
  gl_PointSize = uSize * (1.0 + spark * 1.5 + near * 1.2) * (10.0 / -mv.z);
}
`;

export const fragment = /* glsl */ `
precision highp float;
varying float vTone, vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 deep = vec3(0.12, 0.36, 0.62);
  vec3 glacier = vec3(0.45, 0.85, 0.92);
  vec3 ice = vec3(0.90, 0.96, 1.00);
  vec3 alpen = vec3(1.00, 0.53, 0.33);
  vec3 c = mix(deep, glacier, smoothstep(0.0, 0.38, vTone));
  c = mix(c, ice, smoothstep(0.38, 0.62, vTone));
  c = mix(c, alpen, smoothstep(0.66, 0.92, vTone));
  c += pow(a, 6.0) * 0.35;
  gl_FragColor = vec4(c, a * vAlpha);
}
`;
