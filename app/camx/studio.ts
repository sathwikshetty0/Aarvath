import * as T from 'three';
import { productPixelRatio } from '@/lib/product-resolution';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { city } from './city';
import { parts } from './data';
export const ease = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
function release(scene: T.Object3D) {
  scene.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Line) {
      o.geometry.dispose();
      for (const m of [o.material].flat()) m.dispose();
    }
  });
}
// Softboxes and orbit presets adapted from the supplied offline viewer.
export async function studio(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  invalidate: () => void,
) {
  const { scene: model, animations } = await new GLTFLoader().loadAsync(
    '/camx/CAMX.glb',
  );
  if (signal.aborted) {
    release(model);
    return;
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(27, 1, 0.0002, 6),
    env = new T.Scene();
  env.background = new T.Color(0.085, 0.09, 0.102);
  function soft(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c: [number, number, number],
  ) {
    const o = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide }),
    );
    o.position.set(x, y, z);
    o.lookAt(0, 0, 0);
    env.add(o);
  }
  soft(-3, 3, 3, 4, 2, [6, 6, 6]);
  soft(0, 3, -2, 6, 1, [10, 11, 12]);
  soft(3, 1, -1, 1, 4, [5, 5.6, 6.4]);
  soft(-3, 0, 1, 0.35, 3, [3, 3, 3.3]);
  soft(0.6, 1.55, 3, 1.7, 0.22, [5, 5.2, 5.8]);
  soft(-2, -2, -2, 3, 0.65, [1, 1, 1.2]);
  soft(-1.45, 1.55, 3, 1.2, 1.35, [3.5, 3.7, 4]);
  const pm = new T.PMREMGenerator(renderer),
    map = pm.fromScene(env, 0, 0.1, 20);
  world.environment = map.texture;
  pm.dispose();
  release(env);
  const dl = new T.DirectionalLight(0xf4f8ff, 1.28);
  dl.position.set(-2, 4, 3);
  world.add(dl, model);
  const ctrl = new OrbitControls(cam, canvas);
  ctrl.addEventListener('change', invalidate);
  ctrl.enablePan = false;
  ctrl.minDistance = 0.022;
  ctrl.maxDistance = 2.4;
  const mixer = new T.AnimationMixer(model),
    clip = T.AnimationClip.findByName(animations, 'Explode'),
    action = mixer.clipAction(clip);
  action.setLoop(T.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  const lens = model.getObjectByName('LensTarget')!;
  let town: ReturnType<typeof city> | undefined,
    last = '',
    width = 0,
    height = 0,
    active = -1;
  const hints = Array.from(document.querySelectorAll<HTMLElement>('.cx-pin'));
  const centers = parts.map((group) =>
    group.map(([id, label]) => {
      const node = model.getObjectByName(id)!;
      const center = node.worldToLocal(
        new T.Box3().setFromObject(node).getCenter(v()),
      );
      const materials: T.MeshStandardMaterial[] = [];
      node.traverse((o) => {
        if (
          o instanceof T.Mesh &&
          o.material instanceof T.MeshStandardMaterial
        ) {
          o.material = o.material.clone();
          materials.push(o.material);
        }
      });
      return {
        node,
        center,
        label,
        materials,
        original: materials.map((m) => m.emissive.clone()),
      };
    }),
  );
  signal.addEventListener('abort', () => {
    ctrl.dispose();
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    release(world);
    if (town) release(town.scene);
    map.dispose();
    renderer.dispose();
  });
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      canvas.style.visibility = 'hidden';
    },
    { signal },
  );
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      canvas.style.visibility = '';
    },
    { signal },
  );
  let start = 0;
  return function draw(
    t: number,
    time: number,
    mode: string,
    slider: number,
    x: number,
    y: number,
    still: boolean,
  ) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (width !== w || height !== h) {
      renderer.setDrawingBufferSize(w, h, productPixelRatio(w, h, 2));
      width = w;
      height = h;
      last = '';
    }
    const a = w / h,
      mobile = w < 800 && h > w,
      viewer = mode.startsWith('view');
    ctrl.enabled = viewer;
    const group =
      t > 0.89 && t < 1.56
        ? 3
        : t > 2.12 && t < 4.45
          ? Math.min(2, Math.floor((t - 2.12) / 0.77))
          : -1;
    if (group !== active) {
      centers.forEach((items, k) =>
        items.forEach(({ materials, original }) =>
          materials.forEach((m, i) =>
            m.emissive.copy(
              k === group && group !== 3
                ? new T.Color(0.012, 0.085, 0.26)
                : original[i],
            ),
          ),
        ),
      );
      active = group;
    }
    hints.forEach((el) => (el.hidden = group < 0));
    if (t >= 12.45) {
      town ??= city();
      town.camera.aspect = a;
      town.update(ease((t - 12.45) / 1.9), time);
      renderer.render(town.scene, town.camera);
      return;
    }
    const stage = (l: number, r: number) => ease((t - l) / (r - l));
    const open = viewer ? slider : stage(1.55, 2.65) - stage(4.22, 5.1),
      zoom = stage(5.2, 6.25),
      reveal = stage(0, 1);
    action.paused = false;
    mixer.setTime(open * clip.duration);
    model.rotation.set(
      0,
      mode === 'film'
        ? (-0.12 + x * 0.09) * (1 - reveal) -
            3.65 * stage(0.42, 1.35) +
            3.15 * stage(1.35, 2.1) +
            0.5 * stage(4.2, 5.1)
        : 0,
      0,
    );
    model.updateMatrixWorld(true);
    const target = lens.getWorldPosition(v());
    cam.clearViewOffset();
    cam.aspect = a;
    if (!start) start = performance.now();
    const intro = still ? 1 : ease((performance.now() - start) / 1100);
    renderer.toneMappingExposure = 1.12 * (0.23 + 0.77 * intro);
    world.environmentRotation.y = zoom * 0.7;
    if (viewer) {
      if (last !== mode) {
        const fit = Math.max(0.88, 1.05 / a),
          center = v(0.014, 0.003, 0).lerp(v(0, 0.003, 0.01), open);
        ctrl.target.copy(center);
        cam.position.copy(
          v(0.145, 0.086, 0.35)
            .lerp(v(0.59, 0.223, 0.32), open)
            .multiplyScalar(fit)
            .add(center),
        );
        if (mode === 'viewLens') {
          ctrl.target.copy(target);
          cam.position.copy(target).add(v(0, 0, 0.105 * Math.max(1, 1 / a)));
        }
        if (mode === 'viewRear')
          cam.position.copy(v(-0.126, 0.075, -0.36).multiplyScalar(fit));
      }
      ctrl.update();
    } else {
      const hero = mode === 'film' ? 1 - reveal : 0;
      const center = v(0.014, 0.004, 0)
        .applyQuaternion(model.quaternion)
        .lerp(v(0, 0.003, 0.01), open)
        .lerp(target, stage(4.55, 5.25));
      const fit = Math.max(0.8, 1.04 / a);
      const offset = v(0.12, 0.072, 0.378)
        .multiplyScalar(fit)
        .lerp(v(0.57, 0.205, 0.36).multiplyScalar(fit), open);
      offset.lerp(
        v(0.1, 0.061 + y * 0.022, 0.32)
          .normalize()
          .multiplyScalar(
            Math.max(0.202, (mobile ? Math.max(0.37, 0.54 * a) : 0.66) / a),
          ),
        hero,
      );
      if (mode === 'final') offset.set(0, 0.02, 0.33 * fit);
      offset
        .lerp(v(0, 0, 0.4 * fit), stage(4.5, 5.21))
        .multiplyScalar(Math.pow(0.003 / (0.4 * fit), zoom));
      cam.position.copy(center).add(offset);
      cam.lookAt(center);
      cam.setViewOffset(
        w,
        h,
        -w * (mobile ? 0 : 0.219) * hero,
        -h *
          ((mobile ? Math.min(0.192, 0.27 - 0.13 * a) : 0.005) * hero +
            0.075 * reveal * (1 - stage(5, 5.45)) +
            0.006 * Math.sin(time) * hero),
        w,
        h,
      );
    }
    last = mode;
    // Preserve depth precision for the closely spaced lettering and lens rings.
    // Only the macro lens transition needs a sub-millimetre near plane.
    const distance = cam.position.distanceTo(viewer ? ctrl.target : target);
    cam.near = T.MathUtils.clamp(distance * 0.1, 0.0002, 0.05);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    if (group >= 0)
      centers[group].forEach(({ node, center, label }, i) => {
        const point = node.localToWorld(center.clone()).project(cam),
          el = hints[i];
        const px = ((point.x + 1) * w) / 2,
          py = ((1 - point.y) * h) / 2;
        const tx = w * (mobile ? 0.19 + i * 0.31 : 0.15 + i * 0.35),
          ty = h * (i === 1 ? 0.79 : mobile ? 0.33 : 0.31);
        el.style.left = tx + 'px';
        el.style.top = ty + 'px';
        el.firstElementChild!.textContent = label;
        const line = el.lastElementChild as HTMLElement;
        line.style.width = Math.hypot(px - tx, py - ty) + 'px';
        line.style.transform =
          'rotate(' + Math.atan2(py - ty, px - tx) + 'rad)';
      });
    renderer.render(world, cam);
  };
}
