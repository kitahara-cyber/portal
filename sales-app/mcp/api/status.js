// ボードの「AI とつなぐ」カードが状態を見るところ（中身は返さない）
const { env, cors, json } = require('../lib/util');
module.exports = (req, res) => { cors(res); json(res, 200, { ready: !!(env('GOOGLE_CLIENT_ID') && env('GOOGLE_CLIENT_SECRET') && env('SHEET_ID')), version: '1.0.0' }); };
