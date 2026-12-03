// 動的クライアント登録（RFC 7591）。登録内容は暗号化して client_id にする（サーバーに保存しない）
const { seal, cors, json, body, redirectAllowed } = require('../lib/util');
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.end();
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
  const b = await body(req);
  const uris = Array.isArray(b.redirect_uris) ? b.redirect_uris.map(String) : [];
  if (!uris.length || !uris.every(redirectAllowed)) return json(res, 400, { error: 'invalid_redirect_uri', error_description: 'この戻り先にはつなげません（Claude・ChatGPT のアプリだけ）' });
  const name = String(b.client_name || 'AI').slice(0, 80);
  const client_id = seal('client', { r: uris, n: name });
  json(res, 201, {
    client_id, client_id_issued_at: Math.floor(Date.now() / 1000), client_name: name, redirect_uris: uris,
    grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none',
  });
};
