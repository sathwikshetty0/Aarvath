// Bake the bare Rev A top view offline. Only the raster is shipped.
const fs = require('node:fs');
const { chromium } = require('playwright');
const glb = fs.readFileSync('troniX/TroniX-RevA-KiCad/TroniX-Board.glb');
const end = 20 + glb.readUInt32LE(12);
const { accessors, bufferViews, meshes } = JSON.parse(
  glb.toString('utf8', 20, end),
);
function read(id) {
  const a = accessors[id],
    v = bufferViews[a.bufferView];
  const Type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[
    a.componentType
  ];
  return new Type(
    glb.buffer,
    glb.byteOffset + end + 8 + (v.byteOffset || 0) + (a.byteOffset || 0),
    a.count * (a.type === 'VEC3' ? 3 : 1),
  );
}
async function render() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 1600;
      c.height = 1150;
      document.body.append(c);
    });
    for (const [index, color] of [
      [6, '#18342b'],
      [0, '#bd984c'],
      [1, '#e5b55e'],
      [2, '#d9ad60'],
      [4, '#095233da'],
      [3, '#f4eedb'],
    ]) {
      const triangles = [];
      for (const p of meshes[index].primitives) {
        const coords = read(p.attributes.POSITION),
          indices = read(p.indices);
        for (let j = 0; j < indices.length; j += 3) {
          const a = indices[j] * 3,
            b = indices[j + 1] * 3,
            c = indices[j + 2] * 3;
          if (Math.min(coords[a + 1], coords[b + 1], coords[c + 1]) < 0.0015)
            continue;
          for (const k of [a, b, c])
            triangles.push(
              Math.round(8000 + coords[k] * 100000) / 10,
              Math.round(5750 + coords[k + 2] * 100000) / 10,
            );
        }
      }
      await page.evaluate(
        ({ triangles: t, color }) => {
          const ctx = document.querySelector('canvas').getContext('2d');
          ctx.fillStyle = color;
          ctx.beginPath();
          for (let j = 0; j < t.length; j += 6) {
            ctx.moveTo(t[j], t[j + 1]);
            ctx.lineTo(t[j + 2], t[j + 3]);
            ctx.lineTo(t[j + 4], t[j + 5]);
            ctx.closePath();
          }
          ctx.fill();
        },
        { triangles, color },
      );
    }
    const png = await page.evaluate(() =>
      document.querySelector('canvas').toDataURL(),
    );
    fs.writeFileSync(
      'public/tronix/board.png',
      Buffer.from(png.split(',')[1], 'base64'),
    );
  } finally {
    await browser.close();
  }
}
render();
