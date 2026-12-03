// MCP（Streamable HTTP・状態なし）。JSON-RPC を受けて、道具の一覧と実行を返す
const { unseal, origin, cors, json, body } = require('../lib/util');
const { load, SheetsError } = require('../lib/board');
const { TOOLS } = require('../lib/tools');
const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

function unauthorized(req, res, why) {
  json(res, 401, { error: 'invalid_token', error_description: why },
    { 'WWW-Authenticate': `Bearer realm="selcon", error="invalid_token", resource_metadata="${origin(req)}/.well-known/oauth-protected-resource"` });
}
async function handle(msg, auth) {
  const { id, method, params } = msg || {};
  const ok = result => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  if (!method) return err(-32600, 'Invalid Request');
  if (method.startsWith('notifications/')) return null;
  switch (method) {
    case 'initialize':
      return ok({ protocolVersion: VERSIONS.includes(params && params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'selcon-board', title: 'セルコン 見込みボード', version: '1.0.0' },
        instructions: 'セルコン（新規セールス）の見込みボードを読む道具です。データはスプシ【AIOマスター】（商談議事録・セミナー申込フォーム・活動入力など）を、ログインした人の権限で読みます。読み取り専用で、書き込みはできません。担当名の書き方がわからないときは board_info を先に呼んでください。日付は日本時間です。お客様の個人情報は社内での利用にとどめてください。' });
    case 'ping': return ok({});
    case 'tools/list':
      return ok({ tools: TOOLS.map(t => ({ name: t.name, description: t.description, inputSchema: t.inputSchema, annotations: { readOnlyHint: true, openWorldHint: false } })) });
    case 'tools/call': {
      const t = TOOLS.find(x => x.name === (params && params.name));
      if (!t) return err(-32602, '道具がありません：' + (params && params.name));
      try {
        const b = await load(auth.e, auth.at);
        const out = t.run(b.data, (params && params.arguments) || {}, b.ctx);
        return ok({ content: [{ type: 'text', text: JSON.stringify(out, null, 1) }] });
      } catch (e) {
        if (e instanceof SheetsError && e.message === 'auth') throw e;
        const m = e instanceof SheetsError ? 'スプシを読めませんでした：' + e.message + '（このアカウントにスプシの閲覧権限があるか確かめてください）' : 'エラー：' + (e.message || e);
        return ok({ content: [{ type: 'text', text: m }], isError: true });
      }
    }
    case 'resources/list': return ok({ resources: [] });
    case 'prompts/list': return ok({ prompts: [] });
    default: return err(-32601, 'Method not found: ' + method);
  }
}
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.end();
  if (req.method === 'GET') { res.statusCode = 405; res.setHeader('Allow', 'POST'); return res.end(); }
  if (req.method === 'DELETE') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
  const m = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  const auth = m && unseal('access', m[1].trim());
  if (!auth) return unauthorized(req, res, m ? 'トークンが正しくないか期限切れです' : 'ログインが必要です');
  const b = await body(req);
  try {
    if (Array.isArray(b)) { const out = (await Promise.all(b.map(x => handle(x, auth)))).filter(Boolean); return out.length ? json(res, 200, out) : (res.statusCode = 202, res.end()); }
    const out = await handle(b, auth);
    if (!out) { res.statusCode = 202; return res.end(); }
    json(res, 200, out);
  } catch (e) {
    if (e instanceof SheetsError && e.message === 'auth') return unauthorized(req, res, 'Google のログインが切れました');
    json(res, 500, { jsonrpc: '2.0', id: b && b.id, error: { code: -32603, message: String(e.message || e) } });
  }
};
