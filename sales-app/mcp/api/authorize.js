// 認可：AI のアプリから来たら、Google のログイン（writeup.co.jp だけ）へ送る
const { env, seal, unseal, origin, redirectAllowed, DOMAIN } = require('../lib/util');
const SCOPES = ['openid', 'email', 'https://www.googleapis.com/auth/spreadsheets.readonly'];
function fail(res, msg) { res.statusCode = 400; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end('<meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">' + msg + '</p>'); }
module.exports = (req, res) => {
  const q = req.query || {};
  const client = unseal('client', q.client_id);
  const redirect = String(q.redirect_uri || '');
  if (!client) return fail(res, 'つなぎ方が正しくありません（client_id）。AI のアプリでもう一度つないでください。');
  if (!redirect || !client.r.includes(redirect) || !redirectAllowed(redirect)) return fail(res, 'つなぎ方が正しくありません（redirect_uri）。');
  if (q.response_type !== 'code') return fail(res, 'response_type は code だけです。');
  if (!q.code_challenge || (q.code_challenge_method || 'S256') !== 'S256') return fail(res, 'PKCE（S256）が必要です。');
  const state = seal('state', { cid: q.client_id, ru: redirect, st: q.state || '', cc: q.code_challenge }, 600);
  const g = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  g.search = new URLSearchParams({
    client_id: env('GOOGLE_CLIENT_ID'), redirect_uri: origin(req) + '/oauth/callback', response_type: 'code',
    scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', hd: DOMAIN(), state,
  }).toString();
  res.statusCode = 302; res.setHeader('Location', g.toString()); res.end();
};
