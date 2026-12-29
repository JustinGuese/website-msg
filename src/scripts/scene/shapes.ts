/**
 * Target shapes for the particle field. Every generator returns exactly `n`
 * points as xyzw (w = colour tone, 0 deep blue .. 1 alpenglow) plus the line
 * segments that draw its structure once the particles have arrived.
 */
export interface Shape {
  points: Float32Array;
  lines: Float32Array;
}

type Vec = [number, number, number];

/** Small deterministic PRNG so the page looks the same on every load. */
const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const hash = (x: number, z: number) => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const noise = (x: number, z: number) => {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi) + (hash(xi + 1, zi) - hash(xi, zi)) * u;
  const b = hash(xi, zi + 1) + (hash(xi + 1, zi + 1) - hash(xi, zi + 1)) * u;
  return a + (b - a) * v;
};

const ridged = (x: number, z: number) => {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += (1 - Math.abs(noise(x * freq, z * freq) * 2 - 1)) * amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum;
};

const peaks: [cx: number, cz: number, radius: number, height: number][] = [
  [0.6, 0, 2.0, 3.5],
  [-2.9, 0.7, 1.4, 1.9],
  [3.7, -0.5, 1.3, 1.7],
  [-5.6, -1.2, 1.2, 1.1],
];

const elevation = (x: number, z: number) => {
  let h = 0;
  for (const [cx, cz, r, height] of peaks) {
    const d = Math.hypot(x - cx, (z - cz) * 1.15) / r;
    h = Math.max(h, height * Math.exp(-Math.pow(d, 1.3)));
  }
  const n = ridged(x * 0.9 + 3.1, z * 0.9 + 1.7);
  return h * (0.55 + 0.6 * n) + n * 0.45;
};

const set = (out: Float32Array, i: number, p: Vec, tone: number) => {
  out[i * 4] = p[0];
  out[i * 4 + 1] = p[1];
  out[i * 4 + 2] = p[2];
  out[i * 4 + 3] = tone;
};

const lerp = (a: Vec, b: Vec, t: number): Vec => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export function summit(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rows = Math.round(Math.sqrt(n * 0.48));
  const cols = Math.floor(n / rows);
  const rnd = random(11);
  const at = (r: number, c: number): Vec => {
    const x = -7.5 + (15 * c) / (cols - 1);
    const z = -3.6 + (7.2 * r) / (rows - 1);
    return [x, elevation(x, z) - 2.5, z];
  };
  let i = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++, i++) {
      const p = at(r, c);
      const [x, y, z] = p;
      const h = y + 2.5;
      const sunlit = elevation(x, z) > elevation(x + 0.18, z);
      const t = Math.min(1, h / 3.4);
      const tone = t < 0.34 ? 0.08 + t * 0.7 : sunlit ? 0.66 + t * 0.4 : 0.4 + t * 0.2;
      set(points, i, p, Math.min(1, tone));
      if (r % 3 === 0 && c > 0) lines.push(...at(r, c - 1), ...p);
    }
  }
  // Whatever does not fit the grid becomes snow drifting above the ridge.
  for (; i < n; i++) set(points, i, [rnd() * 16 - 8, rnd() * 5 - 0.5, rnd() * 6 - 4], rnd() * 0.5);
  return { points, lines: new Float32Array(lines) };
}

export function strata(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rnd = random(23);
  const layers = 5;
  const [w, d] = [4.4, 2.8];
  const level = (l: number) => -1.8 + l * 0.9;
  for (let i = 0; i < n; i++) {
    if (i % 7 === 0) {
      const x = (Math.floor(rnd() * 5) - 2) * 0.8;
      const z = (Math.floor(rnd() * 3) - 1) * 0.8;
      const y = -1.8 + rnd() * 3.6;
      set(points, i, [x, y, z], 0.55);
    } else {
      const l = i % layers;
      const x = (Math.round(rnd() * 44) / 44 - 0.5) * w;
      const z = (Math.round(rnd() * 28) / 28 - 0.5) * d;
      set(points, i, [x, level(l), z], l === layers - 1 ? 0.95 : 0.15 + l * 0.13);
    }
  }
  for (let l = 0; l < layers; l++) {
    const y = level(l);
    const c: Vec[] = [
      [-w / 2, y, -d / 2],
      [w / 2, y, -d / 2],
      [w / 2, y, d / 2],
      [-w / 2, y, d / 2],
    ];
    c.forEach((p, k) => {
      lines.push(...p, ...c[(k + 1) % 4]);
      if (l < layers - 1) lines.push(...p, p[0], level(l + 1), p[2]);
    });
  }
  return { points, lines: new Float32Array(lines) };
}

/** A wide, noisy intake squeezed into a lean stream: the bill getting smaller. */
export function funnel(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rnd = random(37);
  const radius = (y: number) => 0.14 + 2.3 * Math.pow((y + 2.4) / 4.8, 2.3);
  for (let i = 0; i < n; i++) {
    const t = Math.pow(rnd(), 0.8);
    const y = -2.4 + t * 4.8;
    const a = (i % 14) * ((Math.PI * 2) / 14) + t * 7 + (rnd() - 0.5) * 0.25;
    const r = radius(y) * (1 + (rnd() - 0.5) * 0.12);
    set(points, i, [Math.cos(a) * r, y, Math.sin(a) * r], Math.min(1, Math.max(0.12, 1.05 - t * 1.25)));
  }
  for (let k = 0; k <= 9; k++) {
    const y = -2.4 + (k / 9) * 4.8;
    const r = radius(y);
    for (let s = 0; s < 64; s++) {
      const a = (s / 64) * Math.PI * 2;
      const b = ((s + 1) / 64) * Math.PI * 2;
      lines.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(b) * r, y, Math.sin(b) * r);
    }
  }
  return { points, lines: new Float32Array(lines) };
}

const cubeCorners: Vec[] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];
const cubeEdges = [
  [0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7],
];

/** A 3 x 3 x 3 rack of pods. */
export function lattice(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rnd = random(41);
  const cubes: { c: Vec; hot: boolean }[] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++)
        cubes.push({ c: [x * 1.45, y * 1.45, z * 1.45], hot: hash(x * 3 + z, y * 5 - z) > 0.72 });
  const corner = (c: Vec, k: number, h: number): Vec => [
    c[0] + cubeCorners[k][0] * h,
    c[1] + cubeCorners[k][1] * h,
    c[2] + cubeCorners[k][2] * h,
  ];
  for (let i = 0; i < n; i++) {
    const cube = cubes[i % cubes.length];
    if (rnd() < 0.62) {
      const [a, b] = cubeEdges[Math.floor(rnd() * 12)];
      set(points, i, lerp(corner(cube.c, a, 0.45), corner(cube.c, b, 0.45), rnd()), cube.hot ? 0.95 : 0.35);
    } else {
      const p: Vec = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
      const s = cube.hot ? 0.5 : 0.3;
      set(points, i, [cube.c[0] + p[0] * s, cube.c[1] + p[1] * s, cube.c[2] + p[2] * s], cube.hot ? 1 : 0.55);
    }
  }
  for (const cube of cubes)
    for (const [a, b] of cubeEdges) lines.push(...corner(cube.c, a, 0.45), ...corner(cube.c, b, 0.45));
  return { points, lines: new Float32Array(lines) };
}

/** A model core sealed inside a geodesic perimeter. `shell` is its edge list. */
export function perimeter(n: number, shell: Float32Array): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = Array.from(shell);
  const rnd = random(53);
  const nodes: Vec[] = Array.from({ length: 16 }, (_, k) => {
    const y = 1 - (k / 15) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = k * 2.39996;
    return [Math.cos(a) * r * 1.15, y * 1.15, Math.sin(a) * r * 1.15];
  });
  const edges = shell.length / 6;
  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) {
      const e = Math.floor(rnd() * edges) * 6;
      const p = lerp(
        [shell[e], shell[e + 1], shell[e + 2]],
        [shell[e + 3], shell[e + 4], shell[e + 5]],
        rnd(),
      );
      set(points, i, p, 0.3);
    } else if (i % 6 === 1) {
      const a = nodes[Math.floor(rnd() * 16)];
      const b = nodes[Math.floor(rnd() * 16)];
      set(points, i, lerp(a, b, rnd()), 0.65);
    } else {
      const c = nodes[i % 16];
      const s = 0.3 * rnd();
      set(points, i, [c[0] + (rnd() - 0.5) * s, c[1] + (rnd() - 0.5) * s, c[2] + (rnd() - 0.5) * s], 1);
    }
  }
  nodes.forEach((a, i) => {
    for (const step of [1, 5]) lines.push(...a, ...nodes[(i + step) % 16]);
  });
  return { points, lines: new Float32Array(lines) };
}

export function orbits(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rnd = random(67);
  const rings = [
    { r: 1.0, tx: 0.2, tz: 0.1 },
    { r: 1.45, tx: 1.15, tz: 0.3 },
    { r: 1.9, tx: -0.55, tz: 0.8 },
    { r: 2.3, tx: 0.75, tz: -0.65 },
    { r: 2.7, tx: -0.15, tz: -0.2 },
  ];
  const on = (ring: (typeof rings)[number], a: number): Vec => {
    const x = Math.cos(a) * ring.r;
    const z = Math.sin(a) * ring.r;
    const y1 = -z * Math.sin(ring.tx);
    const z1 = z * Math.cos(ring.tx);
    return [x * Math.cos(ring.tz) - y1 * Math.sin(ring.tz), x * Math.sin(ring.tz) + y1 * Math.cos(ring.tz), z1];
  };
  for (let i = 0; i < n; i++) {
    const k = i % 6;
    if (k === 5) {
      const u = rnd() * 2 - 1;
      const a = rnd() * Math.PI * 2;
      const r = 0.42 * Math.cbrt(rnd());
      const s = Math.sqrt(1 - u * u);
      set(points, i, [Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], 0.9);
      continue;
    }
    const ring = rings[k];
    const agent = rnd() < 0.22;
    const home = k * 1.3 + Math.floor(rnd() * 3) * ((Math.PI * 2) / 3);
    const p = on(ring, agent ? home + (rnd() - 0.5) * 0.14 : rnd() * Math.PI * 2);
    const s = agent ? 0.22 : 0.03;
    set(points, i, [p[0] + (rnd() - 0.5) * s, p[1] + (rnd() - 0.5) * s, p[2] + (rnd() - 0.5) * s], agent ? 1 : 0.32);
  }
  for (const ring of rings)
    for (let s = 0; s < 96; s++)
      lines.push(...on(ring, (s / 96) * Math.PI * 2), ...on(ring, ((s + 1) / 96) * Math.PI * 2));
  return { points, lines: new Float32Array(lines) };
}

export function horizon(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rows = Math.round(Math.sqrt(n * 0.5));
  const cols = Math.floor(n / rows);
  const at = (r: number, c: number): Vec => {
    const x = -11 + (22 * c) / (cols - 1);
    const z = -8 + (11 * r) / (rows - 1);
    const y = -2.7 + Math.sin(x * 0.6) * Math.cos(z * 0.8) * 0.35 + ridged(x * 0.4, z * 0.4) * 0.5;
    return [x, y, z];
  };
  for (let i = 0; i < n; i++) {
    const r = Math.min(rows - 1, Math.floor(i / cols));
    const c = i % cols;
    const p = at(r, c);
    set(points, i, p, hash(r, c) > 0.985 ? 1 : 0.22);
    if (r % 4 === 0 && c > 0 && i < rows * cols) lines.push(...at(r, c - 1), ...p);
  }
  return { points, lines: new Float32Array(lines) };
}

/** Stacked application screens: header, sidebar, tiles. */
export function modules(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rnd = random(71);
  type Rect = { x: number; y: number; z: number; w: number; h: number; tone: number };
  const rects: Rect[] = [];
  const screens = [
    { x: -0.9, y: 0.95, z: -1.5 },
    { x: 0, y: 0, z: 0 },
    { x: 0.9, y: -0.95, z: 1.5 },
  ];
  screens.forEach((s, k) => {
    const add = (x: number, y: number, w: number, h: number, tone: number) =>
      rects.push({ x: s.x + x, y: s.y + y, z: s.z, w, h, tone });
    add(0, 0, 3.8, 2.5, k === 2 ? 0.55 : 0.2 + k * 0.1);
    add(0, 1.03, 3.6, 0.24, 0.55);
    add(-1.42, -0.16, 0.76, 1.9, 0.25);
    for (let col = 0; col < 3; col++) add(-0.52 + col * 0.82, 0.38, 0.68, 0.68, k === 2 && col === 2 ? 1 : 0.5);
    add(0.3, -0.62, 2.32, 0.98, k === 2 ? 0.7 : 0.3);
  });
  const area = rects.reduce((sum, r) => sum + r.w + r.h, 0);
  let i = 0;
  for (const r of rects) {
    const share = Math.floor((n * (r.w + r.h)) / area);
    for (let k = 0; k < share && i < n; k++, i++) {
      let u = rnd() - 0.5;
      let v = rnd() - 0.5;
      const edge = rnd() < 0.7;
      if (edge) rnd() < r.w / (r.w + r.h) ? (v = Math.sign(v) * 0.5) : (u = Math.sign(u) * 0.5);
      set(points, i, [r.x + u * r.w, r.y + v * r.h, r.z], edge ? r.tone : r.tone * 0.6);
    }
    const c: Vec[] = [
      [r.x - r.w / 2, r.y - r.h / 2, r.z],
      [r.x + r.w / 2, r.y - r.h / 2, r.z],
      [r.x + r.w / 2, r.y + r.h / 2, r.z],
      [r.x - r.w / 2, r.y + r.h / 2, r.z],
    ];
    c.forEach((p, k) => lines.push(...p, ...c[(k + 1) % 4]));
  }
  for (; i < n; i++) set(points, i, [rnd() * 6 - 3, rnd() * 4 - 2, rnd() * 4 - 2], 0.2);
  return { points, lines: new Float32Array(lines) };
}

/** A volatility-smile surface with one simulated price path running over it. */
export function surface(n: number): Shape {
  const points = new Float32Array(n * 4);
  const lines: number[] = [];
  const rnd = random(83);
  // u: moneyness, v: time to expiry. The smile is steep near expiry and flattens out.
  const height = (u: number, v: number) => (1.7 * u * u + 0.4 * Math.max(0, -u)) / (0.7 + v) + 0.5 * v - 1.4;
  const at = (u: number, v: number): Vec => [u * 2.5, height(u, v), (v - 0.5) * 3.8];
  const rows = Math.round(Math.sqrt(n * 0.6));
  const cols = Math.floor((n * 0.88) / rows);
  let i = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++, i++) {
      const u = (c / (cols - 1)) * 2 - 1;
      const v = r / (rows - 1);
      const p = at(u, v);
      set(points, i, p, Math.min(0.95, Math.max(0.08, (p[1] + 1.3) / 2.6)));
    }
  }
  const step = 24;
  for (let a = 0; a <= 12; a++) {
    for (let b = 0; b < step; b++) {
      const u = (a / 12) * 2 - 1;
      lines.push(...at(u, b / step), ...at(u, (b + 1) / step));
      lines.push(...at((b / step) * 2 - 1, a / 12), ...at(((b + 1) / step) * 2 - 1, a / 12));
    }
  }
  const path: Vec[] = [];
  let level = 0.6;
  for (let k = 0; k <= 90; k++) {
    level += (rnd() - 0.48) * 0.2;
    path.push([-2.5 + (k / 90) * 5, level, 2.0]);
  }
  for (let k = 1; k < path.length; k++) lines.push(...path[k - 1], ...path[k]);
  for (; i < n; i++) {
    const k = Math.floor(rnd() * 90);
    set(points, i, lerp(path[k], path[k + 1], rnd()), 1);
  }
  return { points, lines: new Float32Array(lines) };
}
