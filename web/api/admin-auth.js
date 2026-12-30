/* Cookie-based admin session. Requires ADMIN_PASSWORD and ADMIN_SESSION_SECRET env vars. */
const crypto = require('crypto');

const COOKIE = 'brawn_admin';
const MAX_AGE = 8 * 60 * 60; // 8 hours

function sign(payload, secret) {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a || ''));
  const y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function parseCookie(req) {
  const raw = String(req.headers.cookie || '');
  const part = raw.split(';').map((s) => s.trim()).find((s) => s.startsWith(COOKIE + '='));
  return part ? decodeURIComponent(part.slice(COOKIE.length + 1)) : '';
}
function valid(req) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const pass = process.env.ADMIN_PASSWORD;
  if (!secret || !pass) return false;
  const cookie = parseCookie(req);
  const dot = cookie.lastIndexOf('.');
  if (dot < 1) return false;
  const payload = cookie.slice(0, dot);
  const sig = cookie.slice(dot + 1);
  if (!safeEqual(sign(payload, secret), sig)) return false;
  const exp = Number(Buffer.from(payload, 'base64url').toString('utf8'));
  return Number.isFinite(exp) && exp > Date.now();
}
function cookieHeader(value, maxAge) {
  return `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

module.exports = async function handler(req, res) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const pass = process.env.ADMIN_PASSWORD;
  if (!secret || !pass) {
    return res.status(503).json({ error: 'Admin authentication is not configured on the server.' });
  }

  if (req.method === 'GET') {
    return res.status(200).json({ authenticated: valid(req) });
  }

  if (req.method === 'POST') {
    const supplied = String((req.body && req.body.password) || '');
    if (!safeEqual(crypto.createHash('sha256').update(supplied).digest('hex'),
                   crypto.createHash('sha256').update(pass).digest('hex'))) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }
    const payload = Buffer.from(String(Date.now() + MAX_AGE * 1000)).toString('base64url');
    const token = payload + '.' + sign(payload, secret);
    res.setHeader('Set-Cookie', cookieHeader(token, MAX_AGE));
    return res.status(200).json({ authenticated: true });
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', cookieHeader('', 0));
    return res.status(200).json({ authenticated: false });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
};
