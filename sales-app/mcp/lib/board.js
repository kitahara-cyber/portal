// 見込みボードのデータを読む。
// ボード本体（Apps Script の Code.gs）をそのまま Node で動かし、スプシは Google Sheets API で「その人の権限で」読む。
// → 画面と同じ判定（ヨミ・担当の推定・期限など）で答えられる。書き込みはしない（読み取り専用）。
const vm = require('vm');
const { env } = require('./util');

const CODE_URL = () => env('CODE_URL') || 'https://raw.githubusercontent.com/kitahara-cyber/portal/sales-app/sales-app/Code.gs';
const SHEETS = ['商談議事録', 'セミナー申込フォーム', '活動入力', '月次集計', '_sales_log'];
let codeCache = { at: 0, script: null };
async function script_() {
  if (codeCache.script && Date.now() - codeCache.at < 10 * 60 * 1000) return codeCache.script;
  const r = await fetch(CODE_URL() + '?t=' + Math.floor(Date.now() / 60000));
  if (!r.ok) { if (codeCache.script) return codeCache.script; throw new Error('ボードのプログラムを読めませんでした（' + r.status + '）'); }
  const src = await r.text();
  codeCache = { at: Date.now(), script: new vm.Script(src + '\n;this.__load = load_; this.__ctx = dealCtx_; this.__me = me_;', { filename: 'Code.gs' }) };
  return codeCache.script;
}

class SheetsError extends Error {}
async function batchGet_(token, id, names) {
  const u = new URL('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) + '/values:batchGet');
  names.forEach(n => u.searchParams.append('ranges', "'" + n.replace(/'/g, "''") + "'"));
  u.searchParams.set('valueRenderOption', 'FORMATTED_VALUE');
  u.searchParams.set('majorDimension', 'ROWS');
  const r = await fetch(u, { headers: { Authorization: 'Bearer ' + token } });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new SheetsError('auth');
  if (!r.ok) throw new SheetsError((j.error && j.error.message) || ('Sheets API ' + r.status));
  const out = {};
  (j.valueRanges || []).forEach((vr, i) => { out[names[i]] = (vr.values || []).map(row => row.map(v => String(v ?? ''))); });
  return out;
}

// Apps Script の SpreadsheetApp などのうち、読み込みで使うところだけを用意する
function makeContext(email, books) {
  const ro = () => { throw new Error('AI 連携は読み取り専用です'); };
  const sheetApi = (name, rows) => {
    const width = Math.max(0, ...rows.map(r => r.length));
    const pad = r => Array.from({ length: width }, (_, i) => String(r[i] ?? ''));
    const range = (r, c, nr = 1, nc = 1) => {
      const get = () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => String((rows[r + i - 1] || [])[c + j - 1] ?? '')));
      return { getValues: get, getDisplayValues: get, getValue: () => get()[0][0], setValue: ro, setValues: ro };
    };
    return {
      getName: () => name, getDataRange: () => ({ getDisplayValues: () => rows.map(pad), getValues: () => rows.map(pad) }),
      getRange: range, getLastRow: () => { let n = rows.length; while (n && rows[n - 1].every(x => x === '')) n--; return n; },
      getLastColumn: () => width, appendRow: ro, hideSheet: ro, insertColumnAfter: ro,
    };
  };
  const book = id => ({ getSheetByName: n => (books[id] && books[id][n]) ? sheetApi(n, books[id][n]) : null, insertSheet: ro, getId: () => id });
  const pad2 = n => String(n).padStart(2, '0');
  const formatDate = (d, tz, p) => {   // 日本時間（夏時間なし）
    const j = new Date(d.getTime() + 9 * 3600e3);
    const map = { yyyy: j.getUTCFullYear(), MM: pad2(j.getUTCMonth() + 1), dd: pad2(j.getUTCDate()), HH: pad2(j.getUTCHours()), mm: pad2(j.getUTCMinutes()), ss: pad2(j.getUTCSeconds()), M: j.getUTCMonth() + 1, d: j.getUTCDate(), u: j.getUTCDay() || 7 };
    return String(p).replace(/'([^']*)'|yyyy|MM|dd|HH|mm|ss|M|d|u/g, (m, lit) => lit !== undefined ? lit : String(map[m]));
  };
  const store = o => ({ getProperty: k => (k in o ? o[k] : null), setProperty: (k, v) => { o[k] = String(v); }, deleteProperty: k => { delete o[k]; } });
  const props = { SHEET_ID: env('SHEET_ID'), MEMBERS: env('MEMBERS') || '[]', ADMINS: env('ADMINS'), CS_SHEET_ID: env('CS_SHEET_ID'), CS_BOARD_URL: env('CS_BOARD_URL') };
  Object.keys(props).forEach(k => { if (!props[k]) delete props[k]; });
  const ctx = {
    console, JSON, Math, Date, Number, String, Object, Array, RegExp, Error, Boolean, parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent,
    SpreadsheetApp: { openById: book },
    PropertiesService: { getScriptProperties: () => store(props), getUserProperties: () => store({}) },
    Session: { getActiveUser: () => ({ getEmail: () => email }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { formatDate, getUuid: () => require('crypto').randomUUID() },
    CacheService: { getScriptCache: () => ({ get: () => null, getAll: () => ({}), put() {}, putAll() {}, remove() {} }) },
    UrlFetchApp: { fetch: ro }, GmailApp: {}, DriveApp: {}, DocumentApp: {}, ScriptApp: {}, HtmlService: {}, Logger: { log() {} },
  };
  vm.createContext(ctx);
  return ctx;
}

const cache = new Map();   // メール → { at, data }（温まっている間だけ。1分）
async function load(email, token, opts) {
  const hit = cache.get(email);
  if (hit && Date.now() - hit.at < 60 * 1000 && !(opts && opts.fresh)) return hit;
  const sid = env('SHEET_ID');
  if (!sid) throw new Error('SHEET_ID が未設定です');
  // メンバーのシート（_sales_members）はまだ無いこともあるので、無ければ外して読み直す
  const getMain = () => batchGet_(token, sid, SHEETS.concat(['_sales_members'])).catch(e => { if (e.message === 'auth') throw e; return batchGet_(token, sid, SHEETS); });
  const [scr, main] = await Promise.all([script_(), getMain()]);
  const books = { [sid]: main };
  const admins = env('ADMINS').toLowerCase().split(/[,\s]+/);
  if (admins.includes(email)) {   // 管理者は CS タスクボードの数字も（読めなければ省く）
    const cs = env('CS_SHEET_ID') || '1GKcj5qfLoaUlhqxEMEicIxhPbCPCyLkUCJkELnK6wkg';
    try { books[cs] = await batchGet_(token, cs, ['_board_db']); } catch (e) { if (e.message === 'auth') throw e; }
  }
  const ctx = makeContext(email, books);
  scr.runInContext(ctx);
  const data = JSON.parse(JSON.stringify(ctx.__load(email)));
  const out = { at: Date.now(), data, ctx };
  cache.set(email, out);
  return out;
}
module.exports = { load, SheetsError };
