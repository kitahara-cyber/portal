// トークン：認可コード → アクセストークン、リフレッシュ（Google のトークンを暗号化して包む）
const { env, seal, unseal, sha256b64u, cors, json, body } = require('../lib/util');
function issue(res, email, at, ax, rt, cid) {
  const now = Math.floor(Date.now() / 1000), life = Math.max(60, ax - now);
  const out = { access_token: seal('access', { e: email, at, ax }, life), token_type: 'Bearer', expires_in: life, scope: 'board.read' };
  if (rt) out.refresh_token = seal('refresh', { e: email, rt, cid });
  json(res, 200, out);
}
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.end();
  if (req.method !== 'POST') return json(res, 405, { error: 'invalid_request' });
  const b = await body(req);
  // client_secret_basic で来たときの client_id
  const basic = String(req.headers.authorization || '').match(/^Basic (.+)$/);
  const cid = b.client_id || (basic ? decodeURIComponent(Buffer.from(basic[1], 'base64').toString('utf8').split(':')[0]) : '');
  if (b.grant_type === 'authorization_code') {
    const c = unseal('code', b.code);
    if (!c) return json(res, 400, { error: 'invalid_grant', error_description: 'コードが正しくないか期限切れです' });
    if (cid && cid !== c.cid) return json(res, 400, { error: 'invalid_grant', error_description: 'client_id が違います' });
    if (b.redirect_uri && b.redirect_uri !== c.ru) return json(res, 400, { error: 'invalid_grant', error_description: 'redirect_uri が違います' });
    if (!b.code_verifier || sha256b64u(String(b.code_verifier)) !== c.cc) return json(res, 400, { error: 'invalid_grant', error_description: 'PKCE が合いません' });
    return issue(res, c.e, c.at, c.ax, c.rt, c.cid);
  }
  if (b.grant_type === 'refresh_token') {
    const r0 = unseal('refresh', b.refresh_token);
    if (!r0) return json(res, 400, { error: 'invalid_grant' });
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'), refresh_token: r0.rt, grant_type: 'refresh_token' }) });
    const t = await r.json().catch(() => ({}));
    if (!r.ok || !t.access_token) return json(res, 400, { error: 'invalid_grant', error_description: 'Google のログインが切れました。つなぎ直してください' });
    return issue(res, r0.e, t.access_token, Math.floor(Date.now() / 1000) + (t.expires_in || 3600) - 60, t.refresh_token || r0.rt, r0.cid);
  }
  json(res, 400, { error: 'unsupported_grant_type' });
};
