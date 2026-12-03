// 共通：暗号化（状態をサーバーに持たないため、コードやトークンは暗号化して相手に持たせる）・設定・HTTP
const crypto = require('crypto');

const env = k => (process.env[k] || '').trim();
function key_() {
  const s = env('GOOGLE_CLIENT_SECRET');
  if (!s) throw new Error('GOOGLE_CLIENT_SECRET が未設定です');
  return crypto.createHash('sha256').update('selcon-mcp:v1:' + s).digest();
}
const b64u = b => Buffer.from(b).toString('base64url');
function seal(kind, obj, ttlSec) {
  const body = Object.assign({ k: kind }, obj, ttlSec ? { exp: Math.floor(Date.now() / 1000) + ttlSec } : {});
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key_(), iv);
  const ct = Buffer.concat([c.update(JSON.stringify(body), 'utf8'), c.final()]);
  return b64u(Buffer.concat([iv, c.getAuthTag(), ct]));
}
function unseal(kind, str) {
  try {
    const raw = Buffer.from(String(str || ''), 'base64url');
    if (raw.length < 29) return null;
    const d = crypto.createDecipheriv('aes-256-gcm', key_(), raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    const o = JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8'));
    if (o.k !== kind) return null;
    if (o.exp && o.exp < Date.now() / 1000) return null;
    return o;
  } catch (e) { return null; }
}
const sha256b64u = s => crypto.createHash('sha256').update(s).digest('base64url');

function origin(req) {
  const fixed = env('PUBLIC_URL');
  if (fixed) return fixed.replace(/\/$/, '');
  const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0];
  return proto + '://' + (req.headers['x-forwarded-host'] || req.headers.host);
}
function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Mcp-Session-Id, Mcp-Protocol-Version');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', 'WWW-Authenticate, Mcp-Session-Id');
}
function json(res, code, obj, headers) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  Object.entries(headers || {}).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(obj));
}
async function body(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') return parse_(req.body, req.headers['content-type']);
    if (Buffer.isBuffer(req.body)) return parse_(req.body.toString('utf8'), req.headers['content-type']);
    return req.body || {};
  }
  const chunks = []; for await (const c of req) chunks.push(c);
  return parse_(Buffer.concat(chunks).toString('utf8'), req.headers['content-type']);
}
function parse_(s, ct) {
  if (!s) return {};
  if (/application\/x-www-form-urlencoded/.test(ct || '')) return Object.fromEntries(new URLSearchParams(s));
  try { return JSON.parse(s); } catch (e) { return Object.fromEntries(new URLSearchParams(s)); }
}
// つないでよい戻り先（AI のアプリ）。それ以外の URL には認可コードを渡さない
function redirectAllowed(u) {
  try {
    const x = new URL(u);
    if (x.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(x.hostname)) return true;
    if (x.protocol !== 'https:') return false;
    const extra = env('EXTRA_REDIRECT_HOSTS').split(/[,\s]+/).filter(Boolean);
    return ['claude.ai', 'claude.com', 'chatgpt.com', 'chat.openai.com', 'openai.com'].concat(extra)
      .some(h => x.hostname === h || x.hostname.endsWith('.' + h));
  } catch (e) { return false; }
}
const DOMAIN = () => env('ALLOWED_DOMAIN') || 'writeup.co.jp';
module.exports = { env, seal, unseal, sha256b64u, origin, cors, json, body, redirectAllowed, DOMAIN };
