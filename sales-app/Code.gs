/**
 * セルコン 見込みボード（Googleアカウントで開く版）
 * - 画面：GitHub kitahara-cyber/portal の sales-app ブランチの sales-app/app.js を読み込んで表示（10分キャッシュ。すぐ反映は refreshApp）
 * - データ：スプレッドシート【AIOマスター】を、表示のたびに読む（リポジトリにはデータを置かない）
 *     商談議事録          … 見込みボード・案件の詳細（ヨミ・次回アクション日・次回アクション内容を書き戻す）
 *     セミナー申込フォーム … セミナー集計・マエカク・フォロー架電（マエカク・追いかけ対応・フォロー架電結果・アポ獲得日などを書き戻す）
 *     活動入力            … 定量（今日の架電数などを書き戻す）
 *     月次集計            … 管理ボード
 *     _sales_log（自動で作る非表示シート）… 経緯・AIの提案・アドレスエラーの記録
 * - 列は「1行目の見出しの名前」で探す。列の位置が変わっても動く。
 *
 * スクリプトプロパティ（値はここに書かない。プロジェクトの設定 → スクリプト プロパティ）
 *   SHEET_ID           【AIOマスター】のスプレッドシートID（必須）
 *   MEMBERS            [{"name":"金﨑","email":"…@writeup.co.jp"}, …]（ボードの担当名とメールの対応）
 *   ADMINS             管理ボードを見られる人のメール（カンマ区切り）
 *   SLACK_WEBHOOK_URL  アドレスエラーの通知先（または SLACK_BOT_TOKEN ＋ SLACK_CHANNEL）
 *   ANTHROPIC_API_KEY  AIの提案・メール下書き（なければ GEMINI_API_KEY。どちらもなければ定型文）
 *
 * 公開設定：デプロイ → 新しいデプロイ → 種類「ウェブアプリ」
 *   次のユーザーとして実行：ウェブアプリケーションにアクセスしているユーザー
 *   アクセスできるユーザー：株式会社ライトアップ（writeup.co.jp）内の全員
 *   （各メンバーが自分のGoogleアカウントで動かす。メールは本人のGmailから送る。初回に出る承認が「Google連携」）
 */

const APP_JS = 'https://raw.githubusercontent.com/kitahara-cyber/portal/sales-app/sales-app/app.js';
const TITLE  = 'セルコン 見込みボード';
const TZ     = 'Asia/Tokyo';
const SH     = { deals: '商談議事録', seminar: 'セミナー申込フォーム', act: '活動入力', monthly: '月次集計', log: '_sales_log' };
const YOMI   = { 'Aヨミ': 'A', 'A': 'A', 'Bヨミ': 'B', 'B': 'B', 'Cヨミ': 'C', 'C': 'C', 'Ｃ': 'C', '長期ヨミ': '長期', 'ネタ': 'ネタ', '受注': '受注', '失注': '失注', '失注・対象顧客なし': '失注', '予算厳しい': '失注', '': '未設定' };
const YOMI_WRITE = ['Aヨミ', 'Bヨミ', 'Cヨミ', '長期ヨミ', 'ネタ', '受注', '失注'];
const RANK_DAYS = { A: 3, B: 7, C: 14, 長期: 30, ネタ: 30, 未設定: 7 };
// CS タスクボード（管理ボードに数字を出す。読むだけ）。値はスクリプト プロパティ CS_SHEET_ID・CS_BOARD_URL で上書きできる
const CS_SHEET_DEFAULT = '1GKcj5qfLoaUlhqxEMEicIxhPbCPCyLkUCJkELnK6wkg';   // タスク管理表（_board_db）
const CS_URL_DEFAULT = 'https://script.google.com/a/macros/writeup.co.jp/s/AKfycbzZpVgr8E8UaEIqSPqhRcq4Z0fZAKDgvzmQwnvI4UHF0oV2eRukxqsBp-6pIt3BFRgr/exec';

/* ---------- バグチェック：エラーを記録して、管理者に知らせる ----------
 * どこで起きても隠しシート「_sales_errors」に 1 行ずつ残す（画面を開く・サーバーの処理・画面の中の JavaScript・読み込みが遅い）。
 * 1 時間ごとの bugCheck（setupBugCheck で入れる）が、主な部分を自分で試し（GitHub の画面・スプシ・データの読み込み・活動入力の今日の行）、
 * 前回から新しいエラーがあれば、トリガーを入れた人（REPORT_TO があればそのアドレス）にメールする。BUG_SLACK_WEBHOOK があれば Slack にも送る。 */
const ERR_SHEET = '_sales_errors';
const SLOW_MS = 25000;
// 入力ミスなど、使い方で起きるもの（報告では分けて出す）
const USER_MSG_RE = /誰の数字かが決まっていません|さんの行がありません|送り先がありません|ひな形が見つかりません|種類が違います|「他のアドレスからメールを送信」に登録されていません|行が動いた|行が動いています|ほかの人が|別の人が/;
function errSheet_() {
  let sh = ss_().getSheetByName(ERR_SHEET);
  if (!sh) { sh = ss_().insertSheet(ERR_SHEET); sh.appendRow(['日時', '人', '場所', '内容', '詳細', '種類', '画面・ブラウザ']); sh.hideSheet(); }
  return sh;
}
function logError_(email, where, err, extra) {
  try {
    extra = extra || {};
    const msg = String(err && err.message || err || '').slice(0, 500), stack = String(err && err.stack || '').slice(0, 1500);
    errSheet_().appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy/MM/dd HH:mm:ss'), email || '', where, msg, stack, extra.level || 'error', String(extra.view || '').slice(0, 300)]);
  } catch (e) { console.error('logError_ ' + e + ' / ' + where + ' / ' + (err && err.message)); }
}
/** 画面から届いたエラー（JavaScript のエラー・読み込めない・遅い）。同じ人の同じエラーは数分に 1 回だけ */
function clientError_(email, req) {
  const c = CacheService.getScriptCache(), msg = String(req.message || '').slice(0, 500), kind = String(req.kind || 'js').slice(0, 30);
  const key = 'cerr:' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, email + kind + msg)).slice(0, 20);
  if (c.get(key)) return { ok: true, skipped: true };
  if ((kind === 'load' || kind === 'api') && c.get('apierr:' + email) === msg.replace(/^Error: /, '').slice(0, 200)) return { ok: true, skipped: true };   // サーバー側でもう記録したもの
  c.put(key, '1', 300);
  logError_(email, 'screen:' + kind, { message: msg, stack: String(req.stack || '') }, { level: kind === 'slow' ? 'warn' : 'error', view: [req.view, req.ua].filter(Boolean).join(' / ') });
  return { ok: true };
}
/** 1 時間ごと：自分で主な部分を試して、新しいエラーがあれば知らせる */
function bugCheck() {
  const p = props_(), me = Session.getEffectiveUser().getEmail(), checks = [];
  let prevNg = []; try { prevNg = JSON.parse(p.getProperty('BUG_CHECK_NG') || '[]'); } catch (e) {}
  // 自動チェックの NG は、NG になったときに 1 回だけ記録する（直るまで毎時間メールが来ないように）
  const tryIt = (name, fn) => { const t0 = Date.now(); try { const r = fn(); checks.push({ name: name, ok: true, ms: Date.now() - t0, note: r || '' }); } catch (e) { checks.push({ name: name, ok: false, ms: Date.now() - t0, note: String(e.message || e) }); if (prevNg.indexOf(name) < 0) logError_(me, 'check:' + name, e); } };
  tryIt('画面のプログラム（GitHub）', () => { const r = UrlFetchApp.fetch(APP_JS, { muteHttpExceptions: true }); if (r.getResponseCode() !== 200) throw new Error('HTTP ' + r.getResponseCode()); });
  tryIt('スプシのシート', () => { const miss = [SH.deals, SH.seminar, SH.act, TPL_SHEET].filter(n => !ss_().getSheetByName(n)); if (miss.length) throw new Error('見つからないシート：' + miss.join('、')); });
  tryIt('データの読み込み', () => { const t0 = Date.now(), D = load_(me), ms = Date.now() - t0; if (!D || !D.deals) throw new Error('案件が読めません'); if (ms > SLOW_MS) throw new Error('読み込みに ' + Math.round(ms / 1000) + ' 秒かかりました（' + D.deals.length + '件）'); return D.deals.length + '件'; });
  tryIt('活動入力の今日の行', () => { const t = table_(SH.act, '日付'), td = today_(); if (!t.v.some((r, i) => i > t.head && isoOf_(t.get(r, '日付')) === td)) throw new Error('今日（' + td + '）の行がありません'); });
  // 前回の報告から後に記録されたエラー
  const last = p.getProperty('BUG_REPORTED_AT') || '', sh = errSheet_(), v = sh.getDataRange().getDisplayValues().slice(1);
  const fresh = v.filter(r => r[0] > last && r[5] !== 'user'), users = v.filter(r => r[0] > last && r[5] === 'user');
  const now = Utilities.formatDate(new Date(), TZ, 'yyyy/MM/dd HH:mm:ss');
  const ngNow = checks.filter(c => !c.ok).map(c => c.name), healed = prevNg.filter(n => ngNow.indexOf(n) < 0);
  p.setProperty('BUG_CHECK_AT', now); p.setProperty('BUG_CHECK_NG', JSON.stringify(ngNow));
  if (healed.length) logError_(me, 'check:直りました', new Error(healed.join('、') + ' が直りました'), { level: 'warn' });
  if (!fresh.length) { if (users.length) p.setProperty('BUG_REPORTED_AT', now); return { sent: false, checks: checks }; }
  const groups = {};
  fresh.forEach(r => { const k = r[2] + '｜' + r[3].slice(0, 80); const g = groups[k] = groups[k] || { where: r[2], msg: r[3], n: 0, who: {}, first: r[0], last: r[0], level: r[5], view: r[6] }; g.n++; g.who[r[1] || '不明'] = 1; g.last = r[0]; });
  const list = Object.values(groups).sort((a, b) => b.n - a.n);
  const label = w => w.replace(/^doGet:/, 'ボードを開く：').replace(/^api:/, 'サーバー：').replace(/^screen:/, '画面：').replace(/^check:/, '自動チェック：');
  const lines = list.map(g => '・' + label(g.where) + '（' + g.n + '回・' + Object.keys(g.who).map(e => e.split('@')[0]).join('、') + '・' + g.first.slice(5, 16) + (g.n > 1 ? '〜' + g.last.slice(11, 16) : '') + '）\n　' + g.msg.slice(0, 160) + (g.view ? '\n　画面：' + g.view.slice(0, 120) : ''));
  const ng = checks.filter(c => !c.ok), url = boardUrl_();
  const body = '見込みボードで、前回の報告から ' + fresh.length + ' 件のエラーがありました（' + list.length + ' 種類）。\n\n' + lines.join('\n\n')
    + '\n\n— 自動チェック（' + now.slice(5, 16) + '）—\n' + checks.map(c => (c.ok ? '✅ ' : '❌ ') + c.name + '（' + (c.ms / 1000).toFixed(1) + '秒）' + (c.note ? '：' + c.note : '')).join('\n')
    + (users.length ? '\n\n※ 入力ミスなど使い方で出たメッセージ ' + users.length + ' 件は、この報告から外しています（管理ボードの「不具合」で見られます）' : '')
    + '\n\n詳しくはスプシの隠しシート「' + ERR_SHEET + '」か、管理ボードの「不具合」へ' + (url ? '\n' + url + '?v=admin' : '');
  const to = p.getProperty('REPORT_TO') || me, subject = '【見込みボード】不具合の報告 ' + fresh.length + '件' + (ng.length ? '（自動チェック NG ' + ng.length + '）' : '');
  try { GmailApp.sendEmail(to, subject, body); } catch (e) { console.error("bug mail " + e); }   // Gmail で送る（ボードがもう持っている許可。別のメールの仕組みを使うと全員に許可の画面がもう一度出る）
  const hook = p.getProperty('BUG_SLACK_WEBHOOK');
  if (hook) try { UrlFetchApp.fetch(hook, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ text: '🐞 *' + subject + '*\n' + body.slice(0, 3500) }), muteHttpExceptions: true }); } catch (e) {}
  p.setProperty('BUG_REPORTED_AT', now);
  return { sent: true, to: to, count: fresh.length, checks: checks };
}
/** エディタから 1 回だけ：1 時間ごとの bugCheck を入れる（入れた人にメールが届く） */
function setupBugCheck() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'bugCheck').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('bugCheck').timeBased().everyHours(1).create();
  errSheet_();
  Logger.log('1 時間ごとにバグチェックをして、新しいエラーがあれば ' + (props_().getProperty('REPORT_TO') || Session.getEffectiveUser().getEmail()) + ' にメールします');
  Logger.log(JSON.stringify(bugCheck()));
}
/** エディタから：テスト用のエラーを 1 件記録して、報告メールが届くか確かめる */
function testBugReport() {
  logError_(Session.getEffectiveUser().getEmail(), 'check:テスト', new Error('バグチェックのテストです（これは本物のエラーではありません）'));
  Logger.log(JSON.stringify(bugCheck()));
}
/** 管理ボードに出す：直近 7 日のエラー */
function recentErrors_() {
  try {
    const sh = ss_().getSheetByName(ERR_SHEET); if (!sh) return [];
    const from = Utilities.formatDate(new Date(Date.now() - 7 * 864e5), TZ, 'yyyy/MM/dd');
    return sh.getDataRange().getDisplayValues().slice(1).filter(r => r[0] >= from).slice(-80).reverse().map(r => ({ at: r[0], who: r[1], where: r[2], msg: r[3], level: r[5], view: r[6] }));
  } catch (e) { return []; }
}

/* ---------- 画面 ---------- */
function appCode_() {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('app_n') || 0);
  if (n) {
    const parts = cache.getAll(Array.from({length: n}, (_, i) => 'app_' + i));
    if (Object.keys(parts).length === n) return Array.from({length: n}, (_, i) => parts['app_' + i]).join('');
  }
  let res, why = '';
  try { res = UrlFetchApp.fetch(APP_JS, {muteHttpExceptions: true}); if (res.getResponseCode() !== 200) why = 'HTTP ' + res.getResponseCode(); }
  catch (e) { why = String(e.message || e); }
  if (why) {
    // GitHub から読めないときは、6 時間とっておいた前回の画面を使う（開かないのを防ぐ）
    const sn = Number(cache.get('appS_n') || 0), sp = sn ? cache.getAll(Array.from({length: sn}, (_, i) => 'appS_' + i)) : {};
    logError_('', 'doGet:画面の読み込み', new Error('画面のプログラムを GitHub から読めませんでした（' + why + '）' + (sn && Object.keys(sp).length === sn ? '。前回の画面で開きました' : '')));
    if (sn && Object.keys(sp).length === sn) return Array.from({length: sn}, (_, i) => sp['appS_' + i]).join('');
    throw new Error('画面のプログラムを読み込めませんでした（' + why + '）');
  }
  const code = res.getContentText('UTF-8'), size = 30000, chunks = {}, stale = {};
  let k = 0;
  for (let i = 0; i < code.length; i += size) { stale['appS_' + k] = chunks['app_' + k] = code.slice(i, i + size); k++; }
  chunks['app_n'] = stale['appS_n'] = String(k);
  cache.putAll(chunks, 600);
  try { cache.putAll(stale, 21600); } catch (e) {}
  return code;
}
function doGet(e) {
  // Google の同意画面で一部の許可（外部サービスへの接続など）を外した人には、足りない許可だけをもう一度たずねる
  if (ScriptApp.requireAllScopes) ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  const p = (e && e.parameter) || {};
  const boot = { url: ScriptApp.getService().getUrl(), email: Session.getActiveUser().getEmail() || '', view: String(p.v || '').replace(/[^a-z]/g, '') };
  try { if (/\/exec$/.test(boot.url) && props_().getProperty('BOARD_URL') !== boot.url) props_().setProperty('BOARD_URL', boot.url); } catch (e) {}   // 通知に載せるボードの URL
  let code;
  try { code = appCode_(); }
  catch (err) {
    logError_(boot.email, 'doGet:画面を開く', err, { view: boot.view });
    const perm = /権限|permission|authorization/i.test(String(err.message));
    return HtmlService.createHtmlOutput('<div style="font:14px/1.7 sans-serif;padding:24px;max-width:640px">' + (perm
      ? '<b>Google の許可が足りません。</b><br>ボードを開き直すと許可の画面が出るので、<b>すべての項目にチェックを入れて</b>「続行」を押してください。<br>画面が出ないときは <a href="https://myaccount.google.com/connections" target="_blank">Google アカウントの「サードパーティ製のアプリとサービス」</a> で「セルコン 見込みボード」のアクセスを削除してから、もう一度開いてください。<p style="color:#888;font-size:12px">' + String(err.message).replace(/</g, '&lt;') + '</p>'
      : String(err.message).replace(/</g, '&lt;')) + '</div>').setTitle(TITLE);
  }
  const html = '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">'
    + '<script>window.__GAS=' + JSON.stringify(boot).replace(/</g, '\\u003c') + ';</script>'
    + '</head><body><div id="gas-loading" style="font:14px sans-serif;padding:24px;color:#555">読み込み中…</div>'
    + '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle(TITLE).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function refreshApp() { CacheService.getScriptCache().remove('app_n'); appCode_(); Logger.log('最新の画面を読み込みました'); }

/* ---------- 窓口（画面から google.script.run.api(req)） ---------- */
function api(req) {
  req = req || {};
  const email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if (req.op === 'clientError') return clientError_(email, req);
  const t0 = Date.now();
  try {
    const out = apiRun_(req, email);
    if (req.op === 'all' && Date.now() - t0 > SLOW_MS) logError_(email, 'api:all（遅い）', new Error('読み込みに ' + Math.round((Date.now() - t0) / 1000) + ' 秒かかりました'), { level: 'warn' });
    return out;
  } catch (err) {
    logError_(email, 'api:' + (req.op || '?'), err, { level: USER_MSG_RE.test(String(err && err.message)) ? 'user' : 'error' });
    try { CacheService.getScriptCache().put('apierr:' + email, String(err && err.message || err).slice(0, 200), 180); } catch (e) {}
    throw err;
  }
}
function apiRun_(req, email) {
  if (!email) throw new Error('signin_required');
  switch (req.op) {
    case 'all':      return load_(email);
    case 'setName':  return setName_(email, req.name);
    case 'deal':     return updateDeal_(email, req);
    case 'complete': return completeDeal_(email, req);
    case 'maekaku':  return maekaku_(email, req);
    case 'follow':   return follow_(email, req);
    case 'activity': return activity_(email, req);
    case 'draft':    return draft_(email, req);
    case 'mail':     return sendMail_(email, req);
    case 'propose':  return propose_(email, req, false);
    case 'proposal': return proposal_(email, req);
    case 'notice':   return logSet_(req.id, 'status', 'done');
    case 'auto':     PropertiesService.getUserProperties().setProperty('autoAdopt', req.on ? '1' : ''); return {ok: true};
    case 'autoFill': PropertiesService.getUserProperties().setProperty('noAutoFill', req.on ? '' : '1'); return {ok: true};   // スプシへの自動入力のオン・オフ（本人の分）
    case 'learnStyle': return learnStyle_(email);
    case 'sync':     return syncMine_(email, !!req.force);
    case 'members': return membersAct_(email, req);
    case 'bulkSend': return bulkSend_(email, req);
    case 'invite':  return invite_(email, req);
    case 'aiDrafts': return aiDrafts_(email, true);
    case 'aiDraftOn': PropertiesService.getUserProperties().setProperty('noAiDraft', req.on ? '' : '1'); return { ok: true };
    case 'aiDraftDone': { const l = logs_().find(x => x.id === req.id && x.type === 'aidraft'); if (!l) throw new Error('not_found'); return logSet_(l.id, 'status', req.sent ? 'done' : 'ignored'); }
    case 'thanksDone': {   // お礼メールを Gmail などで送った場合に「送信済み」にする
      const t = table_(SH.deals); checkRow_(t, Number(req.row), req.company, '社名');
      logAdd_('mail', Number(req.row), req.company, 'お礼メール（ボードの外で送信）', '', email, '', { kind: 'thanks', manual: true, title: 'お礼メールを送信済みにした', src: 'ボード' });
      return { ok: true };
    }
    case 'inbox':    return inboxAct_(email, req);
    default: throw new Error('unknown_op');
  }
}

/* ---------- 小道具 ---------- */
function props_() { return PropertiesService.getScriptProperties(); }
function ss_() {
  const id = props_().getProperty('SHEET_ID');
  if (!id) throw new Error('スクリプトプロパティ SHEET_ID が未設定です');
  return SpreadsheetApp.openById(id);
}
function sheet_(name) { const sh = ss_().getSheetByName(name); if (!sh) throw new Error('シート「' + name + '」が見つかりません'); return sh; }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function addBiz_(d, n) { const t = new Date(d + 'T00:00:00+09:00'); let k = 0; while (k < n) { t.setDate(t.getDate() + 1); const w = Number(Utilities.formatDate(t, TZ, 'u')) % 7; if (w !== 0 && w !== 6) k++; } return Utilities.formatDate(t, TZ, 'yyyy-MM-dd'); }
function addDays_(d, n) { const t = new Date(d + 'T00:00:00+09:00'); t.setDate(t.getDate() + n); return Utilities.formatDate(t, TZ, 'yyyy-MM-dd'); }
function slash_(iso) { return iso ? iso.replace(/-/g, '/') : ''; }
function isoOf_(t, year) {
  t = String(t || '').trim();
  const m = t.match(/(?:(\d{4})\/)?(\d{1,2})[\/月](\d{1,2})/);
  if (!m) return '';
  const md = ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  if (m[1] || year) return Number(m[1] || year) + '-' + md;
  // 年が書いていない日付（「1/5」「11月20日」）は、今日にいちばん近い年にする（12月に「1/5」と書けば来年の1月）
  const td = today_(), ty = Number(td.slice(0, 4)), t0 = new Date(td + 'T00:00:00Z').getTime();
  return [ty - 1, ty, ty + 1].map(y => y + '-' + md).sort((a, b) => Math.abs(new Date(a + 'T00:00:00Z') - t0) - Math.abs(new Date(b + 'T00:00:00Z') - t0))[0];
}
function semKey_(t) {
  const m = String(t || '').match(/(\d{4})\/(\d{1,2})\/(\d{1,2}).*?(\d{1,2}):(\d{2})/);
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) + ' ' + ('0' + m[4]).slice(-2) + ':' + m[5] : '';
}
function staff_(x) { return String(x || '').trim().replace('金崎', '金﨑'); }
function normCo_(x) { return String(x || '').replace(/(株式会社|合同会社|有限会社|医療法人社団|\s|　)/g, '').toLowerCase(); }
/** 担当の推定：セミナー申込の「アポ獲得担当」→ 次回アクション・理由の文に出てくる名前 */
function guessOwner_(co, txt, ownerBy) { return ownerBy[normCo_(co)] || (/金[崎﨑]/.test(txt) ? '金﨑' : (/小口/.test(txt) ? '小口' : '')); }
function ownerMap_() {
  const sem = table_(SH.seminar), m = {};
  sem.v.slice(sem.head + 1).forEach(r => { const st = staff_(sem.get(r, 'アポ獲得担当')); if (st) m[normCo_(sem.get(r, '会社名'))] = st; });
  return m;
}
/** 「担当」列の空欄を、今の推定で埋める（入っている欄は触らない）。setup から呼ぶ。エディタで単独でも実行できる */
function fillOwners() {
  return lock_(() => {
    const t = table_(SH.deals), by = ownerMap_();
    if (!('担当' in t.col)) throw new Error('「担当」列がありません。先に setup を実行してください');
    const c = t.col['担当'], rng = t.sh.getRange(t.head + 2, c + 1, Math.max(1, t.v.length - t.head - 1), 1), vals = rng.getValues();
    let n = 0;
    t.v.slice(t.head + 1).forEach((r, i) => {
      const co = t.get(r, '社名').trim();
      if (!co || String(vals[i][0] || '').trim()) return;
      const g = guessOwner_(co, t.get(r, '次回アクション内容') + t.get(r, '理由'), by);
      if (g) { vals[i][0] = g; n++; }
    });
    rng.setValues(vals);
    Logger.log('担当を ' + n + ' 件埋めました（推定できない行は空のまま）');
    return n;
  });
}
function clip_(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; }
/** 見出しの行を探して、見出し名 → 列番号（0始まり）の表を返す */
function table_(name, headName) {
  const sh = sheet_(name), v = sh.getDataRange().getDisplayValues();
  let h = 0;
  if (headName) { for (let i = 0; i < Math.min(10, v.length); i++) if (v[i].indexOf(headName) >= 0) { h = i; break; } }
  const col = {};
  v[h].forEach((c, i) => { const k = String(c).trim(); if (k && !(k in col)) col[k] = i; });
  // 「受注金額（万円）」のように単位が付いた見出しは「受注金額」でも引けるように
  v[h].forEach((c, i) => { const k = String(c).trim().replace(/[（(][^（）()]*[）)]$/, '').trim(); if (k && !(k in col)) col[k] = i; });
  return { sh: sh, v: v, head: h, col: col, get: (r, k) => (k in col ? String(r[col[k]] || '') : '') };
}
function setCell_(t, row, key, value) {
  if (!(key in t.col)) throw new Error('列「' + key + '」がシート「' + t.sh.getName() + '」にありません（README の「スプシに足す列」を参照）');
  t.sh.getRange(row, t.col[key] + 1).setValue(value);
}
function checkRow_(t, row, company, key) {
  const r = t.v[row - 1];
  if (!r || String(r[t.col[key]] || '').trim() !== String(company || '').trim()) throw new Error('row_mismatch：スプシの行が動いています。画面を読み込み直してください');
}
function lock_(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }

/* ---------- 名前・権限 ---------- */
/* メンバー（担当名とメール）：非表示シート「_sales_members」が大元。なければスクリプト プロパティ MEMBERS。
 * 管理者は画面から変えると スクリプト プロパティ ADMINS に入る（シートは全員が編集できるので、管理者の権限はシートに置かない） */
const MEMBERS_SHEET = '_sales_members';
function members_() {
  try {
    const sh = ss_().getSheetByName(MEMBERS_SHEET);
    if (sh) return sh.getDataRange().getDisplayValues().slice(1).map(r => ({ name: String(r[0]).trim(), email: String(r[1]).trim().toLowerCase() })).filter(m => m.name && m.email);
  } catch (e) {}
  try { return JSON.parse(props_().getProperty('MEMBERS') || '[]'); } catch (e) { return []; }
}
/** メンバーに招待メールを送る（管理者の Gmail から。ボードの URL とはじめ方だけ） */
function invite_(email, req) {
  if (!me_(email).admin) throw new Error('招待は管理者だけです');
  const to = String(req.email || '').trim().toLowerCase();
  if (!/@writeup\.co\.jp$/.test(to)) throw new Error('writeup.co.jp のアドレスだけ招待できます');
  const url = ScriptApp.getService().getUrl(), name = staff_(req.name) || '';
  GmailApp.sendEmail(to, '【セルコン 見込みボード】ご招待', [
    (name ? name + 'さん' : '') + '\n',
    'セルコンの見込みボードに登録しました。下の URL から開いてください。',
    url, '',
    'はじめて開くときに Google の許可画面が出ます。「詳細」→「許可」まで進めてください（自分の Gmail・ドライブ・スプシをこのボードで使うための許可です）。',
    '開くと、担当の「今日やること」「見込みボード」「定量」などが見られます。', '',
    '分からないことがあれば ' + email + ' まで。'].join('\n'));
  logAdd_('event', '', '', to + ' を招待しました', '', email, '', { title: 'メンバー招待', src: 'ボード' });
  return { ok: true, url: url };
}
function admins_() { return String(props_().getProperty('ADMINS') || '').toLowerCase().split(/[,\s]+/).filter(Boolean); }
function membersAct_(email, req) {
  if (!me_(email).admin) throw new Error('メンバーの追加・変更は管理者だけです');
  if (req.action === 'save') {
    const list = (req.list || []).map(m => ({ name: staff_(m.name).slice(0, 20), email: String(m.email || '').trim().toLowerCase(), admin: !!m.admin }))
      .filter((m, i, a) => m.email && /@writeup\.co\.jp$/.test(m.email) && a.findIndex(x => x.email === m.email) === i);   // 同じアドレスは1つに
    if (!list.some(m => m.admin && m.email === email)) throw new Error('自分の管理者を外すことはできません（ほかの管理者に頼んでください）');
    lock_(() => {
      let sh = ss_().getSheetByName(MEMBERS_SHEET);
      if (!sh) { sh = ss_().insertSheet(MEMBERS_SHEET); sh.hideSheet(); }
      sh.clearContents();
      const rows = [['担当名', 'メールアドレス']].concat(list.filter(m => m.name).map(m => [m.name, m.email]));
      sh.getRange(1, 1, rows.length, 2).setValues(rows);
      props_().setProperty('ADMINS', list.filter(m => m.admin).map(m => m.email).join(','));
    });
  }
  const ad = admins_(), ms = members_(), out = ms.map(m => ({ name: m.name, email: m.email, admin: ad.indexOf(m.email) >= 0 }));
  ad.filter(a => !ms.some(m => m.email === a)).forEach(a => out.push({ name: '', email: a, admin: true }));   // 担当名なしの管理者（北原さんなど）
  return { list: out };
}
function me_(email) {
  const m = members_().find(x => String(x.email || '').toLowerCase() === email);
  const up = PropertiesService.getUserProperties();
  return { email: email, name: m ? m.name : (up.getProperty('name') || ''), admin: admins_().indexOf(email) >= 0, auto: !!up.getProperty('autoAdopt'), autoFill: up.getProperty('noAutoFill') !== '1', aiDraft: up.getProperty('noAiDraft') !== '1', slack: !!(props_().getProperty('SLACK_WEBHOOK_URL') || props_().getProperty('SLACK_BOT_TOKEN')), styled: !!up.getProperty('mailStyle'), llm: !!(props_().getProperty('ANTHROPIC_API_KEY') || props_().getProperty('GEMINI_API_KEY')) };
}
function setName_(email, name) {
  name = String(name || '').trim().slice(0, 20);
  if (!name) throw new Error('名前を選んでください');
  PropertiesService.getUserProperties().setProperty('name', name);
  return {ok: true};
}

/* ---------- 記録（_sales_log：id, at, type, row, company, text, due, by, status, extra） ---------- */
function logSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(SH.log);
  if (!sh) { sh = ss.insertSheet(SH.log); sh.getRange(1, 1, 1, 10).setValues([['id', 'at', 'type', 'row', 'company', 'text', 'due', 'by', 'status', 'extra']]); sh.hideSheet(); }
  return sh;
}
function logAdd_(type, row, company, text, due, by, status, extra) {
  const id = Utilities.getUuid().slice(0, 13);
  logSheet_().appendRow([id, new Date().toISOString(), type, row || '', company || '', String(text || '').slice(0, 1000), due || '', by || '', status || '', extra ? JSON.stringify(extra) : '']);
  return id;
}
function logs_() {
  const sh = logSheet_(), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 10).getDisplayValues().map((r, i) => ({ line: i + 2, id: r[0], at: r[1], type: r[2], row: Number(r[3]) || 0, company: r[4], text: r[5], due: r[6], by: r[7], status: r[8], extra: (() => { try { return JSON.parse(r[9] || '{}'); } catch (e) { return {}; } })() }));
}
function logSet_(id, field, value) {
  const cols = { status: 9, text: 6, due: 7 };
  const hit = logs_().find(l => l.id === id);
  if (!hit) throw new Error('not_found');
  logSheet_().getRange(hit.line, cols[field]).setValue(value);
  return {ok: true};
}

/* ---------- 読み込み（画面に渡す形はここで作る） ---------- */
function load_(email) {
  const me = me_(email), today = today_();
  const sem = table_(SH.seminar), deals = table_(SH.deals), logs = logs_();
  const semRows = sem.v.slice(sem.head + 1).map((r, i) => ({ r: r, row: sem.head + 2 + i })).filter(x => sem.get(x.r, 'タイムスタンプ').trim());
  // 会社 → アポ獲得担当・メール（担当の推定と宛先の初期値）
  const ownerBy = {}, mailBy = {}, personBy = {};
  semRows.forEach(x => {
    const k = normCo_(sem.get(x.r, '会社名'));
    const st = staff_(sem.get(x.r, 'アポ獲得担当')); if (st) ownerBy[k] = st;
    const em = sem.get(x.r, 'メールアドレス').trim(); if (em) mailBy[k] = em;
    const pn = sem.get(x.r, 'ご担当者名').trim(); if (pn) personBy[k] = pn;
  });
  const byRow = {};
  logs.forEach(l => { if (l.row) (byRow[l.row] = byRow[l.row] || []).push(l); });
  const out = { today: today, me: me, members: members_().map(m => m.name), deals: [], ownerCol: '担当' in deals.col };
  if (me.admin) { try { out.appUrl = ScriptApp.getService().getUrl(); } catch (e) {} }
  if (me.admin) { out.errors = recentErrors_(); out.bugCheckAt = props_().getProperty('BUG_CHECK_AT') || ''; }
  { const T = templates_(); out.templates = T.list; out.tplUrls = T.urls; out.tplUrl = T.url; }
  deals.v.slice(deals.head + 1).forEach((r, i) => {
    const row = deals.head + 2 + i, co = deals.get(r, '社名').trim();
    if (!co) return;
    const yomi = deals.get(r, 'ヨミ').trim(), nextRaw = deals.get(r, '次回アクション日').replace(/\n/g, ' ').trim(), due = isoOf_(nextRaw);   // 年がない日付は今日にいちばん近い年（12月の「1/5」は来年）
    const txt = deals.get(r, '次回アクション内容') + deals.get(r, '理由');
    const set = staff_(deals.get(r, '担当')), owner = set || guessOwner_(co, txt, ownerBy) || '未設定';
    const lg = (byRow[row] || []).filter(l => l.company === co);
    const date = isoOf_(deals.get(r, '商談日'), today.slice(0, 4));
    const sentThanks = lg.some(l => l.type === 'mail' && l.extra.kind === 'thanks');
    out.deals.push({
      id: row, date: date, company: co, yomi: yomi || '未設定', rank: YOMI[yomi] || '未設定',
      product: deals.get(r, '提案商材').trim() || '—', amount: deals.get(r, '受注金額').trim(),
      due: due, dueRaw: nextRaw.replace(/(?:\d{4}\/)?\d{1,2}[\/月]\d{1,2}日?/, '').trim() ? nextRaw : '',
      na: clip_(deals.get(r, '次回アクション内容'), 200), memo: clip_(deals.get(r, '理由'), 200), job: clip_(deals.get(r, '仕事内容'), 40),
      size: deals.get(r, '社員数').trim(), pref: deals.get(r, '都道府県').trim(),
      minutes: !!deals.get(r, '商談議事録').trim(), kickoff: !!deals.get(r, 'キックオフ議事録').trim(), owner: owner, ownerSet: !!set,
      email: mailBy[normCo_(co)] || '', person: personBy[normCo_(co)] || '',
      thanks: sentThanks ? 'sent' : (date && date >= addDays_(today, -2) && deals.get(r, '商談議事録').trim() ? 'draft' : 'none'),
      events: lg.filter(l => ['mail', 'event', 'bounce', 'minutes', 'inbox', 'aidraft'].indexOf(l.type) >= 0).reverse().map(l => ({ d: l.at.slice(0, 10), t: l.extra.title || l.type, s: l.text, src: l.extra.src || 'ボード', url: l.extra.url || '' })),
      files: lg.filter(l => l.type === 'minutes').reverse().map(l => ({ d: l.at.slice(0, 10), name: l.text, url: l.extra.url || '' })),
      done: lg.filter(l => l.type === 'done').reverse().map(l => ({ date: l.at.slice(0, 10), text: l.text }))
    });
  });
  // セミナー（開催日別）・申込日別の集客・商談日・アポを取った日
  const agg = {}, daily = {}, mdays = {}, apo = {}, fails = {}, follow = [], maekaku = [], people = {}, from60 = addDays_(today, -60);
  semRows.forEach(x => {
    const r = x.r, k = semKey_(sem.get(r, 'セミナー参加希望日')), part = sem.get(r, '参加有無').trim(), chase = sem.get(r, '追いかけ対応').trim();
    if (k) {
      const a = agg[k] = agg[k] || { at: k, apps: 0, attend: 0, absent: 0, unknown: 0, meet: 0 };
      a.apps++; if (part === '参加') a.attend++; else if (part === '不参加') a.absent++; else a.unknown++;
      if (chase.indexOf('商談設定済') >= 0) a.meet++;
    }
    const d = isoOf_(sem.get(r, 'タイムスタンプ')), intro = staff_(sem.get(r, '紹介元（名前）')) || '不明';
    (daily[d] = daily[d] || {})[intro] = ((daily[d] || {})[intro] || 0) + 1;
    const md = isoOf_(sem.get(r, '商談獲得日')); if (md) mdays[md] = (mdays[md] || 0) + 1;
    const ad = isoOf_(sem.get(r, 'アポ獲得日'));
    if (ad) { const who = staff_(sem.get(r, 'アポ獲得担当')) || '不明'; (apo[ad] = apo[ad] || {})[who] = ((apo[ad] || {})[who] || 0) + 1; }
    Object.keys(sem.col).forEach(h => { if (String(r[sem.col[h]]).indexOf('送信失敗') === 0) fails[h] = (fails[h] || 0) + 1; });
    const base = { row: x.row, company: sem.get(r, '会社名').trim() || '（会社名なし）', industry: clip_(sem.get(r, '業種'), 20), person: sem.get(r, 'ご担当者名').trim(), role: clip_(sem.get(r, '部署 / 役職'), 20), phone: sem.get(r, '電話番号').trim(), email: sem.get(r, 'メールアドレス').trim(), sem: k, intro: staff_(sem.get(r, '紹介元（名前）')) };
    if (k && k.slice(0, 10) <= today && part === '参加' && ['追いかけ済', '商談設定済'].indexOf(chase) < 0) follow.push(Object.assign({ status: chase || '未着手', last: clip_(sem.get(r, 'フォロー架電結果'), 120) }, base));
    const mk = sem.get(r, 'マエカク').trim();
    // 開催回ごとの申込者（直近60日とこれから）。セミナーの画面で開催日を押すと出す
    if (k && k.slice(0, 10) >= from60) (people[k] = people[k] || []).push({ row: x.row, bulk: sem.get(r, BULK_COL).trim(), company: base.company, person: base.person, role: base.role, industry: base.industry, phone: base.phone, email: base.email,
      intro: sem.get(r, '紹介元（名前）').trim(), maekaku: mk, part: part, chase: chase, meet: isoOf_(sem.get(r, '商談獲得日')), comment: clip_(sem.get(r, 'コメント'), 80) });
    if (k && k.slice(0, 10) >= today && ['参加', 'キャンセル', '不参加'].indexOf(mk) < 0) maekaku.push(Object.assign({ status: mk || '未確認' }, base));
  });
  out.seminars = Object.keys(agg).sort().map(k => agg[k]);
  out.semPeople = people;
  out.daily = daily; out.mdays = mdays; out.apo = apo; out.fails = fails; out.follow = follow; out.maekaku = maekaku;
  // 活動入力
  const act = table_(SH.act, '日付'), am = {}, docCol = Object.keys(act.col).find(k => /^AIバード資料送付/.test(k)) || 'AIバード資料送付数';
  act.v.slice(act.head + 1).forEach(r => {
    const d = isoOf_(act.get(r, '日付')), who = staff_(act.get(r, '担当者'));
    if (!d || !who) return;
    const n = k => Number(String(act.get(r, k)).replace(/[^\d]/g, '')) || 0;
    const v = [n('架電数'), n('通電数'), n('セミナー集客数'), n(docCol), n('商談')];   // 商談＝その日の商談アポ獲得数（G列）
    if (v.some(Boolean)) (am[d] = am[d] || {})[who] = v;
  });
  out.act = am;
  // 月次集計
  try {
    const all = sheet_(SH.monthly).getDataRange().getDisplayValues();
    const h = Math.max(0, all.findIndex(r => String(r[0]).trim() === '期間開始'));   // 見出しの行を探す（上に余白の行があっても動く）
    const mo = all.slice(h);
    out.monthlyHead = mo[0].slice(1); out.monthly = {};
    mo.slice(1).forEach(r => { const m = String(r[0] || '').match(/(\d{4})\D+(\d{1,2})/); if (m) out.monthly[m[1] + '-' + ('0' + m[2]).slice(-2)] = r.slice(1); });   // 「2026/11/01」「2026年11月」どちらでも
  } catch (e) { out.monthlyHead = []; out.monthly = {}; }
  // CS タスクボード（管理者・開発者だけ）
  if (me.admin) { try { out.cs = csSummary_(today); } catch (e) { out.cs = { error: String(e.message || e), url: props_().getProperty('CS_BOARD_URL') || CS_URL_DEFAULT }; } }
  // 記録：AIの提案・アドレスエラー・受信（取り込みは画面を開いたあと syncMine_ が裏で行う）
  const fresh = logs_();
  out.proposals = fresh.filter(l => l.type === 'proposal' && l.status === 'open').map(l => ({ id: l.id, dealId: l.row, company: l.company, text: l.text, due: l.due }));
  // 対応済みになった返信（直近14日）。「Gmail で返信済み」「ボードからメール送信」「手で対応済み」「関係ない」を見分けて出す
  const since14 = Date.now() - 14 * 864e5, closedBy = {};
  fresh.filter(l => l.type === 'event' && l.extra.title === '返信済み（Gmail）').forEach(l => { closedBy[l.row + '|' + l.text] = l.at; });
  out.inboxDone = fresh.filter(l => l.type === 'inbox' && ['done', 'ignored'].indexOf(l.status) >= 0 && (l.by === email || me.admin) && (Number(l.extra.at) || new Date(l.at).getTime()) >= since14)
    .reverse().slice(0, 50).map(l => {
      const g = closedBy[l.row + '|「' + l.text + '」に返信しました'];
      return { id: l.id, dealId: l.row, company: l.company, at: l.extra.date || l.at, from: l.extra.from || '', subject: l.text, url: l.extra.url || '', mine: l.by === email,
        how: l.status === 'ignored' ? '関係ない' : g ? 'Gmail で返信済み' : '対応済み', closedAt: g ? Utilities.formatDate(new Date(g), TZ, 'M/d HH:mm') : '' };
    });
  out.aiDrafts = fresh.filter(l => l.type === 'aidraft' && l.status === 'open' && (l.by === email || me.admin)).reverse().slice(0, 50)
    .map(l => ({ id: l.id, dealId: l.row, company: l.company, subject: l.text, url: l.extra.url || '', kind: AI_KINDS[l.extra.kind] || '', to: l.extra.to || '', at: l.at.slice(0, 10), mine: l.by === email }));
  out.inbox = fresh.filter(l => l.type === 'inbox' && l.status === 'open' && (l.by === email || me.admin)).reverse().slice(0, 100)
    .map(l => ({ id: l.id, dealId: l.row, company: l.company, at: l.extra.date || l.at, from: l.extra.from || '', subject: l.text, snippet: l.extra.snippet || '', url: l.extra.url || '', mine: l.by === email, owner: (members_().find(m => String(m.email || '').toLowerCase() === l.by) || {}).name || l.by.split('@')[0] }));
  out.sync = { at: Number(PropertiesService.getUserProperties().getProperty('syncAt') || 0), drive: !!PropertiesService.getUserProperties().getProperty('driveOk') };
  out.notices = fresh.filter(l => l.type === 'bounce' && l.status !== 'done' && l.by === email).map(l => ({ id: l.id, dealId: l.row, company: l.company, to: l.extra.to || '', subject: l.extra.subject || '' }));
  return out;
}

/* ---------- CS タスクボードの集計（_board_db を読むだけ。書き込まない） ---------- */
function csSummary_(today) {
  const p = props_(), url = p.getProperty('CS_BOARD_URL') || CS_URL_DEFAULT;
  const sh = SpreadsheetApp.openById(p.getProperty('CS_SHEET_ID') || CS_SHEET_DEFAULT).getSheetByName('_board_db');
  if (!sh) throw new Error('タスク管理表に _board_db がありません');
  const n = sh.getLastRow(), docs = {};
  if (n >= 2) sh.getRange(2, 1, n - 1, 2).getValues().forEach(r => { if (r[0] && !(r[0] in docs)) { try { docs[r[0]] = JSON.parse(r[1]); } catch (e) {} } });
  const roster = ((docs['config/roster'] || {}).members) || [];
  const nameOf = k => { const m = roster.find(x => x.key === k); return m ? (m.name || m.full || k) : k; };
  const OPEN = ['todo', 'reopen', 'doing', 'blocked', 'review'];
  const isRemind = (id, t) => t.remind === true || (t.remind !== false && (/^auto-(mtg|tr|sum|yor)-/.test(id) || /^dc-(fb|yor)-/.test(id) || /^【全体連絡】/.test(String(t.title || ''))));
  const weekAgo = addDays_(today, -7);
  const out = { url: url, open: 0, overdue: 0, today: 0, review: 0, blocked: 0, remind: 0, doneWeek: 0, byMember: {}, latestReport: '', overdueList: [] };
  Object.keys(docs).forEach(path => {
    const m = path.match(/^tasks\/([^\/]+)$/); if (!m) return;
    const id = m[1], t = docs[path] || {};
    if (t.status === 'done' && String(t.doneAt || '').slice(0, 10) >= weekAgo) out.doneWeek++;
    if (OPEN.indexOf(t.status) < 0) return;
    if (isRemind(id, t)) { out.remind++; return; }
    out.open++;
    const due = String(t.due || '').slice(0, 10), over = !!due && due < today;
    if (over) { out.overdue++; if (out.overdueList.length < 8) out.overdueList.push({ title: clip_(t.title, 50), due: due, who: (t.assignees || []).map(nameOf).join('・') }); }
    if (due === today) out.today++;
    if (t.status === 'review') out.review++;
    if (t.status === 'blocked') out.blocked++;
    (t.assignees && t.assignees.length ? t.assignees : ['（担当なし）']).forEach(k => { const nm = nameOf(k), b = out.byMember[nm] = out.byMember[nm] || { open: 0, overdue: 0 }; b.open++; if (over) b.overdue++; });
  });
  out.overdueList.sort((a, b) => a.due < b.due ? -1 : 1);
  out.latestReport = Object.keys(docs).filter(k => /^reports\/\d{4}-\d{2}-\d{2}$/.test(k)).sort().pop() || '';
  out.latestReport = out.latestReport.slice(8);
  return out;
}

/* ---------- 書き込み：商談議事録 ---------- */
function updateDeal_(email, req) {
  const me = me_(email);
  return lock_(() => {
    const t = table_(SH.deals), row = Number(req.row);
    checkRow_(t, row, req.company, '社名');
    if (req.yomi != null) {
      if (YOMI_WRITE.indexOf(req.yomi) < 0) throw new Error('ヨミの値が正しくありません');
      const old = t.get(t.v[row - 1], 'ヨミ');
      setCell_(t, row, 'ヨミ', req.yomi);
      logAdd_('event', row, req.company, (old || '未設定') + ' → ' + req.yomi, '', email, '', { title: 'ヨミを変更', src: 'ボード' });
    }
    if (req.na != null) {
      const na = String(req.na).trim();
      if (!na) throw new Error('次回アクション内容を入力してください');
      let due = String(req.due || '');
      if (!due) { const rank = YOMI[t.get(t.v[row - 1], 'ヨミ').trim()] || '未設定', n = RANK_DAYS[rank] || 7; due = (rank === '長期' || rank === 'ネタ') ? addDays_(today_(), n) : addBiz_(today_(), n); }
      setCell_(t, row, '次回アクション内容', na);
      setCell_(t, row, '次回アクション日', slash_(due));
      logAdd_('event', row, req.company, na, due, email, '', { title: '次回アクションを設定', src: 'ボード' });
      return { ok: true, due: due, auto: !req.due };
    }
    if (req.due != null && req.na == null) setCell_(t, row, '次回アクション日', slash_(req.due));
    if (req.owner != null) {
      const old = staff_(t.get(t.v[row - 1], '担当')), nw = staff_(req.owner).slice(0, 20);
      setCell_(t, row, '担当', nw);
      logAdd_('event', row, req.company, (old || '未設定') + ' → ' + (nw || '未設定'), '', email, '', { title: '担当を変更', src: 'ボード' });
    }
    return { ok: true, by: me.name };
  });
}
function completeDeal_(email, req) {
  return lock_(() => {
    const t = table_(SH.deals), row = Number(req.row);
    checkRow_(t, row, req.company, '社名');
    const cur = t.get(t.v[row - 1], '次回アクション内容').trim();
    if (!cur) throw new Error('完了にする次回アクションがありません');
    logAdd_('done', row, req.company, cur, '', email, '', {});
    setCell_(t, row, '次回アクション内容', '');
    setCell_(t, row, '次回アクション日', '');
    return { ok: true };
  });
}

/* ---------- 書き込み：セミナー申込フォーム（A〜R列はGASが位置で使うので、見出しで探した列だけを書く） ---------- */
function maekaku_(email, req) {
  if (['参加', '不通', 'リスケ', 'キャンセル'].indexOf(req.value) < 0) throw new Error('マエカクの値が正しくありません');
  return lock_(() => { const t = table_(SH.seminar), row = Number(req.row); checkRow_(t, row, req.company, '会社名'); setCell_(t, row, 'マエカク', req.value); return { ok: true }; });
}
function follow_(email, req) {
  const me = me_(email), today = today_(), md = Number(today.slice(5, 7)) + '/' + Number(today.slice(8));
  return lock_(() => {
    const t = table_(SH.seminar), row = Number(req.row);
    checkRow_(t, row, req.company, '会社名');
    const prev = t.get(t.v[row - 1], 'フォロー架電結果');
    if (req.result === '不通') {
      setCell_(t, row, 'フォロー架電結果', (md + ' ' + me.name + '不通' + (prev ? '　' + prev : '')).slice(0, 2000));
      setCell_(t, row, '追いかけ対応', '追いかけ中');
    } else if (req.result === '終了') {
      setCell_(t, row, '追いかけ対応', '追いかけ済');
    } else if (req.result === 'アポ') {
      const date = String(req.date || ''); if (!date) throw new Error('商談日を入れてください');
      setCell_(t, row, '追いかけ対応', '商談設定済');
      setCell_(t, row, '商談獲得日', slash_(date));        // 今の運用どおり、この欄は「商談する日」
      setCell_(t, row, 'アポ獲得担当', me.name);
      setCell_(t, row, 'アポ獲得日', slash_(today));       // 足した列：アポを取った日
      setCell_(t, row, 'フォロー架電結果', (md + ' ' + me.name + ' ' + Number(date.slice(5, 7)) + '/' + Number(date.slice(8)) + 'に商談アポ獲得' + (prev ? '　' + prev : '')).slice(0, 2000));
    } else throw new Error('結果の値が正しくありません');
    return { ok: true };
  });
}

/* ---------- 活動入力の受け皿：1年先の月末まで「日付 × 担当者」の行がなければ足す ----------
 * 最後の日付の行と同じ並び（担当者）で、通電率・獲得率は同じ数式、書式は最後の行をまねる。
 * 日付のない行（手で入れたもの）はそのまま残し、その下に足す。今日の数字を保存するとき・毎朝の通知のときに動く */
const ACT_AHEAD_MONTHS = 12;   // 何か月先の月末まで行を用意しておくか（1年分。シートは分けずに同じシートに続ける）
function ensureActRows_(until) {
  const t = table_(SH.act, '日付'), sh = t.sh, width = t.v[t.head].length;
  until = until || (function () { const d = new Date(today_() + 'T00:00:00+09:00'); return Utilities.formatDate(new Date(d.getFullYear(), d.getMonth() + ACT_AHEAD_MONTHS + 1, 0), TZ, 'yyyy-MM-dd'); })();
  let lastIso = '', lastRow = 0;
  t.v.forEach((r, i) => { if (i <= t.head) return; const iso = isoOf_(t.get(r, '日付')); if (iso && iso >= lastIso) { lastIso = iso; lastRow = i + 1; } });
  if (!lastIso || lastIso >= until) return 0;
  const names = [];
  t.v.forEach((r, i) => { if (i > t.head && isoOf_(t.get(r, '日付')) === lastIso) { const n = staff_(t.get(r, '担当者')); if (n && names.indexOf(n) < 0) names.push(n); } });
  members_().map(m => staff_(m.name)).filter(n => n && names.indexOf(n) < 0).forEach(n => names.push(n));
  const fx = { '通電率': (n) => '=IFERROR(D' + n + '/C' + n + ',0)', '獲得率（通電比）': (n) => '=IFERROR(F' + n + '/D' + n + ',0)' };
  const start = Math.max(sh.getLastRow(), lastRow) + 1, rows = [];
  for (let d = addDays_(lastIso, 1); d <= until; d = addDays_(d, 1)) names.forEach(n => {
    const rowNo = start + rows.length, line = new Array(width).fill('');
    line[t.col['日付']] = d.replace(/-/g, '/'); line[t.col['担当者']] = n;
    Object.keys(fx).forEach(k => { if (k in t.col) line[t.col[k]] = fx[k](rowNo); });
    rows.push(line);
  });
  if (!rows.length) return 0;
  if (sh.getMaxRows() < start + rows.length - 1) sh.insertRowsAfter(sh.getMaxRows(), start + rows.length - 1 - sh.getMaxRows());
  sh.getRange(start, 1, rows.length, width).setValues(rows);
  sh.getRange(lastRow, 1, 1, width).copyFormatToRange(sh, 1, width, start, start + rows.length - 1);
  return rows.length;
}
/** エディタから手で動かす用：1年先の月末まで活動入力の行を作る */
function setupActRows() { return lock_(() => ensureActRows_()); }

/* ---------- 書き込み：活動入力（今日・自分の行。数式の列には触らない） ---------- */
function activity_(email, req) {
  const me = me_(email);
  if (me.admin && req.as) me.name = staff_(req.as);   // 管理者・開発者は、選んだメンバーの行に入れられる
  if (!me.name) throw new Error('誰の数字かが決まっていません');
  const today = today_();
  return lock_(() => {
    ensureActRows_();   // 1年先までの受け皿がなければ作る
    const t = table_(SH.act, '日付');
    let row = 0;
    t.v.forEach((r, i) => { if (i > t.head && isoOf_(t.get(r, '日付')) === today && staff_(t.get(r, '担当者')) === me.name) row = i + 1; });
    if (!row) throw new Error('活動入力に今日（' + today + '）の ' + me.name + ' さんの行がありません');
    const v = k => Math.max(0, Math.floor(Number(req[k]) || 0));
    setCell_(t, row, '架電数', v('calls')); setCell_(t, row, '通電数', v('conn')); setCell_(t, row, 'セミナー集客数', v('shu'));
    const docCol = Object.keys(t.col).find(k => /^AIバード資料送付/.test(k));
    if (docCol && req.docs !== undefined) setCell_(t, row, docCol, v('docs'));
    if ('商談' in t.col && req.meet !== undefined) setCell_(t, row, '商談', v('meet'));
    return { ok: true };
  });
}

/* ---------- メール：下書き（各自の書き方で）・送信（本人のGmailから）・アドレスエラー ---------- */
function dealCtx_(row, company) {
  const t = table_(SH.deals); checkRow_(t, row, company, '社名');
  const r = t.v[row - 1], g = k => t.get(r, k);
  return { company: company, yomi: g('ヨミ'), product: g('提案商材'), next: g('次回アクション内容'), nextDate: g('次回アクション日'), memo: g('理由'), job: g('仕事内容'),
    minutes: String(g('商談議事録')).slice(0, 6000), kickoff: String(g('キックオフ議事録')).slice(0, 2000), date: g('商談日') };
}
/* ---------- セミナー後の一括メール（参加者に商談打診・不参加者にリスケ）。画面で選んで、押した人の Gmail から 1 通ずつ送る ----------
 * ひな形はスプシ「商談メールひな形」の種類「一括：商談打診」「一括：リスケ」。列「送信元」にアドレスがあれば、そのアドレスで送る
 * （Gmail の「他のアドレスからメールを送信」に登録してある人だけ）。送ったら申込フォームの右端の列「一括メール」に記録し、二重に送らない */
const BULK_COL = '一括メール';
const BULK_MAX = 150;
function bulkSend_(email, req) {
  const me = me_(email), kind = String(req.kind || ''), test = !!req.test;
  if (['一括：商談打診', '一括：リスケ'].indexOf(kind) < 0) throw new Error('種類が違います');
  const tp = templates_().list.find(t => String(t.id) === String(req.tpl) && t.kind === kind);
  if (!tp) throw new Error('ひな形が見つかりません。スプシ「' + TPL_SHEET + '」を確かめて、画面を読み込み直してください');
  const from = String(tp.from || '').trim().toLowerCase();
  if (from && from !== email) {
    const al = GmailApp.getAliases().map(a => String(a).toLowerCase());
    if (al.indexOf(from) < 0) throw new Error('送信元の ' + from + ' が、あなたの Gmail の「他のアドレスからメールを送信」に登録されていません。登録するか、ひな形の「送信元」を空にしてください');
  }
  const list = (req.rows || []).slice(0, test ? 1 : BULK_MAX);
  if (!list.length) throw new Error('送り先がありません');
  const label = kind.replace('一括：', ''), opt = from && from !== email ? { from: from } : {};
  return lock_(() => {
    const t = table_(SH.seminar);
    if (!(BULK_COL in t.col) && !test) { const c = t.sh.getLastColumn() + 1; t.sh.getRange(t.head + 1, c).setValue(BULK_COL); t.col[BULK_COL] = c - 1; }
    const sent = [], skipped = [], stamp = Utilities.formatDate(new Date(), TZ, 'yyyy/MM/dd HH:mm');
    list.forEach(x => {
      const row = Number(x.row), r = t.v[row - 1];
      const to = r ? String(r[t.col['メールアドレス']] || '').trim() : '';
      if (!r || !to || to.toLowerCase() !== String(x.email || '').trim().toLowerCase()) { skipped.push({ row: row, why: '行が動いたかメールが変わっています' }); return; }
      const prev = BULK_COL in t.col ? String(r[t.col[BULK_COL]] || '') : '';
      if (!test && prev.indexOf(label) >= 0) { skipped.push({ row: row, why: '送信済み' }); return; }
      const person = String(r[t.col['ご担当者名']] || '').trim(), sei = person.split(/[\s　]+/)[0] || person;
      const ctx = { 会社名: String(r[t.col['会社名']] || '').trim(), 名前: person, 姓: sei, ご担当者名: person, 自分の名前: me.name || '', セミナー日: semKey_(r[t.col['セミナー参加希望日']]).slice(0, 10).replace(/-/g, '/') };
      const subject = fillTpl_(tp.subject, ctx), body = fillTpl_(tp.body, ctx);
      if (/\[(姓|名前|会社名)\]/.test(subject + body)) { skipped.push({ row: row, why: '名前か会社名が空です' }); return; }
      GmailApp.sendEmail(test ? email : to, (test ? '【テスト】' : '') + subject, body, opt);
      if (test) { sent.push({ row: row, to: email }); return; }
      t.sh.getRange(row, t.col[BULK_COL] + 1).setValue((prev ? prev + '\n' : '') + label + ' ' + stamp + ' ' + (me.name || email));
      sent.push({ row: row, to: to });
    });
    if (!test && sent.length) logAdd_('bulk', '', '', label + ' ' + sent.length + '件（ひな形「' + tp.name + '」）', '', email, 'done', { kind: kind, tpl: tp.name, rows: sent.map(x => x.row) });
    return { ok: true, sent: sent.length, skipped: skipped, test: test, from: opt.from || email };
  });
}

/* ---------- メールのひな形（スプシ「商談メールひな形」。メンバーごとに何個でも。画面のメール作成で選べる） ----------
 * 列：担当 / 種類 / ひな形名 / 件名 / 本文 / メモ。担当が「共通」の行は全員が使える。
 * 種類：お礼・追いかけ・結論の確認・日程調整・資料送付・その他。種類「日程調整URL」の行は、その人の日程調整 URL（本文の列に URL）。
 * 差し込み：{{会社名}} {{ご担当者名}} {{自分の名前}} {{提案商材}} {{次回アクション}} {{商談日}} {{日程調整URL}}。[ ] は手で埋めるところ。 */
const TPL_SHEET = '商談メールひな形';
const TPL_KINDS = ['お礼', '追いかけ', '結論の確認', '日程調整', '資料送付', 'その他', '一括：商談打診', '一括：リスケ'];
function templates_() {
  const out = { list: [], urls: {}, url: '' };
  try {
    const sh = ss_().getSheetByName(TPL_SHEET);
    if (!sh) return out;
    try { out.url = ss_().getUrl() + '#gid=' + sh.getSheetId(); } catch (e) {}
    const v = sh.getDataRange().getDisplayValues(), h = v[0].map(x => String(x).trim()), ix = k => h.indexOf(k);
    const c = { owner: ix('担当'), kind: ix('種類'), name: ix('ひな形名'), subject: ix('件名'), body: ix('本文'), from: ix('送信元') };
    if (c.owner < 0 || c.body < 0) return out;
    v.slice(1).forEach((r, i) => {
      const g = k => c[k] >= 0 ? String(r[c[k]]).trim() : '';
      const owner = g('owner') === '共通' ? '共通' : staff_(g('owner')) || g('owner'), kind = g('kind'), body = c.body >= 0 ? String(r[c.body]) : '';
      if (!owner || !body.trim()) return;
      if (kind === '日程調整URL') { out.urls[owner] = body.trim(); return; }
      out.list.push({ id: i + 2, owner: owner, kind: TPL_KINDS.indexOf(kind) >= 0 ? kind : 'その他', name: g('name') || kind || 'ひな形', subject: g('subject'), body: body, from: g('from') });
    });
  } catch (e) { console.warn('templates ' + e); }
  return out;
}
/** 種類に合うひな形を選ぶ：自分の同じ種類 →（追いかけ・結論の確認は）自分の追いかけ → 共通の同じ種類 */
function pickTpl_(list, owner, kind) {
  const f = (o, k) => list.find(t => t.owner === o && t.kind === k);
  return f(owner, kind) || (['追いかけ', '結論の確認'].indexOf(kind) >= 0 ? f(owner, '追いかけ') || f(owner, '結論の確認') : null) || f('共通', kind) || null;
}
function fillTpl_(s, ctx) {
  return String(s || '').replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (m, k) => ctx[k] ? ctx[k] : (k in ctx ? '[' + k + ']' : m));
}
function tplCtx_(me, deal, urls) {
  return { 会社名: deal.company || '', ご担当者名: deal.person || '', 自分の名前: me.name || '', 提案商材: deal.product && deal.product !== '—' ? deal.product : '',
    次回アクション: deal.na || '', 商談日: deal.date ? Number(deal.date.slice(5, 7)) + '月' + Number(deal.date.slice(8, 10)) + '日' : '', 日程調整URL: (urls || {})[me.name] || '' };
}
function draft_(email, req) {
  const me = me_(email), c = dealCtx_(Number(req.row), req.company), style = PropertiesService.getUserProperties().getProperty('mailStyle') || '';
  const thanks = req.kind === 'thanks';
  const sys = 'あなたは株式会社ライトアップのセールス担当「' + me.name + '」のメールを代筆します。日本語のビジネスメールを、件名と本文に分けて JSON {"subject":"…","body":"…"} だけで返してください。' +
    '宛名は「' + c.company + '\\n[ご担当者名] 様」で始め、署名は書かない。記録にないことは作らない。400字以内。' + (style ? '\n本人の書き方の特徴：' + style : '');
  const AI_ASK = {
    call: '追いかけのメールを書いてください。次回アクションの件で、相手の状況をうかがう。返信しやすいように、質問は1つにする。',
    wait: '結論をうかがうメールを書いてください。検討結果を確認し、決めやすい材料（いつまでに・どの選択肢か）を添える。押し付けない。',
    schedule: '次回の打ち合わせの日程調整メールを書いてください。候補日は「[候補日1]／[候補日2]／[候補日3]」、日程調整のURLを使うときは「[日程調整URL]」と書く。',
    send: '資料や情報を送るメールを書いてください。添付やURLは「[資料URL]」と書き、要点を2〜3行で添える。' };
  const user = (thanks ? '商談のお礼メールを書いてください。商談の要点と次回までの宿題を短く入れる。' : (AI_ASK[req.aiKind] || '追いかけのメールを書いてください。次回アクションの件で、相手の検討状況をうかがう。')) +
    '\n\n社名：' + c.company + '\nヨミ：' + c.yomi + '\n提案商材：' + c.product + '\n次回アクション：' + c.next + '（' + c.nextDate + '）\nメモ：' + c.memo + '\n商談議事録：\n' + (c.minutes || '（なし）');
  const base = req.tpl && req.tpl.body ? '\n\n【このひな形の文面・言い回し・構成をそのまま使ってください。[ ] の部分と、この案件に合わない部分だけを記録に合わせて直す。宛名と名乗りもひな形どおり】\n件名：' + String(req.tpl.subject || '').slice(0, 200) + '\n本文：\n' + String(req.tpl.body).slice(0, 3000) : '';
  const r = llmJson_(sys + (base ? '\nひな形が渡されたときは、ひな形の書き方を最優先する（400字を超えてもよい）。' : ''), user + base);
  if (r && r.subject && r.body) return { subject: String(r.subject), body: String(r.body), by: r.__by };
  if (base) return { subject: String(req.tpl.subject || ''), body: String(req.tpl.body), by: 'tpl' };
  const head = c.company + '\n[ご担当者名] 様\n\nお世話になっております。株式会社ライトアップの' + me.name + 'です。\n';
  return thanks
    ? { subject: '本日のお打ち合わせのお礼', body: head + '本日はお時間をいただき、ありがとうございました。\n\n・[決定事項]\n・[次回までの宿題]\n\n引き続きよろしくお願いいたします。', by: 'template' }
    : { subject: 'その後のご検討状況について', body: head + '先日はありがとうございました。\n' + (c.next ? '「' + c.next + '」の件でご連絡しました。\n' : '') + 'その後のご検討状況はいかがでしょうか。\n\n引き続きよろしくお願いいたします。', by: 'template' };
}
/* ---------- AI が期限切れの追いかけメールを下書き（送信はしない）→ Slack で知らせる ----------
 * 本人の案件で、次回アクション日が過ぎていて、種類が「架電・連絡／返事待ち／日程調整／資料送付」のもの。
 * 1日1回（ボードを開いたとき）。同じ案件は5日に1回まで。1回に5件まで。 */
const AI_KINDS = { call: '追いかけ', wait: '結論の確認', schedule: '日程調整', send: '資料送付' };
// 次回アクションの種類（画面と同じ決まり。最初の一文から）
const NA_KINDS_ = [
  ['schedule', /日程|リスケ|TimeRex|商談設定|予約/], ['event', /イベント|交流会|勉強会|セミナー|マエカク|登壇/],
  ['onboard', /キックオフ|初期設定|サポートチーム|管理画面|販売先共有|アカウント|運用担当/, true],
  ['meeting', /再商談|商談(?!録画)|打ち?合わ?せ|打合せ|面談|ミーティング|MTG|すり合わせ/i],
  ['send', /送付|送信|送る|再送|資料|メール|クーポン|動画|パンフ|共有|案内/], ['call', /架電|電話|連絡|状況確認|フォロー|挨拶|声がけ/],
  ['wait', /返事待ち|返答待ち|返信待ち|待ち|結論|先方|いただ(く|ける)|次第/], ['check', /社内|確認|開発|回答|報告|協議|検討/]];
function naKind_(na, rank) {
  if (!na) return '';
  const ok = x => !x[2] || rank === '受注' || /キックオフ/.test(na);
  const first = String(na).split(/[。\n／]/).map(x => x.trim()).filter(Boolean)[0] || na;
  const hit = NA_KINDS_.find(x => ok(x) && x[1].test(first)) || NA_KINDS_.find(x => ok(x) && x[1].test(na));
  return hit ? hit[0] : 'other';
}
function aiDrafts_(email, force) {
  const up = PropertiesService.getUserProperties(), day = today_();
  if (up.getProperty('noAiDraft') === '1') return { made: 0, skipped: 'off' };
  if (!force && up.getProperty('aiDraftDay') === day) return { made: 0, skipped: 'today' };
  up.setProperty('aiDraftDay', day);
  const me = me_(email);
  if (!me.name) return { made: 0, skipped: 'noname' };
  const D = load_(email), recent = {};
  logs_().filter(l => l.type === 'aidraft' && Date.now() - new Date(l.at).getTime() < 5 * 864e5).forEach(l => { recent[l.row + '|' + l.company] = 1; });
  const sem = table_(SH.seminar), personBy = {};
  sem.v.slice(sem.head + 1).forEach(r => { const p = sem.get(r, 'ご担当者名').trim(); if (p) personBy[normCo_(sem.get(r, '会社名'))] = p; });
  const pool = D.deals.filter(d => ['受注', '失注'].indexOf(d.rank) < 0 && d.owner === me.name && d.na && d.due && d.due < day && AI_KINDS[naKind_(d.na, d.rank)] && !recent[d.id + '|' + d.company]);
  const made = [], noMail = pool.filter(d => !d.email).map(d => d.company);
  pool.filter(d => d.email).slice(0, 5).forEach(d => {
    const k = naKind_(d.na, d.rank);
    try {
      const tp = pickTpl_(D.templates || [], me.name, AI_KINDS[k]), ctx = tplCtx_(me, d, D.tplUrls);
      const filled = tp ? { subject: fillTpl_(tp.subject, ctx) || 'ご連絡', body: fillTpl_(tp.body, ctx) } : null;
      const dr = filled && !me.llm ? Object.assign({ by: 'tpl' }, filled) : draft_(email, { row: d.id, company: d.company, kind: 'follow', aiKind: k, tpl: filled });
      const body = dr.body.replace('[ご担当者名]', personBy[normCo_(d.company)] || '[ご担当者名]');
      const g = GmailApp.createDraft(d.email, dr.subject, body);
      let url = 'https://mail.google.com/mail/u/0/#drafts';
      try { url += '?compose=' + g.getMessage().getId(); } catch (e) {}
      logAdd_('aidraft', d.id, d.company, dr.subject, '', email, 'open', { draftId: g.getId(), url: url, kind: k, to: d.email, title: 'AI が追いかけメールを下書き（' + AI_KINDS[k] + '）', src: 'AI' });
      made.push({ company: d.company, subject: dr.subject, kind: AI_KINDS[k] + (tp ? '・ひな形「' + tp.name + '」' : '') });
    } catch (e) { console.warn('aidraft ' + e); }
  });
  if (made.length) notifySlack_('🤖 ' + me.name + 'さんの期限切れの次回アクションから、追いかけメールの下書きを ' + made.length + ' 件作りました。\nGmail の「下書き」を確認して、よければそのまま送ってください（まだ送信していません）。\n' +
    made.map(m => '・' + m.company + '（' + m.kind + '）「' + m.subject + '」').join('\n') + (noMail.length ? '\n※宛先のメールが分からず作れなかった案件：' + noMail.slice(0, 5).join('、') : '') +
    '\nボード：' + boardUrl_() + '?v=today');
  return { made: made.length, list: made, noMail: noMail };
}
function sendMail_(email, req) {
  const to = String(req.to || '').trim(), subject = String(req.subject || '').trim(), body = String(req.body || '');
  if (!to || !subject || !body.trim()) throw new Error('宛先・件名・本文を入れてください');
  const row = Number(req.row);
  dealCtx_(row, req.company);   // 行の確認
  if (!/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(to)) {
    const id = logAdd_('bounce', row, req.company, '宛先の形が正しくありません：' + to, '', email, 'open', { to: to, subject: subject, title: 'アドレスエラー', src: 'Gmail' });
    notifySlack_('【アドレスエラー】' + req.company + ' 宛て「' + subject + '」：宛先「' + to + '」の形が正しくないため送れませんでした（' + me_(email).name + '）');
    return { ok: false, bounce: id };
  }
  GmailApp.sendEmail(to, subject, body);
  logs_().filter(l => l.type === 'inbox' && l.status === 'open' && l.row === row && l.company === req.company).forEach(l => logSet_(l.id, 'status', 'done'));
  logAdd_('mail', row, req.company, subject, '', email, '', { to: to, subject: subject, kind: req.kind || 'follow', title: req.kind === 'thanks' ? 'お礼メールを送信' : '追いかけメールを送信', src: 'Gmail' });
  if (req.next) updateDeal_(email, { row: row, company: req.company, na: '返信の確認', due: addBiz_(today_(), 3) });
  return { ok: true };
}
/** 送ったメールが戻ってきていないか（本人のGmailを見る）。見つけたら記録して Slack に通知 */
function checkBounces_(email, logs) {
  const up = PropertiesService.getUserProperties();
  const last = Number(up.getProperty('bounceCheckedAt') || 0);
  if (Date.now() - last < 10 * 60 * 1000) return;   // 10分に1回
  up.setProperty('bounceCheckedAt', String(Date.now()));
  const sent = logs.filter(l => l.type === 'mail' && l.by === email && l.extra.to);
  if (!sent.length) return;
  const seen = JSON.parse(up.getProperty('bounceSeen') || '[]');
  GmailApp.search('from:(mailer-daemon OR postmaster) newer_than:7d', 0, 20).forEach(th => th.getMessages().forEach(m => {
    const id = m.getId(); if (seen.indexOf(id) >= 0) return;
    seen.push(id);
    const text = m.getPlainBody();
    const hit = sent.find(l => text.indexOf(l.extra.to) >= 0);
    if (!hit) return;
    logAdd_('bounce', hit.row, hit.company, '「' + hit.extra.to + '」に届きませんでした', '', email, 'open', { to: hit.extra.to, subject: hit.extra.subject, title: 'アドレスエラー', src: 'Gmail' });
    notifySlack_('【アドレスエラー】' + hit.company + ' 宛て「' + hit.extra.subject + '」が届きませんでした（宛先：' + hit.extra.to + '・送信：' + me_(email).name + '）');
  }));
  up.setProperty('bounceSeen', JSON.stringify(seen.slice(-200)));
}
function notifySlack_(text) {
  const p = props_(), hook = p.getProperty('SLACK_WEBHOOK_URL'), token = p.getProperty('SLACK_BOT_TOKEN'), ch = p.getProperty('SLACK_CHANNEL');
  try {
    if (hook) { const r = UrlFetchApp.fetch(hook, { method: 'post', contentType: 'application/json; charset=utf-8', muteHttpExceptions: true, payload: JSON.stringify({ text: text }) }); if (r.getResponseCode() !== 200) console.warn('slack ' + r.getResponseCode() + ' ' + r.getContentText()); }
    else if (token && ch) UrlFetchApp.fetch('https://slack.com/api/chat.postMessage', { method: 'post', contentType: 'application/json; charset=utf-8', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token }, payload: JSON.stringify({ channel: ch, text: text }) });
  } catch (e) { console.warn('slack ' + e); }
}
/* ---------- 毎朝の Slack 通知：期限切れ・期限が近い次回アクション（担当ごと） ----------
 * 平日の朝（setupDailyNotify で時間トリガーを入れる）。担当の Slack ID はスクリプト プロパティ SLACK_IDS（{"金﨑":"U…"}）でメンション。 */
const NOTIFY_RANK = { A: 0, B: 1, C: 2, 長期: 3, ネタ: 4, 未設定: 5 };
function boardUrl_() { const u = props_().getProperty('BOARD_URL'); if (u) return u; try { return ScriptApp.getService().getUrl(); } catch (e) { return ''; } }
function dailyNotify() {
  const today = today_(), w = Number(Utilities.formatDate(new Date(), TZ, 'u'));
  try { lock_(() => ensureActRows_()); } catch (e) { console.warn('actRows ' + e); }   // 活動入力の1年先までの行（土日も）
  if (w >= 6) return;                                   // 土日は送らない
  const email = Session.getEffectiveUser().getEmail(), D = load_(email), next = addBiz_(today, 1);
  let ids = {}; try { ids = JSON.parse(props_().getProperty('SLACK_IDS') || '{}'); } catch (e) {}
  const open = D.deals.filter(d => ['受注', '失注'].indexOf(d.rank) < 0 && d.na && d.due);
  const byOwner = {};
  open.forEach(d => {
    const st = d.due < today ? 'over' : d.due === today ? 'today' : d.due <= next ? 'soon' : '';
    if (!st) return;
    (byOwner[d.owner] = byOwner[d.owner] || { over: [], today: [], soon: [] })[st].push(d);
  });
  const owners = Object.keys(byOwner).sort((a, b) => (a === '未設定') - (b === '未設定') || byOwner[b].over.length - byOwner[a].over.length);
  if (!owners.length) return;
  const md = iso => Number(iso.slice(5, 7)) + '/' + Number(iso.slice(8, 10));
  const sortD = l => l.sort((a, b) => (NOTIFY_RANK[a.rank] ?? 9) - (NOTIFY_RANK[b.rank] ?? 9) || (a.due < b.due ? -1 : 1));
  const line = d => '　・' + d.company + '（' + d.yomi + '・' + md(d.due) + '）' + clip_(d.na, 40);
  const wd = '日月火水木金土'[new Date(today + 'T00:00:00+09:00').getDay()];
  const parts = ['📋 *見込みボード：' + md(today) + '（' + wd + '）の次回アクション*'];
  owners.forEach(o => {
    const x = byOwner[o], who = ids[o] ? '<@' + ids[o] + '>' : o + 'さん';
    parts.push('', (o === '未設定' ? '担当未設定' : who) + '　🔴期限切れ ' + x.over.length + '件 ・ 🟡今日 ' + x.today.length + '件 ・ 🔵' + md(next) + ' ' + x.soon.length + '件');
    if (x.over.length) { parts.push('🔴 期限切れ'); sortD(x.over).slice(0, 5).forEach(d => parts.push(line(d))); if (x.over.length > 5) parts.push('　ほか ' + (x.over.length - 5) + '件'); }
    if (x.today.length) { parts.push('🟡 今日が期限'); sortD(x.today).slice(0, 5).forEach(d => parts.push(line(d))); }
    if (x.soon.length) { parts.push('🔵 次の営業日が期限'); sortD(x.soon).slice(0, 5).forEach(d => parts.push(line(d))); }
  });
  parts.push('', 'ボード：' + boardUrl_() + '?v=today');
  notifySlack_(parts.join('\n'));
  try { calendarBlocks_(byOwner, today); } catch (e) { console.warn('calendar ' + e); }
}
/* ---------- Google カレンダー：期限切れを片付ける時間を、担当者にカレンダー招待で入れる ----------
 * 毎朝の通知と一緒に動く。予定は専用カレンダー「セルコン 見込みボード」に作り、担当者をゲストに招待する。
 * 時間は 9:00〜10:00（埋まっていれば 19:00〜20:00）。担当者の予定が見られないときは 9:00〜10:00。期限切れが0件の人には入れない。 */
const CAL_NAME = 'セルコン 見込みボード', CAL_SLOTS = [[9, 10], [19, 20]];
function boardCal_() {
  const id = props_().getProperty('CAL_ID');
  let cal = id ? CalendarApp.getCalendarById(id) : null;
  if (!cal) { cal = CalendarApp.createCalendar(CAL_NAME, { summary: '見込みボードが自動で入れる「期限切れ処理」の予定', timeZone: TZ }); props_().setProperty('CAL_ID', cal.getId()); }
  return cal;
}
function calendarBlocks_(byOwner, today) {
  if (props_().getProperty('CAL_OFF') === '1') return;
  if (props_().getProperty('CAL_DAY') === today) return;          // 1日1回
  props_().setProperty('CAL_DAY', today);
  const mails = {}; members_().forEach(m => { mails[m.name] = m.email; });
  const cal = boardCal_(), at = (h) => new Date(today + 'T' + ('0' + h).slice(-2) + ':00:00+09:00');
  Object.keys(byOwner).forEach(o => {
    const x = byOwner[o], to = mails[o];
    if (!to || !x.over.length) return;
    // 担当者の予定が見られれば、空いている枠を選ぶ
    let slot = CAL_SLOTS[0];
    try {
      const their = CalendarApp.getCalendarById(to);
      if (their) slot = CAL_SLOTS.find(s => !their.getEvents(at(s[0]), at(s[1])).some(e => !e.isAllDayEvent())) || null;
    } catch (e) {}
    if (!slot) return;
    const list = x.over.slice().sort((a, b) => (NOTIFY_RANK[a.rank] ?? 9) - (NOTIFY_RANK[b.rank] ?? 9) || (a.due < b.due ? -1 : 1));
    const desc = ['見込みボードの期限切れの次回アクションです（ヨミの高い順）。この時間でまとめて片付けましょう。', '']
      .concat(list.slice(0, 15).map(d => '・' + d.company + '（' + d.yomi + '・' + d.due.slice(5).replace('-', '/') + '）' + clip_(d.na, 60)))
      .concat(list.length > 15 ? ['ほか ' + (list.length - 15) + '件'] : [], ['', 'ボード：' + boardUrl_() + '?v=today']).join('\n');
    cal.createEvent('【見込みボード】期限切れ処理（' + x.over.length + '件）', at(slot[0]), at(slot[1]), { description: desc, guests: to, sendInvites: true });
  });
}
/** カレンダー招待を止める・再開する（エディタから実行） */
function calendarOff() { props_().setProperty('CAL_OFF', '1'); Logger.log('カレンダー招待を止めました'); }
function calendarOn() { props_().deleteProperty('CAL_OFF'); Logger.log('カレンダー招待を再開しました'); }
/** 毎朝の通知を入れる（エディタから一度だけ実行。平日 8時台に dailyNotify が動く） */
function setupDailyNotify() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'dailyNotify').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailyNotify').timeBased().atHour(8).nearMinute(30).everyDays(1).inTimezone(TZ).create();
  Logger.log('毎朝 8:30 ごろに期限切れ・期限が近い次回アクションを Slack に送るようにしました（土日は送りません）');
}
/** Slack の通知先の確認用（エディタから実行） */
function testSlack() {
  notifySlack_('✅ セルコン 見込みボードからのテスト通知です。\nこれからここに「AI が下書きした追いかけメール」と「アドレスエラー」の通知が届きます。');
  Logger.log(props_().getProperty('SLACK_WEBHOOK_URL') ? '送りました（Slack を確認してください）' : 'SLACK_WEBHOOK_URL が入っていません');
}
/** 本人の送信済みメールから書き方の特徴をまとめて覚える（下書きに使う） */
function learnStyle_(email) {
  const bodies = GmailApp.search('in:sent -to:writeup.co.jp newer_than:90d', 0, 8).map(th => { const ms = th.getMessages(); const m = ms.filter(x => String(x.getFrom()).toLowerCase().indexOf(email) >= 0).pop(); return m ? m.getPlainBody().split(/\n-- ?\n|\n>/)[0].slice(0, 800) : ''; }).filter(Boolean).slice(0, 5);
  if (!bodies.length) throw new Error('送信済みメールが見つかりませんでした');
  const r = llmJson_('メールの書き方の特徴を、代筆に使えるように日本語でまとめます。JSON {"style":"…"} だけを返す。200字以内。宛名・挨拶・結び・文の長さ・敬語の強さ・よく使う言い回しを書く。個人名や会社名は書かない。', bodies.join('\n\n----\n\n'));
  if (!r || !r.style) throw new Error('AIの設定がないため、書き方を覚えられませんでした');
  PropertiesService.getUserProperties().setProperty('mailStyle', String(r.style).slice(0, 400));
  return { ok: true, style: r.style };
}

/* ---------- 取り込み：本人のドライブの議事録・本人のGmailに来た返信 ----------
 * 実行するのはボードを開いた本人（その人の権限で、その人のドライブとGmailだけを見る）。
 * 画面を開いたあと裏で呼ばれ、15分に1回まで。「今すぐ取り込む」は force。 */
const MINUTES_WORDS = ['議事録', 'Gemini', 'メモ', '文字起こし', 'Notes', 'notes'];
const FREE_MAIL = /(^|\.)(gmail\.com|googlemail\.com|yahoo\.co\.jp|ymail\.ne\.jp|icloud\.com|me\.com|mac\.com|outlook\.(com|jp)|hotmail\.(com|co\.jp)|live\.(com|jp)|msn\.com|docomo\.ne\.jp|ezweb\.ne\.jp|au\.com|softbank\.ne\.jp|i\.softbank\.jp|nifty\.com|ybb\.ne\.jp|ocn\.ne\.jp|so-net\.ne\.jp|biglobe\.ne\.jp)$/i;
function syncMine_(email, force) {
  const up = PropertiesService.getUserProperties();
  if (!force && Date.now() - Number(up.getProperty('syncAt') || 0) < 15 * 60 * 1000) return { skipped: true, minutes: 0, inbox: 0 };
  up.setProperty('syncAt', String(Date.now()));
  const t = table_(SH.deals), logs = logs_(), sem = table_(SH.seminar);
  // 案件の一覧（同じ会社が複数行あるときは、商談日の新しい行を使う）
  const byKey = {}, om = ownerMap_();
  t.v.slice(t.head + 1).forEach((r, i) => {
    const co = t.get(r, '社名').trim(), k = normCo_(co);
    if (!co || k.length < 2) return;
    const d = { row: t.head + 2 + i, company: co, key: k, date: isoOf_(t.get(r, '商談日')), empty: !t.get(r, '商談議事録').trim(),
      owner: staff_(t.get(r, '担当')) || guessOwner_(co, t.get(r, '次回アクション内容') + t.get(r, '理由'), om) || '' };
    if (!byKey[k] || d.date >= byKey[k].date) byKey[k] = d;
  });
  const res = { minutes: 0, inbox: 0, errors: [] };
  try { res.minutes = syncDrive_(email, t, logs, byKey); up.setProperty('driveOk', '1'); } catch (e) { res.errors.push('ドライブ：' + (e.message || e)); console.warn('drive ' + e); }
  try { res.inbox = syncInbox_(email, logs, byKey, sem); } catch (e) { res.errors.push('Gmail：' + (e.message || e)); console.warn('inbox ' + e); }
  try { checkBounces_(email, logs); } catch (e) { console.warn('bounce ' + e); }
  try { res.drafts = aiDrafts_(email, false).made || 0; } catch (e) { console.warn('aidraft ' + e); }
  return res;
}
/** 案件の会社名が入っている会社を探す（長い名前を優先。短すぎる名前は誤って当たるので使わない） */
function matchDeal_(text, byKey, minLen) {
  const s = normCo_(text);
  let hit = null;
  Object.keys(byKey).forEach(k => { if (k.length >= minLen && s.indexOf(k) >= 0 && (!hit || k.length > hit.key.length)) hit = byKey[k]; });
  return hit;
}
function syncDrive_(email, t, logs, byKey) {
  const up = PropertiesService.getUserProperties();
  const seen = JSON.parse(up.getProperty('driveSeen') || '{}');   // ファイルID → 見たときの更新時刻
  const have = {}; logs.filter(l => l.type === 'minutes').forEach(l => { have[l.extra.fileId + ':' + l.row] = 1; });
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const q = "mimeType = 'application/vnd.google-apps.document' and trashed = false and modifiedDate > '" + since + "' and (" + MINUTES_WORDS.map(w => "title contains '" + w + "'").join(' or ') + ')';
  const autoFill = up.getProperty('noAutoFill') !== '1';   // オフのときはスプシに書かず、リンクだけ付ける
  // ① 名前に「議事録」などが入った文書（本文も見る） ② 直近3日の文書で、名前に社名が入ったもの（名前だけ見る）
  const lists = [[DriveApp.searchFiles(q), 40, true],
    [DriveApp.searchFiles("mimeType = 'application/vnd.google-apps.document' and trashed = false and modifiedDate > '" + new Date(Date.now() - 3 * 864e5).toISOString() + "'"), 100, false]];
  let n = 0, opened = 0, proposed = 0;
  lists.forEach(([it, max, words]) => { let checked = 0; while (it.hasNext() && checked < max) {
    const f = it.next(), id = f.getId(), upd = f.getLastUpdated().getTime();
    checked++;
    if (seen[id] && seen[id] >= upd) continue;
    const title = f.getName();
    let deal = matchDeal_(title, byKey, 2), text = '';
    if (!words && !deal) continue;           // ② は社名が名前にないものは見ない（見たことにもしない）
    if (!deal || deal.empty) {
      if (opened >= 12) continue;          // 1回で開く文書は12件まで（残りは次回）
      opened++;
      try { text = DocumentApp.openById(id).getBody().getText(); } catch (e) { seen[id] = upd; continue; }
      if (!deal) deal = matchDeal_(text.slice(0, 1500), byKey, 3);   // 本文の頭（参加者・会社名のあたり）
    }
    seen[id] = upd;
    if (!deal || have[id + ':' + deal.row]) continue;
    const url = f.getUrl();
    lock_(() => {
      if (autoFill && deal.empty && text.trim()) {
        const fresh = table_(SH.deals); checkRow_(fresh, deal.row, deal.company, '社名');
        if (!fresh.get(fresh.v[deal.row - 1], '商談議事録').trim()) setCell_(fresh, deal.row, '商談議事録', ('【ドライブから取り込み】' + title + '\n' + url + '\n\n' + text).slice(0, 40000));
      }
      logAdd_('minutes', deal.row, deal.company, title, '', email, '', { url: url, fileId: id, title: '議事録をドライブから取り込み', src: 'ドライブ' });
    });
    have[id + ':' + deal.row] = 1; n++;
    if (autoFill && deal.empty && text.trim()) {
      deal.empty = false;
      const open = logs.some(l => l.type === 'proposal' && l.row === deal.row && l.company === deal.company && l.status === 'open');
      if (!open && proposed < 3) { proposed++; try { propose_(email, { row: deal.row, company: deal.company }, true); } catch (e) { console.warn('propose ' + e); } }
    }
  } });
  const keys = Object.keys(seen); if (keys.length > 300) keys.slice(0, keys.length - 300).forEach(k => delete seen[k]);
  up.setProperty('driveSeen', JSON.stringify(seen));
  return n;
}
function syncInbox_(email, logs, byKey, sem) {
  const up = PropertiesService.getUserProperties();
  // 宛先 → 会社：セミナー申込のメール・ボードから送ったメール。フリーメールはアドレスそのもの、会社のドメインはドメインで当てる
  const addr = {}, dom = {};
  const put = (em, co) => {
    em = String(em || '').trim().toLowerCase(); const k = normCo_(co);
    if (!/@/.test(em) || !byKey[k]) return;
    addr[em] = byKey[k];
    const d = em.split('@')[1];
    if (d && !FREE_MAIL.test(d) && !/writeup\.co\.jp$/.test(d)) dom[d] = byKey[k];
  };
  sem.v.slice(sem.head + 1).forEach(r => put(sem.get(r, 'メールアドレス'), sem.get(r, '会社名')));
  logs.filter(l => l.type === 'mail' && l.extra.to).forEach(l => put(l.extra.to, l.company));
  if (!Object.keys(addr).length) return 0;
  const seen = JSON.parse(up.getProperty('inboxSeen') || '[]');
  const since = Date.now() - 14 * 864e5;
  const isMine = m => String(m.getFrom()).toLowerCase().indexOf(email) >= 0;
  const qualify = inboxRule_(email, logs);
  let n = 0;
  // スレッドごとに見る：本人が最後に送ったあとに届いた、案件の会社からのメールのうち「いちばん新しい1通」だけを記録する。
  // 本人がもう返信しているスレッドや、14日より前のメールは記録しない（スレッドの古いメールまで拾わない）。
  GmailApp.search('in:inbox newer_than:7d -from:me -from:writeup.co.jp -from:(mailer-daemon OR postmaster)', 0, 50).forEach(th => {
    const ms = th.getMessages();
    const myLast = Math.max(0, ...ms.filter(isMine).map(m => m.getDate().getTime()));
    let pick = null, deal = null;
    ms.forEach(m => {
      const id = m.getId(); if (seen.indexOf(id) >= 0) return;
      seen.push(id);
      const t = m.getDate().getTime();
      if (isMine(m) || t <= myLast || t < since) return;
      const from = String(m.getFrom()), em = ((from.match(/<([^>]+)>/) || [])[1] || from).trim().toLowerCase();
      const d = addr[em] || dom[em.split('@')[1] || ''];
      if (d && (!pick || t > pick.getDate().getTime())) { pick = m; deal = d; }
    });
    if (!pick || !qualify(ms, deal)) return;
    const from = String(pick.getFrom());
    const body = String(pick.getPlainBody() || '').split(/\n(?:>|-----|On .+wrote:|20\d\d[\/年].+(?:書きました|wrote))/)[0];
    logAdd_('inbox', deal.row, deal.company, String(pick.getSubject() || '（件名なし）').slice(0, 200), '', email, 'open', {
      from: from.slice(0, 120), snippet: clip_(body, 220), date: Utilities.formatDate(pick.getDate(), TZ, "yyyy-MM-dd'T'HH:mm"),
      url: 'https://mail.google.com/mail/u/0/#inbox/' + th.getId(), threadId: th.getId(), at: pick.getDate().getTime(), title: '返信を受信', src: 'Gmail' });
    n++;
  });
  up.setProperty('inboxSeen', JSON.stringify(seen.slice(-400)));
  closeReplied_(email, qualify, byKey);
  return n;
}
/** 受信した返信の整理（本人の分だけ。本人の Gmail を見る）
 *  ① 同じスレッドで未対応が複数あれば、いちばん新しい1通だけ残す
 *  ② そのメールより後に、本人が同じスレッドで送っていれば「対応済み」にする */
/** 受信に出してよいスレッドか：
 *  ① このボードから送ったメール（件名が同じ）のスレッド、または ② その案件の担当が本人。
 *  案件の会社でも、別チーム・別の用件（CS の案内など）のスレッドは出さない */
function inboxRule_(email, logs) {
  const me = me_(email);
  const subj = s => String(s || '').replace(/^\s*((re|fw|fwd|返信|転送)\s*[:：]\s*)+/i, '').replace(/\s+/g, ' ').trim();
  const sent = {};
  logs.filter(l => l.type === 'mail' && l.by === email).forEach(l => { sent[subj(l.extra.subject || l.text)] = 1; });
  return (ms, deal) => {
    if (ms.some(m => sent[subj(m.getSubject())])) return true;
    return !!me.name && !!deal && deal.owner === me.name;
  };
}
function closeReplied_(email, qualify, byKey) {
  const tidOf = l => l.extra.threadId || String(l.extra.url || '').split('/').pop();
  const timeOf = l => Number(l.extra.at) || (l.extra.date ? new Date(l.extra.date + ':00+09:00').getTime() : 0) || new Date(l.at).getTime();
  const open = logs_().filter(l => l.type === 'inbox' && l.status === 'open' && l.by === email);
  const latest = {};
  open.forEach(l => { const k = tidOf(l); if (k && (!latest[k] || timeOf(l) > timeOf(latest[k]))) latest[k] = l; });
  let n = 0;
  open.forEach(l => { const k = tidOf(l); if (k && latest[k] !== l) { logSet_(l.id, 'status', 'merged'); n++; } });
  Object.keys(latest).slice(-60).forEach(tid => {
    const l = latest[tid];
    let th; try { th = GmailApp.getThreadById(tid); } catch (e) { return; }
    if (!th) return;
    const t0 = timeOf(l), msgs = th.getMessages();
    if (qualify && byKey) {
      const deal = Object.values(byKey).find(d => d.row === l.row && d.company === l.company) || { owner: '' };
      if (!qualify(msgs, deal)) { logSet_(l.id, 'status', 'ignored'); n++; return; }
    }
    const mine = msgs.find(m => m.getDate().getTime() > t0 && String(m.getFrom()).toLowerCase().indexOf(email) >= 0);
    if (!mine) return;
    logSet_(l.id, 'status', 'done');
    logAdd_('event', l.row, l.company, '「' + l.text + '」に返信しました', '', email, '', { title: '返信済み（Gmail）', src: 'Gmail', url: l.extra.url || '' });
    n++;
  });
  return n;
}
/** 受信した返信：次回アクションにする / 対応済みにする */
function inboxAct_(email, req) {
  const l = logs_().find(x => x.id === req.id && x.type === 'inbox');
  if (!l) throw new Error('not_found');
  if (req.action === 'ignore') return logSet_(l.id, 'status', 'ignored');
  if (req.action === 'next') updateDeal_(email, { row: l.row, company: l.company, na: ('返信に対応：' + l.text).slice(0, 80), due: today_() });
  return logSet_(l.id, 'status', 'done');
}

/* ---------- AIの提案（議事録から次回アクションの案）。採用・不採用は人が選ぶ ---------- */
function propose_(email, req, quiet) {
  const row = Number(req.row), c = dealCtx_(row, req.company);
  if (!c.minutes && !c.kickoff) { if (quiet) return null; throw new Error('この案件には議事録がありません'); }
  const r = llmJson_('あなたは株式会社ライトアップのセールスの補佐です。商談の議事録から、担当が次にやるべきことを1つだけ選び、JSON {"text":"…","due":"YYYY-MM-DD"} だけで返してください。text は40字以内で動詞で終える。期日は議事録に日付があればそれ、なければ空文字。記録にないことは作らない。今日は ' + today_() + '。',
    '社名：' + c.company + '\nヨミ：' + c.yomi + '\n今の次回アクション：' + (c.next || 'なし') + '\n商談日：' + c.date + '\n商談議事録：\n' + c.minutes + '\nキックオフ議事録：\n' + c.kickoff);
  if (!r || !r.text) { if (quiet) return null; throw new Error('AIの設定がないため提案できません'); }
  const due = /^\d{4}-\d{2}-\d{2}$/.test(r.due || '') ? r.due : addBiz_(today_(), 3);
  const id = logAdd_('proposal', row, c.company, String(r.text).slice(0, 120), due, email, 'open', { by: r.__by });
  const upp = PropertiesService.getUserProperties();
  if (upp.getProperty('autoAdopt') && upp.getProperty('noAutoFill') !== '1') proposal_(email, { id: id, action: 'adopt' });
  return { ok: true, id: id };
}
function proposal_(email, req) {
  const p = logs_().find(l => l.id === req.id && l.type === 'proposal');
  if (!p) throw new Error('not_found');
  if (req.action === 'reject') return logSet_(p.id, 'status', 'rejected');
  const text = String(req.text || p.text), due = String(req.due || p.due);
  updateDeal_(email, { row: p.row, company: p.company, na: text, due: due });
  logAdd_('event', p.row, p.company, text, due, email, '', { title: 'AIの提案を採用', src: 'ボード' });
  return logSet_(p.id, 'status', 'adopted');
}
/** 時間主導のトリガーで毎時実行：議事録が入った直近3日の商談に、まだ提案がなければ提案を作る */
function proposeNew() {
  const t = table_(SH.deals), lg = logs_(), since = addDays_(today_(), -3);
  t.v.slice(t.head + 1).forEach((r, i) => {
    const row = t.head + 2 + i, co = t.get(r, '社名').trim();
    if (!co || !t.get(r, '商談議事録').trim() || isoOf_(t.get(r, '商談日')) < since) return;
    if (lg.some(l => l.type === 'proposal' && l.row === row && l.company === co)) return;
    try { propose_('auto', { row: row, company: co }, true); } catch (e) { console.warn(co + ' ' + e); }
  });
}
function llmJson_(sys, user) {
  const p = props_(), ak = p.getProperty('ANTHROPIC_API_KEY'), gk = p.getProperty('GEMINI_API_KEY');
  let text = '', by = '';
  if (ak) {
    const r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-api-key': ak, 'anthropic-version': '2023-06-01' },
      payload: JSON.stringify({ model: p.getProperty('ANTHROPIC_MODEL') || 'claude-sonnet-5-5', max_tokens: 900, system: sys, messages: [{ role: 'user', content: user }] }) });
    if (r.getResponseCode() === 200) { text = (JSON.parse(r.getContentText()).content || []).filter(c => c.type === 'text').map(c => c.text).join(''); by = 'claude'; }
    else console.warn('anthropic ' + r.getResponseCode());
  }
  if (!text && gk) {
    const model = p.getProperty('GEMINI_MODEL') || 'gemini-2.5-flash';
    const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-goog-api-key': gk }, payload: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { maxOutputTokens: 900 } }) });
    if (r.getResponseCode() === 200) { text = ((((JSON.parse(r.getContentText()).candidates || [])[0] || {}).content || { parts: [] }).parts || []).map(x => x.text || '').join(''); by = 'gemini'; }
  }
  if (!text) return null;
  const m = text.match(/\{[\s\S]*\}/);
  try { const j = JSON.parse(m ? m[0] : text); j.__by = by; return j; } catch (e) { return null; }
}

/* ---------- 初回だけ（エディタで実行） ---------- */
/** 権限の確認と、スプシに足す列の用意。既存の列は動かさず、右端に足すだけ */
function setup() {
  const add = (name, head, key) => {
    const t = table_(name, head);
    if (key in t.col) return key + '：あり';
    const c = t.sh.getLastColumn() + 1;
    t.sh.getRange(t.head + 1, c).setValue(key);
    return key + '：右端（' + c + '列目）に足しました';
  };
  Logger.log(add(SH.deals, '社名', '担当'));
  fillOwners();
  Logger.log(add(SH.seminar, 'タイムスタンプ', 'アポ獲得日'));
  logSheet_();
  GmailApp.getAliases();
  DriveApp.getRootFolder();
  Logger.log('準備できました');
}
