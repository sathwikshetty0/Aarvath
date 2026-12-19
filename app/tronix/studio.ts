import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { productPixelRatio } from '@/lib/product-resolution';
import { demo } from './Film';
import { sensors } from './data';
import { makeModule, cable } from './modules';

const { smoothstep: s, clamp, lerp } = T.MathUtils;
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
function dispose(root: T.Object3D) {
  const geos = new Set<T.BufferGeometry>();
  const mats = new Set<T.Material>();
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      geos.add(o.geometry);
      for (const m of [o.material].flat()) mats.add(m);
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => {
    if ('map' in m && m.map instanceof T.Texture) m.map.dispose();
    m.dispose();
  });
}

export function mount(root: HTMLElement, mode: (m: string) => void) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', 'TroniX Rev A interactive assembly');
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) {
    mode('fallback');
    return () => {};
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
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

  const stage = root.querySelector<HTMLElement>('.cx-stage')!;
  const sketch = root.querySelector<HTMLElement>('[data-step]')!;
  const lab = root.querySelector<HTMLElement>('#lab')!;
  // An additive sprite keeps LED halos local without a full-screen bloom pass.
  const mask = document.createElement('canvas');
  mask.width = mask.height = 64;
  const ctx = mask.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.25, '#ffffff66');
  gradient.addColorStop(1, '#ffffff00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(mask),
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  halo.scale.setScalar(0.021);
  scene.add(halo);
  const pins = Array.from(root.querySelectorAll<HTMLElement>('[data-leader]'));
  let lastLayer = -1,
    current = -1,
    frame = 0,
    ready = false,
    start = 0,
    prev = 0,
    lastW = 0,
    lastH = 0,
    lastSpread = -1,
    lastSelected = '',
    lastActive = -2,
    hover = '',
    spread = 0,
    lastReset = '';
  const target = v(),
    dir = v(),
    destination = v(),
    vTmp = v(),
    vFrom = v(),
    vTo = v();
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
  const sheets = Array.from({ length: 5 }, (_, i) => {
    const tex = new T.TextureLoader().load(
      i === 4 ? '/tronix/board.png' : '/tronix/layer' + i + '.png',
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
        color: [0x83bdff, 0x99d9df, 0x498bf6, 0xd1e9ff, 0xffffff][i],
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 4 - i;
    scene.add(mesh);
    return mesh;
  });
  const modules = sensors.map((_, i) => makeModule(i));

  const mega = makeModule(11).root;
  scene.add(mega);
  modules.push(makeModule(12), makeModule(13), makeModule(14));
  modules.forEach((m) => scene.add(m.root));
  const constellation = [12, 11, 7, 6, 8, 2, 13, 10, 9];
  const wires = constellation.map((j, n) => {
    const angle = (n * Math.PI * 2) / 9;
    const end = v(0.15 * Math.cos(angle), 0.009, 0.12 * Math.sin(angle));
    const line = cable(v(), end);
    scene.add(line);
    return { line, end, j };
  });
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
      color: 0x3b82f6,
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
      const partMats = new Map<string, T.MeshStandardMaterial>();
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
        const orig = mesh.material as T.MeshStandardMaterial;
        const hex = name.split('_')[1];
        const mKey = `${id}|${orig.uuid}|${name.startsWith('PCB') ? name : hex || ''}`;
        let m = partMats.get(mKey);
        if (!m) {
          m = orig.clone() as T.MeshStandardMaterial;
          m.side = T.FrontSide;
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
          partMats.set(mKey, m);
          p.mats.push(m);
        }
        mesh.material = m;
        if (!mesh.geometry.attributes.normal)
          mesh.geometry.computeVertexNormals();
      }
      parts.forEach((p) =>
        new T.Box3().setFromObject(p.group).getCenter(p.center),
      );
      ready = true;
      start = performance.now();
      mode('live');
      request();
    },
    undefined,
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

    if (!ready) return;
    // A single renderer follows the active slot, including the inline lab and dialog.
    const slots = Array.from(
      root.querySelectorAll<HTMLElement>('[data-scene]'),
    );
    const visible = slots.filter((el) => {
      const rect = el.getBoundingClientRect();
      return rect.height > 0 && rect.bottom > 55 && rect.top < innerHeight;
    });
    const distance = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return Math.abs(r.top + r.height / 2 - innerHeight / 2);
    };
    const slot =
      root.dataset.viewer === 'true'
        ? slots.find((el) => el.dataset.scene === '6')
        : root.dataset.wide === 'true'
          ? visible.find((el) => el.dataset.scene === '7')
          : visible.sort((a, b) => distance(a) - distance(b))[0];
    if (!slot) {
      controls.enabled = false;
      current = -1;
      return;
    }
    const i = Number(slot.dataset.scene),
      film = i === 0,
      viewer = i === 6,
      testing = i === 7;
    const data = testing ? lab.dataset : slot.dataset;
    const entered = current !== i;
    if (entered) {
      current = i;
      hover = '';
      slot.prepend(canvas);
    }
    const w = slot.clientWidth,
      height = slot.clientHeight,
      a = w / height,
      mobile = w < 800 && height > w;
    if (!w || !height) return;
    const resize = w !== lastW || height !== lastH;
    if (resize) {
      renderer.setDrawingBufferSize(
        w,
        height,
        productPixelRatio(w, height, mobile ? 1.25 : 1.65),
      );
      lastW = w;
      lastH = height;
    }
    const progressTime = film ? Number(stage.dataset.t) : 0;
    const t =
      film && reduced
        ? [0, 1, 3, 5, 5.8, 6.6, progressTime, progressTime, 10, 12, 13.7][
            Number(stage.dataset.stage)
          ]
        : progressTime;
    const z = (l: number, r: number) => s(t, l, r);
    const hero = film ? 1 - z(0, 1) : 0,
      macro = z(5.18, 6.04) - z(7, 7.48),
      phone = z(9.34, 9.95) - z(12.38, 13.1);
    const network = z(12.65, 13.65) - z(14.12, 14.95);
    const demoStage = film && t >= 7.25 && t < 8.25;
    const sensor = testing
      ? Number(data.sensor)
      : demoStage
        ? demo(t).index
        : Number(stage.dataset.phone);
    const layer = Number(data.layer || 0),
      stack = i === 4 || (viewer && data.view === 'Layers');
    const goal = film
      ? z(1.55, 2.65) - z(4.22, 5.1)
      : viewer
        ? Number(data.open) / 100
        : 0;
    const k = reduced || entered ? 1 : 1 - Math.exp(-dt * 14);
    spread = lerp(spread, goal, k);
    if (Math.abs(goal - spread) < 0.0005) spread = goal;
    const pos = (id: string, out = v()) => {
      const item = parts.get(id)!;
      return out.copy(item.center).add(item.group.position);
    };
    const focus = Math.min(2, Math.floor((t - 1.8) / 0.9));
    const selected =
      (viewer && !stack
        ? hover || data.focus
        : testing
          ? sensors[sensor][0]
          : i === 9
            ? sketch.dataset.ref
            : i === 10
              ? data.pinout
              : i === 1
                ? data.tech
                : film && t >= 1.8 && t < 4.5
                  ? ['J8', 'U1', 'D3'][focus]
                  : phone || demoStage
                    ? sensors[sensor][0]
                    : t >= 8.25 && t < 9.6
                      ? 'J15'
                      : '') || '';
    const status = film
      ? stage.dataset.led ||
        (t < 0.65
          ? 'BUSY'
          : t >= 4.5 && t < 5.55
            ? ['BUSY', 'FAIL', 'PASS'][Math.floor((t - 4.5) / 0.35)]
            : t > 12.75
              ? 'PASS'
              : '')
      : testing
        ? data.status
        : i === 9
          ? sketch.dataset.led
          : i === 11
            ? 'PASS'
            : '';
    board.visible = !stack;
    const active = ['PASS', 'FAIL', 'BUSY'].indexOf(status || '');
    if (spread !== lastSpread) {
      parts.forEach(({ group, lift }) => {
        if (lift) group.position.y = lift * s(spread, Math.abs(lift) * 3, 1);
      });
      lastSpread = spread;
    }
    if (selected !== lastSelected || active !== lastActive) {
      const setEmissive = (id: string, color: number, intensity: number) => {
        const part = parts.get(id);
        if (!part) return;
        for (const m of part.mats) {
          m.emissive.set(color);
          m.emissiveIntensity = intensity;
        }
      };
      if (lastSelected) setEmissive(lastSelected, 0, 0.72);
      if (lastActive >= 0) setEmissive('D' + (lastActive + 1), 0, 0.72);
      if (selected) setEmissive(selected, 0x3b82f6, 0.72);
      if (active >= 0)
        setEmissive(
          'D' + (active + 1),
          [0x26ff75, 0xff2636, 0xffce26][active],
          2.8,
        );
      lastSelected = selected;
      lastActive = active;
    }

    sheets.forEach((sheet, j) => {
      sheet.visible = stack && (layer ? layer === j + 1 : j < 4);
      sheet.position.y = layer ? 0 : (1.5 - j) * 0.029;
      sheet.material.opacity = layer ? 1 : 0.82;
    });
    const travel = clamp((t - 6.04) / 1.05, 0, 1);
    const progress = t > 5 ? travel : Math.min(1, elapsed / 2.2);
    overlay.visible = pulse.visible =
      film &&
      ((t >= 6.04 && t < 7.25) || (t < 0.65 && !reduced && elapsed < 2.2));
    const end = Math.floor(progress * 160),
      tail = t > 5 ? 0 : Math.max(0, end - 32);
    overlay.geometry.setDrawRange(tail * 36, (end - tail) * 36);
    overlay.material.opacity = t > 5 ? 0.95 : 0.7 * (1 - progress);
    pulse.position.copy(route.getPoint(progress));
    const ledId = ['D1', 'D2', 'D3'][active];
    light.position.copy(
      macro ? pulse.position : pos(ledId || selected || 'D3', vTmp),
    );
    light.position.y += 0.01;
    light.color.set(ledId ? [0x36ff85, 0xff3021, 0xffce26][active] : 0x3b82f6);
    light.intensity = ledId || selected || macro ? 0.00065 : 0;
    halo.visible = active >= 0;
    halo.material.color.copy(light.color);
    halo.material.opacity = reduced
      ? 0.64
      : active === 2
        ? 0.66 + 0.22 * Math.sin(time * 8)
        : 0.72;
    halo.position.copy(light.position);
    halo.position.y -= 0.004;
    target.set(0, 0, 0);
    dir.set(-0.4, 0.83, 0.74);
    let size = 0.225 / Math.min(a, 1.22),
      dx = 0,
      dy = 0;
    if (film) {
      const power = reduced ? 0 : hero * (1 - s(elapsed, 0.2, 2.1));
      const reveal = z(0, 1.45),
        flat = z(4.2, 5.15);
      dir.set(
        -0.42 + reveal * 0.86 - 0.44 * flat,
        0.87 - spread * 0.49 + 0.13 * flat,
        0.76 + 0.24 * spread - 0.759 * flat,
      );
      dir.lerp(v(0.19, 0.68, 0.78), macro);
      dir.lerp(v(-0.31, 1, 0.51), z(7.05, 7.6));
      target.y = 0.014 * spread;
      target.lerp(pos('D3', vTmp), power);
      target
        .lerp(pos('J7', vTmp), macro)
        .lerp(pulse.position, macro * z(5.73, 6.24));
      size = lerp(
        Math.max(0.258, 0.22 / a) + spread * 0.042,
        mobile ? Math.max(0.42, 0.235 / a) : Math.max(0.25, 0.455 / a),
        hero,
      );
      size = lerp(size, 0.046, power);
      size = lerp(size, 0.043 + 0.023 * Math.sin(Math.PI * travel), macro);
      dx = mobile ? 0 : 0.218 * hero;
      dy = lerp(0.09, mobile ? 0.177 : 0.003, hero);
      const close = z(7.08, 7.46) - z(8.1, 8.53);
      target.lerp(v(0, 0.01, -0.102), close);
      size = lerp(size, Math.max(0.11, 0.078 / a), close);
      size += phone * (mobile ? 0.3 : 0.1) + network * Math.max(0.25, 0.25 / a);
      dx -= mobile ? 0 : 0.17 * phone;
      dy -= mobile ? 0.245 * phone : 0;
    }
    if (stack) {
      dir.set(layer ? 0 : 0.21, 1, layer ? 0.001 : 1.42);
      size = (layer ? 0.18 : 0.26) / Math.min(a, 1.2);
    }
    if (i === 1 || i === 9) {
      pos(selected || 'D1', target);
      dir.set(0.22, 1, 0.62);
      size = (i === 9 ? 0.083 : 0.115) / Math.min(a, 1.2);
    }
    if (i === 2) {
      dir.set(-0.55, 0.54, 0.85);
      target.y = -0.012;
    }
    if (i === 10) {
      dir.set(0, 1, 0.0001);
      size = Math.max(0.14, 0.175 / a);
    }
    if (viewer && !stack) {
      dir.set(0.12, 1, 0.52 + goal);
      if (data.view === 'Top') dir.set(0, 1, 0.001);
      if (data.view === 'Front') dir.set(0, 0.38, 1);
      if (data.view === 'Back') dir.set(0, -1, 0.001);
      if (data.focus) {
        pos(data.focus, target);
        size = 0.087;
      }
      target.y += 0.012 * goal;
    }
    if (testing) {
      dir.set(0.03, 1, 0.38);
      target.z = -0.03;
      size = Math.max(0.208, 0.211 / a);
    }
    const orbit = viewer || testing;
    controls.enabled = orbit;
    canvas.style.pointerEvents = orbit ? 'auto' : 'none';
    cam.clearViewOffset();
    cam.aspect = a;
    const radius = size / (2 * Math.tan((cam.fov * Math.PI) / 360));
    destination.copy(dir).normalize().multiplyScalar(radius).add(target);
    if (
      !orbit ||
      entered ||
      resize ||
      lastReset !== root.dataset.reset ||
      lastLayer !== layer
    ) {
      controls.target.copy(target);
      cam.position.copy(destination);
      cam.lookAt(target);
      if (orbit) controls.update();
      lastReset = root.dataset.reset || '';
      lastLayer = layer;
    }
    if (film) cam.setViewOffset(w, height, -w * dx, -height * dy, w, height);
    cam.near = Math.max(
      0.0003,
      cam.position.distanceTo(controls.target) * 0.025,
    );
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    mega.visible = i === 2;
    mega.position.set(-0.029, -0.03, 0.003);
    modules.forEach((m, j) => {
      m.root.visible =
        ((testing || demoStage) && j === sensor) ||
        (i === 9 && j === 8 && selected === 'J20');
      if (!m.root.visible) return;
      m.root.scale.setScalar(0.001);
      m.root.position.set(0, 0.009, -0.091);
      if (i === 9)
        m.root.position.set(target.x, target.y + 0.015, target.z + 0.02);
      m.animate(
        testing
          ? Number(data.value)
          : demoStage
            ? demo(t).value
            : parseFloat(sketch.dataset.angle || '0'),
        time,
        testing && data.fault === 'true',
      );
    });
    wires.forEach(({ line, end, j }) => {
      line.visible = network > 0.01;
      if (!line.visible) return;
      const external = modules[j].root;
      external.visible = true;
      external.position.copy(end);
      external.scale.setScalar(0.001 * network);
      line.geometry.setDrawRange(0, 36 * Math.floor(18 * network));
      line.material.emissive.set(0x3b82f6);
      line.material.emissiveIntensity = 0.35 + 0.3 * Math.sin(time * 3 + j);
    });
    if (i === 7 && selected) {
      const link = slot.querySelector<SVGSVGElement>('.tx-link');
      if (link) {
        link.dataset.connector = selected;
        vFrom.copy(modules[sensor].root.position).project(cam);
        pos(selected, vTo).project(cam);
        const x = ((vTo.x + 1) * w) / 2,
          y = ((1 - vTo.y) * height) / 2;
        const startX = ((vFrom.x + 1) * w) / 2,
          topY = ((1 - vFrom.y) * height) / 2;
        const mid = (topY + y) / 2;
        const curve =
          'M' +
          startX +
          ' ' +
          topY +
          ' C' +
          startX +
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
      pos(id, vTmp).project(cam);
      const x = ((vTmp.x + 1) * w) / 2,
        y =
          ((1 - vTmp.y) * height) / 2 +
          (i === 6 && id === 'J8' && w < 550 ? -17 : 0);
      if (i === 6) {
        el.style.visibility =
          x < 0 || x > w || y < 0 || y > height ? 'hidden' : 'visible';
        el.style.left = clamp(x, 18, w - 18) + 'px';
        el.style.top = clamp(y, 16, height - 16) + 'px';
      } else {
        const tx = (0.17 + (n % 3) * 0.33) * w,
          ty = n < 3 ? height * 0.32 : height * 0.81;
        el.style.left = tx + 'px';
        el.style.top = ty + 'px';
        const line = el.querySelector('i')!;
        line.style.width = Math.hypot(x - tx, y - ty) + 'px';
        line.style.transform = 'rotate(' + Math.atan2(y - ty, x - tx) + 'rad)';
      }
    };

    if (film)
      pins.forEach((el, n) => {
        el.hidden = t < 1.92 || t > 4.42 || n % 3 !== focus;
        if (!el.hidden) project(el, el.dataset.leader!, n);
      });
    if (viewer)
      slot
        .querySelectorAll<HTMLElement>('[data-pin]')
        .forEach((el) => project(el, el.dataset.pin!, 0));
    renderer.toneMappingExposure =
      film && !reduced && t < 0.65 ? 0.035 + 0.92 * s(elapsed, 0, 1.3) : 0.95;
    renderer.render(scene, cam);
    if (
      spread !== goal ||
      (!reduced &&
        ((film && (elapsed < 2.4 || network || demoStage)) ||
          (testing && (sensor === 7 || data.status === 'BUSY'))))
    )
      request();
  }
  const refresh = new MutationObserver(request);
  refresh.observe(root, {
    attributes: true,
    attributeFilter: [
      'data-mode',
      'data-t',
      'data-phone',
      'data-reset',
      'data-tech',
      'data-fault',
      'data-viewer',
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
      'data-stage',
      'data-led',
      'data-step',
      'data-ref',
      'data-angle',
    ],
    subtree: true,
    childList: true,
  });

  const resize = new ResizeObserver(request);
  root.querySelectorAll('[data-scene]').forEach((el) => resize.observe(el));
  resize.observe(root);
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
    halo.material.map?.dispose();
    halo.material.dispose();
    canvas.remove();
    controls.dispose();
    dispose(scene);
    environment?.dispose();
    renderer.dispose();
  };
}
