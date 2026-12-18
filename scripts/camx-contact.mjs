// Run behind the site's TLS reverse proxy. Only loopback accepts connections.
import { createServer } from 'node:http';
const {
  CAMX_ORIGIN: origin,
  RESEND_API_KEY: key,
  CAMX_FROM: from,
  CAMX_TO: to,
  PORT = '3099',
} = process.env;
if (!origin || !key || !from || !to)
  throw Error('Set CAMX_ORIGIN, RESEND_API_KEY, CAMX_FROM and CAMX_TO');
const rates = new Map();
setInterval(() => rates.clear(), 60000).unref();
createServer(async (req, res) => {
  const reply = (code) => {
    res.writeHead(code, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify({ accepted: code === 202 }));
  };
  if (
    req.url !== '/api/camx' ||
    req.method !== 'POST' ||
    req.headers.origin !== origin ||
    req.headers['content-type'] !== 'application/json'
  )
    return reply(403);
  const ip = req.headers['x-real-ip'] || req.socket.remoteAddress;
  rates.set(ip, (rates.get(ip) || 0) + 1);
  if (rates.get(ip) > 5) return reply(429);
  let payload = '';
  try {
    req.setEncoding('utf8');
    for await (const chunk of req) {
      payload += chunk;
      if (payload.length > 4096) return reply(413);
    }
    const data = JSON.parse(payload);
    const { name, email, city, vehicle, dashcam, interest, consent } = data;
    if (
      Object.keys(data).length !== 7 ||
      ![name, email, city].every(
        (x) =>
          typeof x === 'string' &&
          x.trim() &&
          x.length <= 120 &&
          !/[\x00-\x1f]/.test(x),
      ) ||
      !/^\S+@[^@\s]+\.\S+$/.test(email) ||
      !['Car', 'Two-wheeler', 'Commercial vehicle', 'Other', 'None'].includes(
        vehicle,
      ) ||
      !['Yes', 'No'].includes(dashcam) ||
      !['Waitlist', 'Partnership'].includes(interest) ||
      consent !== 'on'
    )
      return reply(400);
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: 'CAMX ' + interest,
        text: JSON.stringify(data, null, 2),
      }),
      signal: AbortSignal.timeout(10000),
    });
    reply(response.ok && (await response.json()).id ? 202 : 502);
  } catch (e) {
    reply(e instanceof SyntaxError || !payload ? 400 : 502);
  }
}).listen(Number(PORT), '127.0.0.1');
