import * as T from 'three';
// Illustrative plug-in modules. Dimensions here are in millimetres.
export function makeModule(index: number) {
  const root = new T.Group();
  root.scale.setScalar(0.001);
  const silver = 0xc1cbd0,
    black = 0x13171a;
  const mats = new Map<number, T.MeshStandardMaterial>();
  const geos = new Map<string, T.BoxGeometry>();
  const mat = (color: number) => {
    let m = mats.get(color);
    if (!m) {
      m = new T.MeshStandardMaterial({
        color,
        metalness: color === silver ? 0.75 : 0.18,
        roughness: 0.36,
      });
      mats.set(color, m);
    }
    return m;
  };
  function solid(
    geometry: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geometry, mat(color));
    m.position.set(x, y, z);
    root.add(m);
    return m;
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
  ) => {
    const key = `${w}|${h}|${d}`;
    let g = geos.get(key);
    if (!g) {
      g = new T.BoxGeometry(w, h, d);
      geos.set(key, g);
    }
    return solid(g, c, x, y, z);
  };
  const drum = (
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
  ) => solid(new T.CylinderGeometry(r, r, h, 32), c, x, y, z);
  const width = [32, 32, 32, 42, 40, 35, 25, 45, 23, 19, 37][index];
  const depth = index === 7 ? 20 : index === 2 ? 24 : 18;
  const horn = new T.Group();
  root.add(horn);
  if (index === 11) {
    // Illustrative Mega carrier. The shield model remains unmodified.
    box(0, 0, 0, 101.6, 1.6, 53.34, 0x155292);
    box(-47, 7, -11, 16, 12, 13, silver);
    box(-45, 6, 17, 15, 10, 9, black);
    box(12, 2, 0, 16, 2, 16, black).rotation.y = Math.PI / 4;
    for (const z of [-24, 24]) {
      box(4, 5, z, 72, 8, 2.5, black);
      for (let j = 0; j < 28; j++)
        box(-30 + j * 2.54, 9, z, 1, 0.15, 1, silver);
    }
    box(46, 5, 0, 5, 8, 46, black);
  } else if (index === 12) {
    // ESP32 development module with shield can and printed antenna.
    box(0, 0, 0, 50, 1.6, 26, black);
    box(6, 2.4, 0, 18, 3, 17, silver);
    box(-23, 2, 0, 7, 3, 8, silver);
    box(-10, 1.5, 0, 6, 1, 6, 0x34363a);
    for (const z of [-11, 11]) {
      box(0, -2, z, 39, 3, 2, black);
      for (let j = 0; j < 15; j++)
        box(-18 + j * 2.54, -2, z, 0.7, 10, 0.7, 0xc89b51);
    }
    for (let j = 0; j < 6; j++) box(20, 1, -7 + j * 2.5, 6, 0.2, 0.6, 0xc89b51);
  } else if (index === 13) {
    box(0, 0, 0, 44, 1.5, 18, 0x194a93);
    box(-17, 3, 0, 9, 6, 8, silver);
    box(2, 1.8, 0, 8, 2, 8, black).rotation.y = 0.785;
    for (const z of [-7, 7])
      for (let j = 0; j < 15; j++)
        box(-18 + j * 2.54, 0, z, 0.65, 8, 0.65, 0xe3af4f);
  } else if (index === 14) {
    box(0, 0, 0, 28, 1.5, 26, 0x184291);
    box(0, 2, 0, 26, 2, 18, black);
    for (let j = 0; j < 3; j++)
      box(-3, 3.2, -5 + j * 4, 14 - j * 3, 0.3, 0.7, 0x8ddbff);
  } else if (index === 8) {
    box(0, 0, 0, 23, 21, 12, 0x174dac);
    box(0, 4, 0, 32, 2, 12, 0x22499d);
    drum(-5, 12, 0, 5, 4, 0x173572);
    horn.position.set(-5, 15, 0);
    const arm = box(6, 15, 0, 22, 2, 4, 0xffffff);
    horn.add(arm);
    arm.position.set(11, 0, 0);
    drum(-5, 15, 0, 3, 3, 0xffffff);
  } else {
    box(0, 0, 0, width, 1.5, depth, index === 10 ? 0x176446 : 0x124e8a);
    for (let j = -1; j <= 1; j++) {
      box(j * 2.54, 2, depth / 2 - 2, 2.5, 2, 2, black);
      box(j * 2.54, 4, depth / 2 - 2, 0.7, 6, 0.7, 0xe3af4f);
    }
    if (index === 7) {
      for (const x of [-13, 13]) {
        drum(x, 6, 0, 8, 12, silver);
        drum(x, 12, 0, 7, 0.4, black);
        drum(x, 12.2, 0, 4, 0.4, 0x39424c);
      }
    } else if (index === 2)
      solid(new T.SphereGeometry(10, 20, 12), 0xe9eff2, 0, 1, 0);
    else if (index === 6) {
      box(0, 4, 0, 15, 7, 12, 0x159cd9);
      for (let j = -5; j <= 5; j += 2) box(j, 7.6, 0, 0.8, 0.3, 9, black);
    } else if (index === 3 || index === 4 || index === 10) {
      for (let j = 0; j < 6; j++)
        box(0, 1, -7 + j * 2, width - 5, 0.3, 0.8, 0xc49d53);
      if (index === 10) box(-7, 2, 0, 14, 3, 12, black);
    } else {
      box(-width * 0.26, 2, 0, 7, 3, 5, black);
      if (index === 1) {
        for (const z of [-4, 4]) drum(11, 4, z, 3, 7, z < 0 ? black : 0xd2eeff);
      } else {
        const r = index === 0 ? 9 : index === 9 ? 2 : 5;
        drum(5, 5, 0, r, 9, silver);
        drum(5, 9.6, 0, r * 0.8, 0.3, black);
      }
    }
  }
  const object = box(0, 7, -25, 22, 14, 2, 0x619fff);
  object.visible = index === 1 || index === 7;
  const waves = [0, 1, 2].map((j) => {
    const m = solid(
      new T.TorusGeometry(5 + j * 3, 0.28, 6, 30, Math.PI),
      0x619fff,
      0,
      5,
      -12,
    );
    m.rotation.x = -Math.PI / 2;
    m.visible = index === 7;
    return m;
  });
  return {
    root,
    animate(value: number, t: number, fault = false) {
      horn.rotation.y = (-value * Math.PI) / 180;
      object.position.z = -15 - value * (index === 1 ? 0.6 : 0.18);

      waves.forEach((w, j) => {
        const phase = (t * 1.2 + j / 3) % 2;
        w.visible = index === 7 && (!fault || phase < 1);
        const fraction = 1 - Math.abs(phase - 1);
        w.position.z = -10 + (object.position.z + 10) * fraction;
        w.scale.setScalar(0.35 + 0.5 * fraction);
        w.material.emissive.set(phase < 1 ? 0x3b82f6 : 0x99d9df);
      });
      const strength =
        [
          value / 100,
          Number(value < 15),
          value,
          value / 100,
          value / 100,
          value / 100,
          value / 50,
          0,
          0,
          (value - 850) / 250,
          value,
        ][index] || 0;
      for (const [color, m] of Array.from(mats))
        if (color !== silver && color !== 0x619fff) {
          m.emissive.set(fault ? 0xff1822 : 0x3b82f6);
          m.emissiveIntensity = fault
            ? 0.32
            : strength * (0.24 + 0.1 * Math.sin(t * 6));
        }
    },
  };
}
export function cable(start: T.Vector3, end: T.Vector3) {
  const mid = start.clone().lerp(end, 0.5);
  mid.y += 0.038;
  return new T.Mesh(
    new T.TubeGeometry(
      new T.QuadraticBezierCurve3(start, mid, end),
      18,
      0.00065,
      6,
      false,
    ),
    new T.MeshStandardMaterial({ color: 0x3b82f6 }),
  );
}
