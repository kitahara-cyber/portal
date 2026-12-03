// Google から戻ってきたところ：会社のアカウントか確かめて、AI のアプリに認可コードを渡す
const { env, seal, unseal, origin, DOMAIN } = require('../lib/util');
function page(res, code, msg) { res.statusCode = code; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end('<meta charset="utf-8"><title>セルコン 見込みボード</title><p style="font:16px sans-serif;padding:24px;line-height:1.8">' + msg + '</p>'); }
module.exports = async (req, res) => {
  const q = req.query || {};
  const st = unseal('state', q.state);
  if (!st) return page(res, 400, '時間が経ちすぎたか、つなぎ方が正しくありません。AI のアプリでもう一度つないでください。');
  const back = (params) => { const u = new URL(st.ru); Object.entries(Object.assign({ state: st.st }, params)).forEach(([k, v]) => v && u.searchParams.set(k, v)); res.statusCode = 302; res.setHeader('Location', u.toString()); res.end(); };
  if (q.error) return back({ error: 'access_denied', error_description: String(q.error) });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code: String(q.code || ''), client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'), redirect_uri: origin(req) + '/oauth/callback', grant_type: 'authorization_code' }) });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || !t.access_token || !t.id_token) return page(res, 400, 'Google のログインを確かめられませんでした（' + (t.error || r.status) + '）。もう一度つないでください。');
  // id_token は Google から直接（TLS で）受け取ったもの。中のメールと会社のドメインを確かめる
  let id = {}; try { id = JSON.parse(Buffer.from(t.id_token.split('.')[1], 'base64url').toString('utf8')); } catch (e) {}
  const email = String(id.email || '').toLowerCase();
  if (!id.email_verified || id.hd !== DOMAIN() || !email.endsWith('@' + DOMAIN())) return page(res, 403, DOMAIN() + ' の Google アカウントでログインしてください（' + (email || '不明') + ' ではつなげません）。');
  const code = seal('code', { cid: st.cid, ru: st.ru, cc: st.cc, e: email, at: t.access_token, ax: Math.floor(Date.now() / 1000) + (t.expires_in || 3600) - 60, rt: t.refresh_token || '' }, 300);
  back({ code });
};
