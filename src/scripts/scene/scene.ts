import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  EdgesGeometry,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Object3D,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';
import { BUFFER_OF, BUFFERS, fragment, STATES, vertex } from './shaders';
import { funnel, horizon, lattice, modules, orbits, perimeter, strata, summit, surface, type Shape } from './shapes';
import { placements } from './states';
import { createScrollTrack } from './track';

/** Hands the main thread back so a tap or a frame can run between startup steps. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve));

export async function startScene(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('no-webgl'));
  await pause();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)').matches;
  const count = small ? 12000 : 30000;

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const ico = new IcosahedronGeometry(2.55, 1);
  const edges = new EdgesGeometry(ico, 1);
  const shell = new Float32Array(edges.getAttribute('position').array);
  ico.dispose();
  edges.dispose();

  // In buffer order (see BUFFER_OF).
  const builders: ((n: number) => Shape)[] = [
    summit,
    strata,
    funnel,
    lattice,
    (n) => perimeter(n, shell),
    orbits,
    horizon,
    modules,
    surface,
  ];

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  const targets = Array.from({ length: BUFFERS }, () => new BufferAttribute(new Float32Array(count * 4), 4));
  targets.forEach((target, i) => geometry.setAttribute(`aP${i}`, target));
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) seeds[i] = (Math.sin(i * 12.9898) * 43758.5453) % 1;
  geometry.setAttribute('aSeed', new BufferAttribute(seeds.map(Math.abs), 1));

  const uniforms = {
    uFrom: { value: 0 },
    uTo: { value: 0 },
    uMix: { value: 0 },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uSize: { value: 3 },
    uAspect: { value: 1 },
    uPointer: { value: new Vector2(5, 5) },
    uMat: { value: Array.from({ length: STATES }, () => new Matrix4()) },
    uDim: { value: new Array<number>(STATES).fill(1) },
  };
  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  // One anchor per state carries that shape's placement and its structure lines.
  const anchors = Array.from({ length: STATES }, (_, i) => {
    const anchor = new Object3D();
    const lines = new BufferGeometry();
    const ink = new LineBasicMaterial({
      color: BUFFER_OF[i] === 0 ? 0x5fb6d6 : 0x7fd3e6,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      blending: AdditiveBlending,
    });
    const mesh = new LineSegments(lines, ink);
    anchor.add(mesh);
    scene.add(anchor);
    return { anchor, mesh, ink };
  });

  // Shapes are built when first drawn, the rest one at a time while idle.
  const built = new Set<number>();
  const build = (buffer: number) => {
    if (built.has(buffer)) return;
    built.add(buffer);
    const shape = builders[buffer](count);
    targets[buffer].array.set(shape.points);
    targets[buffer].needsUpdate = true;
    const lines = new BufferAttribute(shape.lines, 3);
    anchors.forEach(({ mesh }, state) => {
      if (BUFFER_OF[state] === buffer) mesh.geometry.setAttribute('position', lines);
    });
  };
  const whenIdle = (task: () => void) =>
    'requestIdleCallback' in window ? requestIdleCallback(task) : setTimeout(task, 200);
  const buildRest = () => {
    const next = targets.findIndex((_, buffer) => !built.has(buffer));
    if (next < 0) return;
    build(next);
    whenIdle(buildRest);
  };

  let narrow = false;
  let halfWidth = 6;
  const track = createScrollTrack();
  const pointer = new Vector2(0, 0);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, small ? 1.5 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    narrow = camera.aspect < 0.95;
    halfWidth = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
    uniforms.uAspect.value = camera.aspect;
    uniforms.uSize.value = (narrow ? 2.5 : 2.9) * ratio * Math.min(1.25, Math.max(0.85, h / 900));
    track.measure();
  };

  let position = 0;
  let start = -1;
  let last = 0;

  const render = (ms: number) => {
    const still = reduced.matches;
    const time = still ? 0 : ms / 1000;
    if (start < 0) start = ms;
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;

    const target = track.read();
    position = still ? Math.round(target) : position + (target - position) * (1 - Math.exp(-dt * 5));
    const { from, to, mix } = track.blend(position);
    build(BUFFER_OF[from]);
    build(BUFFER_OF[to]);
    uniforms.uFrom.value = from;
    uniforms.uTo.value = to;
    uniforms.uMix.value = mix;
    uniforms.uTime.value = time;
    uniforms.uIntro.value = still ? 1 : Math.min(1, (ms - start) / 2600);

    placements(narrow, halfWidth).forEach((at, i) => {
      const { anchor, mesh, ink } = anchors[i];
      anchor.position.set(at.x, at.y, at.z);
      anchor.scale.setScalar(at.scale);
      anchor.rotation.set(at.tilt, at.spin ? time * at.spin + at.turn : Math.sin(time * 0.16) * 0.16 + at.turn, 0);
      anchor.updateMatrix();
      uniforms.uMat.value[i].copy(anchor.matrix);
      uniforms.uDim.value[i] = at.dim;
      const near = from === to ? Number(i === from) : i === from ? 1 - mix * 2.4 : i === to ? 1 - (1 - mix) * 2.4 : 0;
      const weight = Math.max(0, near) * uniforms.uIntro.value ** 3;
      ink.opacity = weight * at.dim * (BUFFER_OF[i] === 0 ? 0.2 : 0.3);
      mesh.visible = weight > 0.001;
    });

    if (!still) {
      camera.position.x += (pointer.x * 0.45 - camera.position.x) * 0.04;
      camera.position.y += (pointer.y * 0.3 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
    }
    renderer.render(scene, camera);
  };

  const loop = () => renderer.setAnimationLoop(reduced.matches ? null : render);
  const once = () => {
    if (reduced.matches) requestAnimationFrame(render);
  };

  // Measure, build the shapes on screen, then compile the shaders off the main thread.
  await pause();
  resize();
  const first = track.blend(Math.round(track.read()));
  build(BUFFER_OF[first.from]);
  build(BUFFER_OF[first.to]);
  await pause();
  // compileAsync logs a warning where the browser cannot compile in parallel.
  if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, camera);

  position = track.read();
  loop();
  once();
  whenIdle(buildRest);
  new ResizeObserver(() => {
    resize();
    once();
  }).observe(document.body);
  addEventListener('resize', () => (resize(), once()));
  addEventListener('scroll', once, { passive: true });
  reduced.addEventListener('change', () => (loop(), once()));
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      uniforms.uPointer.value.copy(pointer);
    },
    { passive: true },
  );
}
