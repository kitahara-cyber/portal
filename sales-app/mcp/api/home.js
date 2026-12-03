const { origin } = require('../lib/util');
module.exports = (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(`<!doctype html><meta charset="utf-8"><title>セルコン 見込みボード（AI 連携）</title><div style="font:16px/1.8 sans-serif;max-width:640px;margin:40px auto;padding:0 20px">
<h1 style="font-size:22px">セルコン 見込みボード（AI 連携）</h1>
<p>Claude や ChatGPT から見込みボードを読むための MCP サーバーです。AI のアプリのコネクタに、次の URL を追加してください。</p>
<p style="background:#f4f5f7;padding:12px;border-radius:8px;font-family:monospace">${origin(req)}/mcp</p>
<p>はじめに writeup.co.jp の Google アカウントでログインします。読めるのは、その人が見られるスプシの内容だけです（読み取り専用）。</p></div>`);
};
