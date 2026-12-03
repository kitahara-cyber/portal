// OAuth のメタデータ（AI のアプリが最初に見に来る）
const { origin, cors, json } = require('../lib/util');
module.exports = (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.end();
  const o = origin(req), p = String((req.query && req.query.p) || '').replace(/^\/+/, '');
  if (p.startsWith('oauth-protected-resource')) {
    return json(res, 200, { resource: o + '/mcp', authorization_servers: [o], bearer_methods_supported: ['header'], scopes_supported: ['board.read'], resource_name: 'セルコン 見込みボード' });
  }
  if (p.startsWith('oauth-authorization-server') || p.startsWith('openid-configuration')) {
    return json(res, 200, {
      issuer: o, authorization_endpoint: o + '/authorize', token_endpoint: o + '/token', registration_endpoint: o + '/register',
      response_types_supported: ['code'], grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['none', 'client_secret_post', 'client_secret_basic'],
      scopes_supported: ['board.read'],
    });
  }
  json(res, 404, { error: 'not_found' });
};
