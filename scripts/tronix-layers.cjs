const fs = require('fs'),
  { chromium } = require('playwright');
const dir = 'troniX/TroniX-Fab-Review/',
  read = (ext) =>
    fs
      .readFileSync(
        dir + fs.readdirSync(dir).find((n) => n.endsWith(ext)),
        'utf8',
      )
      .split(/\r?\n/);
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage();
    for (const [index, ext] of ['.gtl', '.g1', '.g2', '.gbl'].entries()) {
      const uri = await page.evaluate(
        ({ rows, holes }) => {
          const canvas = document.createElement('canvas');
          canvas.width = 1280;
          canvas.height = 920;
          const c = canvas.getContext('2d');
          c.scale(8, 8);
          c.lineCap = 'round';
          c.fillStyle = c.strokeStyle = '#e1b372';
          const sizes = {};
          let d = 1,
            x = 0,
            y = 0,
            region = false;
          function dot(x, y) {
            c.beginPath();
            c.arc(x, y, d / 2, 0, Math.PI * 2);
            c.fill();
          }
          for (const r of rows) {
            let m;
            if ((m = r.match(/^%ADD(\d+)C,([\d.]+)/))) sizes[m[1]] = +m[2];
            if ((m = r.match(/^D(\d+)/))) d = sizes[m[1]];
            if (r.startsWith('G36')) {
              c.beginPath();
              region = true;
            }
            if (r.startsWith('G37')) {
              c.fill('evenodd');
              region = false;
            }
            if ((m = r.match(/^X(-?\d+)Y(-?\d+)D0([123])/))) {
              let u = m[1] / 1e6,
                v = -m[2] / 1e6;
              if (m[3] === '3') dot(u, v);
              else if (region) {
                if (m[3] === '2') c.moveTo(u, v);
                else c.lineTo(u, v);
              } else if (m[3] === '1') {
                c.beginPath();
                c.moveTo(x, y);
                c.lineTo(u, v);
                c.lineWidth = d;
                c.stroke();
              }
              x = u;
              y = v;
            }
          }
          c.globalCompositeOperation = 'destination-out';
          for (const r of holes) {
            let m;
            if ((m = r.match(/^T(\d+)C([\d.]+)/))) sizes[m[1]] = +m[2];
            else if ((m = r.match(/^T(\d+)$/))) d = sizes[m[1]];
            else if ((m = r.match(/^X([\d.]+)Y-([\d.]+)/))) dot(+m[1], +m[2]);
          }
          return canvas.toDataURL();
        },
        { rows: read(ext), holes: [...read('-PTH.drl'), ...read('-NPTH.drl')] },
      );
      fs.writeFileSync(
        'public/tronix/layer' + index + '.png',
        Buffer.from(uri.split(',')[1], 'base64'),
      );
    }
  } finally {
    await browser.close();
  }
})();
