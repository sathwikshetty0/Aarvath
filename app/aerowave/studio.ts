import * as T from 'three';
import { productPixelRatio } from '@/lib/product-resolution';
import {
  GLTFLoader,
  type GLTF,
} from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { directions, labels } from './parts';

const { smoothstep: ease } = T.MathUtils;
const v = () => new T.Vector3();
const modelUrl = '/models/AeroWave-v2.glb';

function disposeModel(model: T.Object3D) {
  model.traverse((mesh) => {
    if (mesh instanceof T.Mesh) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  });
}

export function mount(
  root: HTMLElement,
  progress: (n: number) => void,
  ready: () => void,
  fail: () => void,
) {
  const canvas = root.querySelector('canvas')!;
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) {
    queueMicrotask(fail);
    return () => {};
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  let stopped = false;
  let clear = () => {};
  function lost(e: Event) {
    e.preventDefault();
    fail();
  }
  canvas.addEventListener('webglcontextlost', lost);
  new GLTFLoader().load(
    modelUrl,
    (asset) => {
      if (stopped) return disposeModel(asset.scene);
      try {
        clear = run(root, renderer, asset);
        ready();
      } catch {
        disposeModel(asset.scene);
        fail();
      }
    },
    (e) => {
      if (!stopped && e.total) progress(Math.round((e.loaded / e.total) * 100));
    },
    () => {
      if (!stopped) fail();
    },
  );
  return () => {
    stopped = true;
    canvas.removeEventListener('webglcontextlost', lost);
    clear();
    renderer.dispose();
  };
}

function run(root: HTMLElement, renderer: T.WebGLRenderer, asset: GLTF) {
  gsap.registerPlugin(ScrollTrigger);
  const stage = renderer.domElement.parentElement!;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(31, 1, 0.003, 15);
  const model = asset.scene;
  scene.add(model);
  const mixer = new T.AnimationMixer(model);
  const clip = T.AnimationClip.findByName(asset.animations, 'Explode');
  const action = mixer.clipAction(clip).setLoop(T.LoopOnce, 1).play();
  action.clampWhenFinished = true;
  action.paused = true;

  const room = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.65;
  pmrem.dispose();
  room.dispose();
  RectAreaLightUniformsLib.init();
  const key = new T.RectAreaLight(0xfff5ea, 8, 1.8, 0.65);
  const rim = new T.RectAreaLight(0xd5e6ff, 14, 0.4, 2);
  scene.add(key, rim, new T.HemisphereLight(0xe3efff, 0x60574e, 0.5));

  const names = [
    'Helmet_Shell',
    'Visor',
    'EPS_Liner',
    'Comfort_Padding',
    'Edge_AI_PCB',
    'Battery',
    'Electronics_Housing',
    ...directions.flatMap((d) => ['Microphone_' + d, 'Haptic_' + d]),
  ];
  const parts = names.map((name) => {
    const group = model.getObjectByName(name)!;
    const materials: {
      mat: T.MeshStandardMaterial;
      base: T.Color;
      opacity: number;
      transparent: boolean;
    }[] = [];
    group.traverse((mesh) => {
      if (!(mesh instanceof T.Mesh)) return;
      const mat: T.MeshStandardMaterial = (mesh.material =
        mesh.material.clone());
      materials.push({
        mat,
        base: mat.emissive.clone(),
        opacity: mat.opacity,
        transparent: mat.transparent,
      });
    });
    return { name, group, materials, box: new T.Box3(), center: v() };
  });
  const part = (name: string) => parts.find((p) => p.name === name)!;
  const panels = Array.from(
    stage.querySelectorAll<HTMLElement>('[data-panel]'),
  );
  const buttons = Array.from(
    stage.querySelectorAll<HTMLButtonElement>('[data-part]'),
  );
  const leaders = Array.from(stage.querySelectorAll('svg g'));
  const mic = stage.querySelector<HTMLElement>('[data-ring=mic]')!;
  const motor = stage.querySelector<HTMLElement>('[data-ring=motor]')!;
  const counter = stage.querySelector('b')!;
  const bounds = new T.Box3(),
    detail = new T.Box3();
  const target = v(),
    axis = v(),
    projected = v(),
    right = v(),
    up = v();
  const tint = new T.Color(),
    accent = new T.Color(
      getComputedStyle(root).getPropertyValue('--color-accent').trim(),
    ),
    cyan = new T.Color(0x78d8ee);
  let width = 0,
    height = 0,
    frame = 0,
    t = 0,
    selected = '',
    visible = true;
  const began = performance.now();
  function request() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function hover(e: Event) {
    const item = (e.target as HTMLElement).closest<HTMLElement>('[data-part]');
    selected = item?.dataset.part || '';
    request();
  }
  function reset() {
    selected = '';
    request();
  }
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    renderer.setDrawingBufferSize(
      width, height, productPixelRatio(width, height, 1.65),
    );
    camera.aspect = width / height;
    request();
  }
  function anchor(node: HTMLElement, name: string) {
    projected.copy(part(name).center).project(camera);
    node.style.left = (projected.x + 1) * 50 + '%';
    node.style.top = (1 - projected.y) * 50 + '%';
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || !width || !height) return;
    const mobile = width < 800 && (height > 570 || height >= width);
    const time = (now - began) / 1000;
    const direction = root.dataset.direction!;
    const rear = ease(t, 6, 16) - ease(t, 17, 26);
    const wide = ease(t, 5, 16) - ease(t, 91, 96);
    const sound = ease(t, 46, 49) - ease(t, 57, 59);
    const ai = ease(t, 59, 61) - ease(t, 70, 72);
    const touch = ease(t, 72, 75) - ease(t, 82, 85);
    const cameraAI = ease(t, 58, 62) - ease(t, 70, 74);
    const cameraSound = ease(t, 45, 50) - ease(t, 58, 62);
    const cameraTouch = ease(t, 70, 74) - ease(t, 81, 85);
    const acoustic = ease(t, 45, 49) - ease(t, 57.5, 59);
    const vibration = ease(t, 72.9, 74) - ease(t, 82, 85);
    const board = ease(t, 57, 59) - ease(t, 72, 73.4);
    const focus = cameraSound + cameraAI + cameraTouch;
    const exploded = ease(t, 20, 45) - ease(t, 85, 95);
    action.time = exploded * clip.duration;
    mixer.update(0);
    model.updateMatrixWorld(true);
    const pulse = 0.6 + 0.4 * Math.cos(time * 5);
    bounds.makeEmpty();
    detail.makeEmpty();
    for (const p of parts) {
      p.box.setFromObject(p.group);
      p.box.getCenter(p.center);
      bounds.union(p.box);
      const input = p.name === 'Microphone_' + direction;
      const output = p.name === 'Haptic_' + direction;
      const sensor = p.name.startsWith('Microphone');
      const pad = p.name === 'Comfort_Padding' || p.name.startsWith('Haptic');
      const chip = p.name === 'Edge_AI_PCB';
      const context = p.name === 'Helmet_Shell' || p.name === 'Comfort_Padding';

      const show =
        (sensor || output ? 1 : context ? 0.27 : 0) * acoustic +
        (chip ? board : 0) +
        (pad ? vibration : 0);

      const opacity = Math.min(1, 1 - ease(t, 45, 47) + ease(t, 84, 85) + show);
      p.group.visible = opacity > 0.005;
      const highlight =
        (selected === p.name ||
          (selected === 'Microphone_Left' && sensor) ||
          (selected === 'Haptic_Left' && p.name.startsWith('Haptic_'))) &&
        t >= 30 &&
        t <= 46
          ? 0.45
          : 0;
      const glow =
        highlight +
        (input
          ? acoustic * 1.2
          : output
            ? (acoustic + vibration) * pulse * 1.6
            : p.name === 'Electronics_Housing'
              ? rear * 0.15
              : 0);
      for (const { mat, base, opacity: original, transparent } of p.materials) {
        mat.emissive
          .copy(base)
          .add(tint.copy(input ? cyan : accent).multiplyScalar(glow));
        mat.opacity = original * opacity;
        mat.transparent = transparent || opacity < 0.999;
        mat.depthWrite = !mat.transparent;
      }
    }
    // Frame each subject independently. Blend camera poses across the focus cuts.
    const yaw =
      -0.88 -
      2.1 * rear -
      0.64 * ease(t, 17, 27) +
      0.64 * ease(t, 85, 96) +
      0.055 * Math.sin(time * 0.65) * (1 - wide) * (1 - ease(time, 6, 9)) +
      0.22 * cameraSound +
      -3.48 * (ease(t, 57.5, 60.5) - ease(t, 71.5, 74)) +
      0.56 * cameraTouch +
      0.15 * ease(t, 95, 100);
    axis
      .set(
        Math.sin(yaw),
        0.11 + 0.24 * wide + 0.31 * cameraSound + 0.43 * cameraTouch,
        Math.cos(yaw),
      )
      .normalize();
    right.crossVectors(camera.up, axis).normalize();
    up.crossVectors(axis, right);
    bounds.getCenter(target);
    const special = focus > 0;
    // Use separate centres so adjacent chapters can crossfade without a framing jump.
    if (special) {
      target.multiplyScalar(1 - focus);
      for (const [weight, match] of [
        [cameraSound, 'Microphone_'],
        [cameraAI, 'Edge_AI_PCB'],
        [cameraTouch, 'Haptic_'],
      ] as const) {
        if (!weight) continue;
        detail.makeEmpty();
        for (const p of parts)
          if (
            p.name.startsWith(match) ||
            (match === 'Haptic_' && p.name === 'Comfort_Padding') ||
            (match === 'Microphone_' &&
              (p.name === 'Comfort_Padding' || p.name === 'Helmet_Shell'))
          )
            detail.union(p.box);
        target.addScaledVector(detail.getCenter(projected), weight);
      }
    }

    const x = mobile ? 0.5 : 0.5 + 0.18 * (1 - wide + focus);
    const y = mobile ? 0.5 + 0.19 * (1 - wide + focus) : 0.5;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    // Fit the eight corners of every assembly in camera coordinates.
    let distance = 0;
    for (const p of parts) {
      const { min, max } = p.box;
      for (let i = 0; i < 8; i++) {
        projected
          .set(
            i & 1 ? max.x : min.x,
            i & 2 ? max.y : min.y,
            i & 4 ? max.z : min.z,
          )
          .sub(target);
        const z = projected.dot(axis);
        distance = Math.max(
          distance,
          z +
            Math.abs(projected.dot(right)) /
              (tan * camera.aspect * (mobile ? 0.92 : 0.58 + 0.32 * wide)),
          z +
            Math.abs(projected.dot(up)) /
              (tan * (mobile ? 0.45 + 0.24 * wide : 0.85)),
        );
      }
    }
    const fit = (size: number) =>
      size /
      Math.min(mobile ? 0.43 : 0.79, camera.aspect * (mobile ? 0.89 : 0.56));
    distance =
      distance * (1 - focus) +
      fit(2.1) * cameraSound +
      fit(0.153) * cameraAI +
      fit(0.81) * cameraTouch;
    camera.position.copy(target).addScaledVector(axis, distance);
    camera.lookAt(target);
    camera.setViewOffset(
      width,
      height,
      (0.5 - x) * width,
      (0.5 - y) * height,
      width,
      height,
    );
    camera.updateMatrixWorld();
    key.position
      .copy(target)
      .addScaledVector(up, 0.68)
      .addScaledVector(axis, 0.48)
      .addScaledVector(right, -0.5);
    rim.position
      .copy(target)
      .addScaledVector(right, 0.67)
      .addScaledVector(axis, -0.44);
    key.lookAt(target);
    rim.lookAt(target);
    renderer.toneMappingExposure =
      (0.42 + 0.4 * ease(time, 0, 1.6)) * (1 + 0.12 * wide);
    renderer.render(scene, camera);

    const sections = [
      1 - ease(t, 5, 10),
      ease(t, 10, 13) - ease(t, 17, 20),
      ease(t, 20, 24) - ease(t, 44, 46),
      sound,
      ai,
      touch,
      ease(t, 92, 96),
    ];
    panels.forEach((panel, i) => {
      panel.style.opacity = String(sections[i]);
      panel.inert = sections[i] < 0.5;
    });
    const index =
      t < 10
        ? 0
        : t < 20
          ? 1
          : t < 45
            ? 2
            : t < 60
              ? 3
              : t < 72
                ? 4
                : t < 85
                  ? 5
                  : 6;
    counter.textContent = '0' + (t > 84 ? 7 : index + 1) + ' / 07';
    stage.style.setProperty('--progress', t + '%');
    stage.style.setProperty('--grid', String(wide * 0.4));
    stage.style.setProperty('--ground', String(1 - exploded));
    stage.style.setProperty('--x', x * 100 + '%');
    stage.style.setProperty('--y', (y + (mobile ? 0.18 : 0.32)) * 100 + '%');
    const labelAlpha = ease(t, 34, 38) - ease(t, 45, 46);
    stage.style.setProperty('--labels', String(labelAlpha));
    buttons.forEach((button, i) => {
      button.inert = labelAlpha < 0.5;
      if (!labelAlpha) return;
      const col = i % 4;
      const bx = mobile
        ? [0.16, 0.39, 0.63, 0.86][col]
        : [0.13, 0.37, 0.63, 0.87][col];
      const by = i < 4 ? (mobile ? 0.32 : 0.275) : mobile ? 0.69 : 0.79;
      button.style.left = bx * 100 + '%';
      button.style.top = by * 100 + '%';
      projected.copy(part(labels[i][0]).center).project(camera);
      const px = ((projected.x + 1) * width) / 2,
        py = ((1 - projected.y) * height) / 2;
      const group = leaders[i];
      group.querySelector('circle')!.setAttribute('cx', String(px));
      group.querySelector('circle')!.setAttribute('cy', String(py));
      group
        .querySelector('path')!
        .setAttribute(
          'd',
          'M' +
            bx * width +
            ' ' +
            (by * height + (i < 4 ? 20 : -20)) +
            ' V' +
            (py + by * height) / 2 +
            ' L' +
            px +
            ' ' +
            py,
        );
    });
    mic.style.opacity = String(acoustic);
    motor.style.opacity = String(acoustic + vibration);
    anchor(mic, 'Microphone_' + direction);
    anchor(motor, 'Haptic_' + direction);
    stage.dataset.clip = action.time.toFixed(4);
    stage.style.setProperty(
      '--rings',
      cameraSound + cameraTouch ? 'running' : 'paused',
    );
    stage.style.setProperty('--signal', ai ? 'running' : 'paused');
    if (time < 1.7 || (time < 9 && !wide) || cameraSound || cameraTouch)
      request();
  }
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: () => '+=' + (root.offsetHeight - stage.offsetHeight),
    onUpdate: (self) => {
      t = self.progress * 100;
      request();
    },
  });
  t = trigger.progress * 100;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  observer.observe(stage);
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(stage);
  const directionObserver = new MutationObserver(request);
  directionObserver.observe(root, {
    attributes: true,
    attributeFilter: ['data-direction'],
  });
  stage.addEventListener('pointerover', hover);
  stage.addEventListener('focusin', hover);
  stage.addEventListener('click', hover);
  stage.addEventListener('pointerleave', reset);
  document.addEventListener('visibilitychange', request);
  resize();
  return () => {
    visible = false;
    cancelAnimationFrame(frame);
    trigger.kill();
    observer.disconnect();
    sizeObserver.disconnect();
    directionObserver.disconnect();
    stage.removeEventListener('pointerover', hover);
    stage.removeEventListener('focusin', hover);
    stage.removeEventListener('click', hover);
    stage.removeEventListener('pointerleave', reset);
    document.removeEventListener('visibilitychange', request);
    panels.forEach((panel) => {
      panel.inert = false;
    });
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    environment.dispose();
    disposeModel(model);
  };
}
