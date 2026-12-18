import * as T from 'three';
export function city() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.1, 350);
  scene.fog = new T.FogExp2(0x080a0c, 0.012);
  scene.background = new T.Color(0x080a0c);
  const light = new T.DirectionalLight(0xdceaff, 3);
  light.position.set(20, 40, -12);
  scene.add(light, new T.HemisphereLight(0xffffff, 0x555566, 1));
  const cube = new T.BoxGeometry(),
    dummy = new T.Object3D();
  function batch(color: number, lit = false, count = 5000) {
    const mesh = new T.InstancedMesh(
      cube,
      lit
        ? new T.MeshStandardMaterial({ color })
        : new T.MeshBasicMaterial({ color }),
      count,
    );
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  }
  const towers = batch(0x272c32, true),
    windows = batch(0x77838f, false, 30000),
    roads = batch(0x181b1e),
    network = batch(0x3b82f6),
    cars = batch(0xeef3ff, false, 100);
  function box(
    m: T.InstancedMesh,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    m.setMatrixAt(m.count++, dummy.matrix);
  }
  box(roads, 0, -0.11, 0, 190, 0.2, 190);
  for (let x = -80; x <= 80; x += 10) {
    box(network, x, 0.01, 0, 0.035, 0.02, 180);
    box(network, 0, 0.01, x, 180, 0.02, 0.035);
    for (let z = -80; z <= 80; z += 10) {
      box(towers, x + 1.4, 1, z + 1.4, 0.07, 2, 0.07);
      box(network, x + 1.4, 2, z + 1.4, 0.23, 0.22, 0.23);
      for (let i = 0; i < 4; i++) {
        const a = x + 3.4 + (i % 2) * 3.3,
          b = z + 3.4 + Math.floor(i / 2) * 3.3,
          h = 1 + Math.abs(Math.sin(a * 42 + b * 17)) ** 4 * 10;
        box(towers, a, h / 2, b, 3, h, 3);
        box(towers, a, h, b, 1, 0.5, 1);
        for (let k = 0.6; k < h; k += 0.85) {
          box(windows, a, k, b + 1.51, 2.6, 0.055, 0.02);
          box(windows, a + 1.51, k, b, 0.02, 0.055, 2.6);
        }
      }
    }
  }
  const points: T.Vector3[] = [];
  for (let i = -3; i < 4; i++)
    for (let j = -3; j < 4; j++) {
      const curve = new T.QuadraticBezierCurve3(
        new T.Vector3(i * 10 + 1.4, 2, j * 10 + 1.4),
        new T.Vector3(i * 5, 14, j * 5),
        new T.Vector3(1.4, 2, 1.4),
      );
      const path = curve.getPoints(24);
      path.slice(1).forEach((p, k) => points.push(path[k], p));
    }
  const lines = new T.BufferGeometry().setFromPoints(points);
  scene.add(
    new T.LineSegments(
      lines,
      new T.LineBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.44,
      }),
    ),
  );
  cars.frustumCulled = false;
  return {
    scene,
    camera,
    update(p: number, time: number) {
      lines.setDrawRange(0, 2 * Math.floor((p * points.length) / 2));
      cars.count = 0;
      for (let i = 0; i < 100; i++) {
        const x = (i % 13) * 10 - 59.35,
          z = ((i * 37 + time * 4) % 140) - 70;
        if (i % 2) box(cars, x, 0.22, z, 0.42, 0.38, 0.9);
        else box(cars, -z, 0.22, x, 0.9, 0.38, 0.42);
      }
      cars.instanceMatrix.needsUpdate = true;
      camera.position.set(p * 21, 1.2 + p * p * 72, 16 + p * 20);
      camera.lookAt(0, 0, -8);
      camera.updateProjectionMatrix();
    },
  };
}
