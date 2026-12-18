import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { productPixelRatio } from '@/lib/product-resolution';
import { sensors } from './data';
import { makeModule, cable } from './modules';

const { smoothstep: s, clamp, lerp } = T.MathUtils;
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
function dispose(root: T.Object3D) {
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      o.material.map?.dispose();
      o.material.dispose();
    }
  });
}
export function mount(
  root: HTMLElement,
  load: (p: number) => void,
  mode: (m: string) => void,
  change: (i: number) => void,
) {
  const canvas = root.querySelector('canvas')!;
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) {
    mode('fallback');
    return () => {};
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(31, 1, 0.001, 3);
  const controls = new OrbitControls(cam, canvas);
  controls.enablePan = false;
  controls.minDistance = 0.046;
  controls.maxDistance = 1;
  controls.enabled = false;
  const abort = new AbortController(),
    signal = abort.signal;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = Array.from(
    root.querySelectorAll<HTMLElement>('[data-scene]'),
  );
  const windows = sections.map(
    (el) => el.querySelector<HTMLElement>('.tx-window')!,
  );
  const rail = root.querySelector<HTMLElement>('.tx-rail')!;
  const data = root.dataset;
  const pins = Array.from(root.querySelectorAll<HTMLElement>('[data-leader]'));
  const trace = windows[5].querySelector('span')!;
  const sketch = root.querySelector<HTMLElement>('[data-step]')!;
  const caps = root.querySelectorAll<HTMLElement>('.tx-cap');
  let current = -1,
    frame = 0,
    ready = false,
    start = 0,
    prev = 0,
    lastW = 0,
    lastH = 0,
    hover = '',
    spread = 0,
    goal = 0;
  let environment: T.WebGLRenderTarget | undefined;
  const room = new RoomEnvironment(),
    generator = new T.PMREMGenerator(renderer);
  environment = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.58;
  const key = new T.DirectionalLight(0xf5f8ff, 2.1),
    rim = new T.DirectionalLight(0x619fff, 2.5),
    edge = new T.DirectionalLight(0xc4e6ff, 1.25);
  key.position.set(1, 3, 2);
  rim.position.set(-3, 1, -2);
  edge.position.set(1, 1, -3);
  const light = new T.PointLight(0x3b82f6, 0.002, 0.068, 2);
  scene.add(key, rim, edge, light);
  const parts = new Map<
    string,
    {
      group: T.Group;
      center: T.Vector3;
      lift: number;
      mats: T.MeshStandardMaterial[];
    }
  >();
  const board = new T.Group();
  scene.add(board);
  const sheets = Array.from({ length: 4 }, (_, i) => {
    const tex = new T.TextureLoader().load(
      '/tronix/layer' + i + '.png',
      request,
    );
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const mesh = new T.Mesh(
      new T.PlaneGeometry(0.16, 0.115),
      new T.MeshBasicMaterial({
        map: tex,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        color: [0x83bdff, 0x99d9df, 0x498bf6, 0xd1e9ff][i],
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 4 - i;
    scene.add(mesh);
    return mesh;
  });
  const modules = sensors.map((_, i) => makeModule(i));
  const mega = makeModule(11).root,
    esp = makeModule(12).root;
  scene.add(mega, esp);
  modules.forEach((m) => scene.add(m.root));
  const wires: T.Mesh[] = [];
  // D42 segments from Rev A, ordered from the J15 echo pad to J7.13.
  // The overlay projects the back-layer portion through the substrate.
  const points = [
    [145.6, 10],
    [146.8, 11.2],
    [146.8, 33.8],
    [117.2, 63.4],
    [114.4, 66.2],
    [110.8, 62.6],
    [108.8, 62.6],
    [95.4, 62.6],
    [94, 64],
  ].map(([x, z]) => v((x - 80) / 1000, 0.002, (z - 57.5) / 1000));
  const route = new T.CurvePath<T.Vector3>();
  points.slice(1).forEach((p, i) => route.add(new T.LineCurve3(points[i], p)));
  const via = route.getCurveLengths()[5] / route.getLength();
  const overlay = new T.Mesh(
    new T.TubeGeometry(route, 160, 0.00032, 6, false),
    new T.MeshBasicMaterial({
      color: 0x398bff,
      depthTest: false,
      transparent: true,
      toneMapped: false,
    }),
  );
  overlay.renderOrder = 9;
  const pulse = new T.Mesh(
    new T.SphereGeometry(0.00135, 14, 10),
    new T.MeshBasicMaterial({
      color: 0xb6edff,
      transparent: true,
      depthTest: false,
    }),
  );
  pulse.renderOrder = 10;
  scene.add(pulse, overlay);
  let span = 0.16;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.load(
    '/tronix/rev-a.glb',
    ({ scene: model }) => {
      if (signal.aborted) {
        dispose(model);
        return;
      }
      const meshes: T.Mesh[] = [];
      model.traverse((o) => {
        if (o instanceof T.Mesh) meshes.push(o);
      });
      for (const mesh of meshes) {
        const name = mesh.name,
          id = name.startsWith('PCB') ? 'PCB' : name.split('_')[0];
        if (!parts.has(id)) {
          const group = new T.Group();
          board.add(group);
          const lift =
            id === 'PCB'
              ? 0
              : /^J[1-7]$/.test(id)
                ? -0.03
                : id.startsWith('SW')
                  ? 0.066
                  : id[0] === 'D'
                    ? 0.058
                    : id[0] === 'J'
                      ? 0.043
                      : /^[QU]/.test(id)
                        ? 0.032
                        : 0.018;
          parts.set(id, { group, center: v(), lift, mats: [] });
        }
        const p = parts.get(id)!;
        p.group.add(mesh);
        const m = (mesh.material = (
          mesh.material as T.MeshStandardMaterial
        ).clone() as T.MeshStandardMaterial);
        m.side = T.DoubleSide;
        const hex = name.split('_')[1];
        if (hex) m.color.set('#' + hex);
        if (name === 'PCB20' || name === 'PCB107') {
          m.color.set('#0a422b');
          m.roughness = 0.52;
          m.transparent = false;
          m.opacity = 1;
          m.metalness = 0.12;
        }
        if (name === 'PCB255') m.color.set('#f1f3dd');
        if (name === 'PCB178' || hex === 'd5a958' || hex === 'b8c0cc') {
          m.color.set(hex === 'b8c0cc' ? '#d4d8df' : '#e9b957');
          m.metalness = 0.78;
          m.roughness = 0.28;
        }
        if (!mesh.geometry.attributes.normal)
          mesh.geometry.computeVertexNormals();
        p.mats.push(m);
      }
      parts.forEach((p) =>
        new T.Box3().setFromObject(p.group).getCenter(p.center),
      );
      span = new T.Box3().setFromObject(board).getSize(v()).x;
      for (const [i, j] of Array.from([0, 6, 7].entries())) {
        const line = cable(
          parts.get(sensors[j][0])!.center,
          v((i - 1) * 0.062, 0.012, -0.092),
        );
        scene.add(line);
        wires.push(line);
      }
      ready = true;
      start = performance.now();
      mode('live');
      request();
    },
    (e) => {
      if (e.total && !signal.aborted)
        load(Math.round((e.loaded / e.total) * 100));
    },
    () => {
      if (!signal.aborted) mode('fallback');
    },
  );
  function request() {
    if (!frame && !signal.aborted && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const reduced = motion.matches,
      dt = Math.min(0.5, (now - prev) / 1000);
    prev = now;
    const elapsed = (now - start) / 1000,
      time = reduced ? 0 : elapsed;
    const h = innerHeight;
    const rects = windows.map((el) => el.getBoundingClientRect());
    let i = rects.findIndex((r) => r.top <= h * 0.52 && r.bottom >= h * 0.48);
    if (i < 0)
      i = rects.findIndex((r) => r.bottom > h * 0.16 && r.top < h * 0.84);
    if (data.wide === 'true') i = 6;
    const off = i < 0 || root.getBoundingClientRect().bottom < h * 0.55;
    rail.hidden = off;
    canvas.hidden = off || !ready;
    if (off) {
      controls.enabled = false;
      return;
    }
    const entered = current !== i;
    if (entered) {
      current = i;
      change(i);
      hover = '';
    }
    const sec = sections[i].getBoundingClientRect();
    const t = clamp(
      -sec.top /
        Math.max(1, sec.height - sections[i].firstElementChild!.clientHeight),
      0,
      1,
    );
    const p = reduced ? (i === 3 || i === 11 ? 1 : i === 0 ? 0 : 0.58) : t;
    rail.style.setProperty(
      '--progress',
      (100 * (i + t)) / sections.length + '%',
    );
    if (!ready) return;
    if (entered) windows[3].classList.toggle('drawn', i === 3);
    const rect = rects[i],
      w = Math.round(rect.width),
      height = Math.round(rect.height);
    if (!w || !height) return;

    const orbit = i === 6 && data.orbit === 'true';
    controls.enabled = orbit;
    Object.assign(canvas.style, {
      left: rect.left + 'px',
      top: rect.top + 'px',
      width: w + 'px',
      height: height + 'px',
      pointerEvents: orbit ? 'auto' : 'none',
      touchAction: orbit ? 'none' : 'auto',
    });
    if (lastW !== w || lastH !== height) {
      renderer.setDrawingBufferSize(
        w,
        height,
        productPixelRatio(w, height, 1.75),
      );
      lastW = w;
      lastH = height;
    }
    const a = w / height;
    cam.aspect = a;
    const z = (l: number, r: number) => s(p, l, r);
    const layer = Number(data.layer),
      sensor = Number(data.sensor);
    goal =
      i === 3
        ? data.manual === 'null'
          ? z(0.06, 0.82)
          : Number(data.manual === 'true')
        : i === 6
          ? Number(data.open === 'true')
          : i === 11
            ? 1 - z(0, 0.55)
            : 0;
    const k = reduced || entered ? 1 : 1 - Math.exp(-dt * 13);
    spread = lerp(spread, goal, k);
    if (Math.abs(goal - spread) < 0.0005) spread = goal;
    const pos = (id: string) => {
      const item = parts.get(id)!;
      return item.center.clone().add(item.group.position);
    };
    const selected =
      i === 6
        ? hover || data.focus
        : i === 7
          ? sensors[sensor][0]
          : i === 8
            ? 'J16'
            : i === 9
              ? sketch.dataset.ref
              : i === 10
                ? data.pinout
                : i === 2
                  ? ['J15', 'D2', 'J22'][Math.min(2, Math.floor(p * 3))]
                  : '';
    const status =
      i === 0
        ? 'BUSY'
        : i === 5 && p > 0.84
          ? 'PASS'
          : i === 7
            ? data.status
            : i === 8
              ? data.batch
              : i === 9
                ? sketch.dataset.led
                : i === 11
                  ? ['BUSY', 'FAIL', 'PASS'][Math.min(2, Math.floor(p * 3))]
                  : '';
    board.visible = i !== 4;
    const active = ['PASS', 'FAIL', 'BUSY'].indexOf(status || '');
    parts.forEach(({ group, mats, lift }, id) => {
      group.position.y = lift * s(spread, Math.abs(lift) * 3, 1);
      const led = id === 'D' + (active + 1);
      for (const m of mats) {
        m.emissive.set(
          led
            ? [0x26ff75, 0xff2636, 0xff8900][active]
            : id === selected
              ? 0x267aff
              : 0,
        );
        m.emissiveIntensity = led ? 2.8 : 0.72;
      }
    });
    caps.forEach((el, j) => (el.style.opacity = p * 3 >= j ? '1' : '.32'));
    sheets.forEach((sheet, j) => {
      sheet.visible = i === 4 && (!layer || layer === j + 1);
      sheet.position.y = layer
        ? 0
        : (1.5 - j) * 0.029 * (0.35 + 0.65 * z(0, 0.65));
      sheet.material.opacity = layer ? 1 : 0.78;
    });
    const travel = clamp((p - 0.08) / 0.66, 0, 1);
    overlay.visible = pulse.visible = i === 5 || i === 0 || i === 11;
    const progress =
      i === 5
        ? travel
        : i === 11
          ? p
          : reduced
            ? 1
            : Math.min(1, elapsed / 2.2);
    overlay.visible =
      overlay.visible && (i !== 0 || elapsed < 2.2) && (!reduced || i === 5);
    pulse.visible = overlay.visible;
    const end = Math.floor(progress * 160);
    const tail = i === 5 ? 0 : Math.max(0, end - 32);
    overlay.geometry.setDrawRange(tail * 36, (end - tail) * 36);
    overlay.material.opacity = i === 5 ? 0.95 : 0.7 * (1 - progress);
    pulse.position.copy(route.getPoint(progress));
    const caption =
      p < 0.08
        ? 'J15.4 / ECHO'
        : p < 0.74
          ? travel < via
            ? 'D42 / Front signal'
            : 'D42 / Back signal · projected'
          : p < 0.84
            ? 'J7.13 / Mega processing'
            : p < 0.93
              ? 'D1 / PASS · simulated'
              : 'J16 / Wireless result · simulated';
    if (i === 5 && trace.textContent !== caption) trace.textContent = caption;
    const ledId = ['D1', 'D2', 'D3'][active];
    light.position.copy(
      i === 5 && p < 0.8 ? pulse.position : pos(ledId || selected || 'D3'),
    );
    light.position.y += 0.01;
    light.color.set(ledId ? [0x36ff85, 0xff3021, 0xff7800][active] : 0x3b82f6);
    light.intensity = ledId || selected || i === 5 ? 0.00065 : 0;
    const target = v(),
      dir = v(-0.4, 0.83, 0.74);
    let size = span * 1.52;
    const power =
      i === 0 && !reduced ? (1 - z(0, 0.84)) * (1 - s(elapsed, 0.28, 2.45)) : 0;
    if (i === 0) {
      target.lerp(pos('D3'), power);
      size *= 1 - 0.77 * power;
      dir.x += p * 0.48 + 0.04 * Math.sin(time * 0.5);
      dir.y -= power * 0.5;
    }
    if (i === 1) {
      size *= 1.15;
      dir.set(0.14, 1, 0.39);
      target.z = -0.014;
    }
    if (i === 2) dir.set(-0.69 + p * 1.32, 0.77, 0.72);
    if (i === 3 || i === 11) {
      dir.set(0.32 + (i === 11 ? 0.48 * p : 0), 0.37 + (1 - spread) * 0.42, 1);
      target.y = 0.014 * spread;
      size *= 1 + 0.16 * spread + (i === 11 ? p * 0.06 : 0);
    }
    if (i === 4) {
      dir.set(
        layer ? 0 : 0.21 * z(0, 0.6),
        1,
        layer ? 0.001 : 0.48 + 0.94 * z(0, 0.65),
      );
      size = span * (layer ? 1.14 : 1.49);
    }
    if (i === 5) {
      target
        .copy(pulse.position)
        .lerp(pos('D1'), z(0.74, 0.85))
        .lerp(pos('J16'), z(0.9, 1));
      dir.set(0.17 * Math.sin(p * 6), 1, 0.38);
      size = 0.047 + 0.037 * Math.sin(p * Math.PI);
    }
    if (i === 6) {
      dir.set(0, 1, 0.5);
      if (data.view === 'Top') dir.set(0, 1, 0.001);
      if (data.view === 'Bottom') dir.set(0, -1, 0.001);
      if (data.focus) {
        target.copy(pos(data.focus));
        size = 0.087;
      }
      if (spread) {
        dir.z += spread;
        target.y += 0.008 * spread;
      }
    }
    if (i === 7) {
      dir.set(0.04, 1, 0.45);
      target.z = -0.031;
      size = 0.25;
    }
    if (i === 8) {
      const approach = reduced ? 1 : clamp(1 - sec.top / h, 0, 1);
      dir.set(0.26, 1, 0.5);
      target.lerp(pos('J16').add(v(-0.03, 0, -0.004)), approach);
      size = lerp(0.24, 0.122, approach);
      root.style.setProperty(
        '--tilt',
        reduced ? '0deg' : clamp(sec.top / h, 0, 1) * 35 + 'deg',
      );
    }
    if (i === 9) {
      target.copy(pos(selected || 'D1'));
      size = 0.083;
      dir.set(0.22, 1, 0.62);
    }
    if (i === 10) {
      dir.set(0, 1, 0.0001);
      size = 0.18;
    }
    const radius =
      size / Math.min(a, 1.24) / (2 * Math.tan((cam.fov * Math.PI) / 360));
    const destination = dir.normalize().multiplyScalar(radius).add(target);
    // Orbit between opposite faces without crossing the substrate.
    if (i === 6 && !orbit && !reduced && !entered) {
      const prevDir = cam.position.clone().sub(controls.target);
      if (prevDir.lengthSq() > 0) {
        const turn = new T.Quaternion().setFromUnitVectors(
          prevDir.clone().normalize(),
          dir.clone().normalize(),
        );
        const eased = new T.Quaternion().slerp(turn, k);
        controls.target.lerp(target, k);
        cam.position
          .copy(
            prevDir
              .applyQuaternion(eased)
              .setLength(lerp(prevDir.length(), radius, k)),
          )
          .add(controls.target);
        cam.lookAt(controls.target);
      }
    } else if (!orbit) {
      controls.target.lerp(target, k);
      cam.position.lerp(destination, k);
      cam.lookAt(controls.target);
    }
    cam.near = Math.max(
      0.001,
      cam.position.distanceTo(controls.target) * 0.025,
    );
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const moving =
      !orbit &&
      (cam.position.distanceTo(destination) > 0.00005 ||
        controls.target.distanceTo(target) > 0.00005);
    mega.visible = i === 2;
    mega.position.set(-0.029, -0.052 + 0.036 * z(0, 0.65), 0.003);
    esp.visible = i === 8;
    esp.position.set(-0.116, 0.006, -0.033);
    modules.forEach((m, j) => {
      const n = [0, 6, 7].indexOf(j);
      m.root.visible =
        (i === 1 && n >= 0) ||
        (i === 7 && sensor === j) ||
        (i === 9 && j === 8 && selected === 'J20');
      if (!m.root.visible) return;
      if (i === 1) {
        m.root.position.set(
          (n - 1) * (0.062 + 0.022 * (1 - p)),
          0.012 + 0.03 * (1 - p),
          -0.092 + (n === 1 ? -0.018 : 0.025) * (1 - p),
        );
        m.root.rotation.y = (n - 1) * (1 - p) * 1.1;
      } else {
        m.root.rotation.y = 0;
        m.root.position.copy(
          i === 7 ? v(0, 0.009, -0.091) : target.clone().add(v(0, 0.015, 0.02)),
        );
        m.animate(
          i === 7
            ? Number(data.value)
            : parseFloat(sketch.dataset.angle || '0'),
          time,
        );
      }
    });
    wires.forEach((wire) => {
      wire.visible = i === 1 && p > 0.86;
    });
    if (i === 7 && selected) {
      const link = windows[7].querySelector<SVGSVGElement>('.tx-link');
      if (link) {
        link.dataset.connector = selected;
        const from = modules[sensor].root.position.clone().project(cam);
        const to = pos(selected).project(cam);
        const x = ((to.x + 1) * w) / 2,
          y = ((1 - to.y) * height) / 2;
        const start = ((from.x + 1) * w) / 2,
          top = ((1 - from.y) * height) / 2;
        const mid = (top + y) / 2;
        const curve =
          'M' +
          start +
          ' ' +
          top +
          ' C' +
          start +
          ' ' +
          mid +
          ' ' +
          x +
          ' ' +
          mid +
          ' ' +
          x +
          ' ' +
          y;
        link
          .querySelectorAll('path')
          .forEach((path) => path.setAttribute('d', curve));
        const dot = link.querySelector('circle')!;
        dot.setAttribute('cx', String(x));
        dot.setAttribute('cy', String(y));
      }
    }
    const project = (el: HTMLElement, id: string, n: number) => {
      const point = pos(id).project(cam);
      const x = ((point.x + 1) * w) / 2,
        y =
          ((1 - point.y) * height) / 2 +
          (i === 6 && id === 'J8' && w < 550 ? -17 : 0);
      if (i === 6) {
        el.style.visibility =
          x < 0 || x > w || y < 0 || y > height ? 'hidden' : 'visible';
        el.style.left = clamp(x, 18, w - 18) + 'px';
        el.style.top = clamp(y, 16, height - 16) + 'px';
      } else {
        const tx = (0.17 + (n % 3) * 0.33) * w,
          ty = n < 3 ? height * 0.11 : height * 0.89;
        el.style.left = tx + 'px';
        el.style.top = ty + 'px';
        const line = el.querySelector('i')!;
        line.style.width = Math.hypot(x - tx, y - ty) + 'px';
        line.style.transform = 'rotate(' + Math.atan2(y - ty, x - tx) + 'rad)';
      }
    };
    if (i === 3) pins.forEach((el, n) => project(el, el.dataset.leader!, n));
    if (i === 6)
      windows[6]
        .querySelectorAll<HTMLElement>('[data-pin]')
        .forEach((el) => project(el, el.dataset.pin!, 0));
    renderer.toneMappingExposure =
      (i === 0 && !reduced ? 0.12 + 0.83 * s(elapsed, 0, 1.3) : 0.95) *
      (selected && i === 6 ? 0.76 : 1);
    renderer.render(scene, cam);
    if (
      !reduced &&
      (moving ||
        spread !== goal ||
        (i === 0 && elapsed < 8) ||
        (i === 7 && sensor === 7))
    )
      request();
  }
  const refresh = new MutationObserver(request);
  refresh.observe(root, {
    attributes: true,
    attributeFilter: [
      'data-mode',
      'data-view',
      'data-sensor',
      'data-port',
      'data-focus',
      'data-open',
      'data-wide',
      'data-pinout',
      'data-status',
      'data-value',
      'data-layer',
      'data-orbit',
      'data-manual',
      'data-batch',
      'data-led',
      'data-step',
      'data-ref',
      'data-angle',
    ],
    subtree: true,
    childList: true,
  });
  const resize = new ResizeObserver(request);
  windows.forEach((el) => resize.observe(el));
  function focus(e: Event) {
    const id = (e.target as HTMLElement).dataset.pin || '';
    if (id !== hover) {
      hover = id;
      request();
    }
  }
  root.addEventListener('pointerover', focus, { signal });
  root.addEventListener(
    'pointerout',
    () => {
      hover = '';
      request();
    },
    { signal },
  );
  controls.addEventListener('change', request);
  window.addEventListener('scroll', request, { passive: true, signal });
  window.addEventListener('resize', request, { signal });
  document.addEventListener('visibilitychange', request, { signal });
  motion.addEventListener('change', request, { signal });
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      ready = false;
      mode('fallback');
      canvas.hidden = true;
    },
    { signal },
  );
  request();
  return () => {
    abort.abort();
    refresh.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    controls.dispose();
    dispose(scene);
    environment?.dispose();
    renderer.dispose();
  };
}
