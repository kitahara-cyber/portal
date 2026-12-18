/* セルコン 見込みボード（Apps Script版）— このファイルは build.py で作る。元：sales-app/src/index.html */
(function(){
  var f=document.createElement('link'); f.rel='stylesheet'; f.href='https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap'; document.head.appendChild(f);
  var st=document.createElement('style'); st.textContent="\n:root{--bg:#F4F5F7;--ink:#1A1D21;--sub:#5B616B;--line:#E3E6EB;--blue:#1F4FC4;--red:#B42318;--amber:#A15C00;--green:#11613A}\n*{box-sizing:border-box}\nbody{margin:0;background:var(--bg);color:var(--ink);font-family:'Noto Sans JP',system-ui,sans-serif}\n.layout{display:flex;flex-wrap:wrap;min-height:100vh}\nnav.side{flex:0 0 230px;max-width:none;background:#fff;border-right:1px solid var(--line);padding:20px 14px;display:flex;flex-direction:column;gap:3px}\n@media(min-width:821px){nav.side{position:sticky;top:0;height:100vh;overflow-y:auto}}\n@media(max-width:820px){nav.side{flex:1 1 100%;border-right:0;border-bottom:1px solid var(--line)}}\n.brand{font-weight:700;font-size:15px;padding:4px 12px 2px;white-space:nowrap}\n.src{font-size:11.5px;color:var(--sub);padding:0 12px 12px;line-height:1.5}\n.navgroup{font-size:11.5px;color:var(--sub);padding:12px 12px 4px}\n.navbtn{display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;padding:9px 12px;border-radius:8px;border:0;background:none;font:inherit;font-size:14px;color:#3A3F47;cursor:pointer;min-height:38px}\n.navbtn:hover{background:#E9ECF1;color:var(--ink)}\n.navbtn.on{background:#E8EEFB;color:var(--blue);font-weight:700}\n.badge{background:var(--red);color:#fff;border-radius:999px;font-size:11px;padding:1px 7px;font-weight:700}\n.badge.gray{background:#E1E4EA;color:#3A3F47}\nmain{flex:999 1 560px;min-width:0;padding:28px 32px}\n@media(max-width:600px){main{padding:20px 16px}}\n.wrap{max-width:1240px;margin:0 auto;display:flex;flex-direction:column;gap:18px}\nh1{margin:4px 0 0;font-size:24px}\n.eyebrow{font-size:13px;color:var(--sub)}\n.head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}\n.tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.btn{font:inherit;font-size:13px;padding:8px 14px;min-height:36px;border-radius:8px;border:1px solid #CBD1DA;background:#fff;color:var(--ink);cursor:pointer}\n.btn:hover{border-color:#8E97A4}\n.btn.p{background:var(--blue);border-color:var(--blue);color:#fff}\n.btn.p:hover{background:#163A94}\n.btn.on{background:#E8EEFB;border-color:var(--blue);color:var(--blue);font-weight:700}\n.btn.sm{font-size:12px;padding:5px 10px;min-height:32px}\n.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}\n.kpis.k6{grid-template-columns:repeat(6,minmax(0,1fr))}\n@media(max-width:900px){.kpis.k6{grid-template-columns:repeat(3,minmax(0,1fr))}}\n@media(max-width:700px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}\n.kpi{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 16px}\n.k{font-size:12px;color:var(--sub)}\n.v{font-size:26px;font-weight:700}\n.sec{background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden}\n.sec.warn{background:#FFF8EC;border-color:#F1D9A8}\n.sec.alert{background:#FEF3F2;border-color:#F4C7C2}\n.sec-h{padding:14px 18px}\n/* 見出しと行以外（数字のカード・表・注記・ボタン）は左右と下に余白を取る（角の丸みで文字が欠けないように） */\n.sec>:not(.sec-h):not(.row):not(.empty){margin-left:18px;margin-right:18px}\n.sec>:last-child:not(.row):not(.empty){margin-bottom:16px}\n.sec-h h2{margin:0;font-size:15px}\n.sec-h p{margin:4px 0 0;font-size:13px;color:var(--sub);line-height:1.6}\n.row{display:flex;align-items:center;gap:12px;padding:13px 18px;border-top:1px solid #ECEEF2;flex-wrap:wrap}\n.warn .row{border-top-color:#F1D9A8}.alert .row{border-top-color:#F4C7C2}\n.rk{display:inline-flex;min-width:28px;height:28px;padding:0 7px;border-radius:6px;align-items:center;justify-content:center;font-weight:700;font-size:12.5px;flex:none;white-space:nowrap}\n.rA{background:#FDE7D2;color:#8A3B00}.rB{background:#DCE6FB;color:#163A94}.rC{background:#ECEEF2;color:#3A3F47}\n.r長期,.rネタ,.r未設定{background:#F1ECF9;color:#4B2C86}.r受注{background:#D9F2E3;color:var(--green)}.r失注{background:#ECEEF2;color:#5B616B}\n.link{background:none;border:0;padding:0;font:inherit;color:var(--blue);font-weight:700;cursor:pointer;text-align:left}\n.link:hover{text-decoration:underline}\n.grow{flex:1 1 260px;min-width:0}\n.na{font-size:13px;color:#3A3F47;margin-top:2px;line-height:1.5}\n.small{font-size:12px;color:var(--sub)}\n.red{color:var(--red);font-weight:700}.amber{color:var(--amber);font-weight:700}.green{color:var(--green);font-weight:700}\n.field{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--sub)}\ninput[type=text],input[type=date],input[type=number],select{font:inherit;font-size:14px;color:var(--ink);padding:8px 10px;border:1px solid #CBD1DA;border-radius:8px;background:#fff;min-height:38px}\ninput[type=number]{width:96px}\ninput:focus,select:focus,button:focus-visible,textarea:focus{outline:2px solid var(--blue);outline-offset:1px}\n.empty{padding:18px;font-size:13px;color:var(--sub);border-top:1px solid #ECEEF2}\n.scroll{overflow-x:auto}\n.cols{display:grid;grid-template-columns:repeat(4,minmax(240px,1fr));gap:14px;min-width:1000px}\n.col{border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px;min-height:240px}\n.col.over{outline:2px dashed var(--blue);outline-offset:-2px}\n.colA{background:#FBF3EA}.colB{background:#EEF2FB}.colC{background:#F0F1F4}.colother{background:#F6F2FB}\n.col-h{display:flex;align-items:center;gap:8px;padding:2px 4px}\n.col-h h2{margin:0;font-size:14px}\n.card{display:block;width:100%;text-align:left;font:inherit;background:#fff;border:1px solid var(--line);border-radius:10px;padding:11px 13px;cursor:grab;color:var(--ink)}\n.card:hover{border-color:var(--blue)}\n.card.blank{border:1.5px dashed #D99A2B;background:#FFF8EC}\n.meta{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--sub);margin-top:8px}\n.box{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px}\n.box h2{margin:0 0 12px;font-size:15px}\n.box.main{border:2px solid var(--blue)}\n.ev{display:flex;gap:12px;padding:10px 0;border-top:1px solid #ECEEF2;font-size:13px;line-height:1.6}\n.ev .d{flex:none;width:48px;color:var(--sub)}\ntable{border-collapse:collapse;width:100%}\nth,td{text-align:left;padding:9px 12px;border-top:1px solid #ECEEF2;font-size:13px;white-space:nowrap}\nth{font-weight:500;color:var(--sub);border-top:0}\ntd.n,th.n{text-align:right;font-variant-numeric:tabular-nums}\ntr.today td{background:#F4F7FE;font-weight:700}\ndl.facts{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0;font-size:13px}\ndl.facts dt{color:var(--sub)}dl.facts dd{margin:0}\n.bar{display:flex;height:10px;border-radius:999px;overflow:hidden;background:#ECEEF2;min-width:120px}\n.bar span{display:block;height:100%}\n.b-att{background:#2E8B57}.b-abs{background:#B8BEC8}.b-unk{background:#E5A43A}\n.legend{display:flex;gap:14px;font-size:12px;color:var(--sub);flex-wrap:wrap}\n.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}\ntr.total td{border-top:2px solid #C9CDD3;font-weight:700}\n#toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);background:#1A1D21;color:#fff;padding:12px 18px;border-radius:10px;font-size:14px;opacity:0;pointer-events:none;transition:.2s;max-width:90vw;z-index:20;line-height:1.5}\n#toast.show{opacity:1;transform:translate(-50%,0)}\n.modal-bg{position:fixed;inset:0;background:rgba(20,22,26,.45);display:flex;align-items:center;justify-content:center;padding:16px;z-index:10}\n.modal{background:#fff;border-radius:14px;padding:22px;width:min(560px,100%);display:flex;flex-direction:column;gap:14px;max-height:92vh;overflow:auto}\n.modal h2{margin:0;font-size:18px}\n.demo{font-size:12px;color:var(--sub);background:#F7F8FA;border:1px dashed #CBD1DA;border-radius:8px;padding:8px 10px;margin:8px 4px 0;line-height:1.5}\n.split{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}\n.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}\n.three{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}\n@media(max-width:900px){.three{grid-template-columns:1fr}}\n@media(max-width:700px){.two{grid-template-columns:1fr}}\n.mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}\n.mini .v{font-size:22px}\n.tag{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#ECEEF2;color:#3A3F47;white-space:nowrap}\n.tag.mail{background:#DCE6FB;color:#163A94}.tag.sheet{background:#D9F2E3;color:var(--green)}\ntextarea{font:inherit;font-size:14px;color:var(--ink);padding:10px;border:1px solid #CBD1DA;border-radius:8px;width:100%;min-height:200px;line-height:1.7;resize:vertical}\n.ck{display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer}\n.ck input{width:18px;height:18px;accent-color:var(--blue)}\n"; document.head.appendChild(st);
  var l=document.getElementById('gas-loading'); if(l) l.remove();
  var wrap=document.createElement('div'); wrap.innerHTML="\n<div id=\"app\"></div>\n<div id=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n"; while(wrap.firstChild) document.body.appendChild(wrap.firstChild);
})();

// セルコン 見込みボード（本番）— データは毎回 google.script.run.api({op:'all'}) でスプシから読む
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/';
const COLS = [
  { key: 'A', label: 'Aヨミ', ranks: ['A'] }, { key: 'B', label: 'Bヨミ', ranks: ['B'] }, { key: 'C', label: 'Cヨミ', ranks: ['C'] },
  { key: 'other', label: '長期・ネタ・未設定', ranks: ['長期', 'ネタ', '未設定'] },
];
const YOMI = [['Aヨミ', 'A'], ['Bヨミ', 'B'], ['Cヨミ', 'C'], ['長期ヨミ', '長期'], ['ネタ', 'ネタ'], ['受注', '受注'], ['失注', '失注']];
let DATA = null, TODAY = '';
const S = { view: (window.__GAS && window.__GAS.view) || 'today', prev: 'today', detail: null, ownerFilter: 'me', onlyOverdue: false, onlyBlank: false,
  editDue: null, mail: null, copy: null, semFilter: 'recent', busy: false, loading: true, error: '', viewAs: null };

// ───── サーバーとのやりとり ─────
function api(req) {
  return new Promise((ok, ng) => {
    if (!(window.google && google.script && google.script.run)) return ng(new Error('このページは Google のボード（Apps Script）から開いてください'));
    google.script.run.withSuccessHandler(ok).withFailureHandler(ng).api(req);
  });
}
// ───── バグチェック：画面で起きたエラー・読み込めない・遅いをサーバーに知らせる（管理者にまとめて報告される） ─────
const BUG = { sent: {}, n: 0 };
function reportBug(kind, err, extra) {
  try {
    const msg = String(err && err.message || err || '').slice(0, 500), key = kind + msg;
    if (BUG.sent[key] || BUG.n >= 15 || !(window.google && google.script && google.script.run)) return;
    BUG.sent[key] = 1; BUG.n++;
    google.script.run.withSuccessHandler(() => {}).withFailureHandler(() => {}).api({ op: 'clientError', kind, message: msg, stack: String(err && err.stack || '').slice(0, 1500),
      view: (S.view || '') + (extra ? ' ' + extra : ''), ua: navigator.userAgent.slice(0, 160) });
  } catch (e) {}
}
window.addEventListener('error', e => reportBug('js', e.error || e.message, (e.filename || '').split('/').pop() + ':' + (e.lineno || '')));
window.addEventListener('unhandledrejection', e => reportBug('js', e.reason));
async function reload(quiet) {
  if (!quiet) { S.loading = true; render(); }
  const t0 = Date.now(), slow = !DATA ? setTimeout(() => { if (!DATA) { S.slow = true; render(); reportBug('slow', '最初の読み込みが 25 秒たっても終わりません'); } }, 25000) : 0;
  try { DATA = await api({ op: 'all' }); TODAY = DATA.today; S.error = ''; S.slow = false; }
  catch (e) { S.error = String(e && e.message || e); reportBug('load', e, quiet ? '再読み込み' : '最初の読み込み'); }
  clearTimeout(slow);
  if (!quiet && Date.now() - t0 > 25000 && DATA) reportBug('slow', '読み込みに ' + Math.round((Date.now() - t0) / 1000) + ' 秒かかりました');
  S.loading = false; render();
}
/** ドライブの議事録・Gmailの返信を取り込む（画面を開いたあと裏で。force は「今すぐ取り込む」） */
async function syncNow(force) {
  if (S.syncing) return;
  S.syncing = true; if (DATA) render(); if (force) toast('ドライブと Gmail を確認しています…', true);
  try {
    const r = await api({ op: 'sync', force: !!force });
    if (r && !r.skipped) await reload(true);
    const msg = r && r.skipped ? '' : `議事録 ${r.minutes}件・返信 ${r.inbox}件を取り込みました` + (r.errors && r.errors.length ? `（${r.errors.join(' / ')}）` : '');
    if (force || (r && (r.minutes || r.inbox))) toast(msg || '取り込み済みです');
  } catch (e) { if (force) toast('取り込めませんでした：' + String(e && e.message || e).replace(/^Error: /, '')); }
  S.syncing = false; if (DATA) render();
}
async function act(req, okMsg, after) {
  if (S.busy) return;
  S.busy = true; toast('保存しています…', true);
  try { const r = await api(req); if (after) after(r); await reload(true); toast(typeof okMsg === 'function' ? okMsg(r) : okMsg); }
  catch (e) { toast('保存できませんでした：' + String(e && e.message || e).replace(/^Error: /, '')); }
  S.busy = false;
}

// ───── 小道具 ─────
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = d => { if (!d) return ''; const p = d.slice(0, 10).split('-'); return `${+p[1]}/${+p[2]}`; };
const pad = n => String(n).padStart(2, '0');
const ymd = t => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
function addDays(d, n) { const t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return ymd(t); }
function addBiz(d, n) { const t = new Date(d + 'T00:00:00'); let k = 0; while (k < n) { t.setDate(t.getDate() + 1); const w = t.getDay(); if (w !== 0 && w !== 6) k++; } return ymd(t); }
const wd = d => '日月火水木金土'[new Date(d.slice(0, 10) + 'T00:00:00').getDay()];
const daysSince = d => Math.round((new Date(TODAY + 'T00:00:00') - new Date(d + 'T00:00:00')) / 864e5);
const isOpen = d => !['受注', '失注'].includes(d.rank);
const dueState = d => !d.na ? 'blank' : !d.due ? 'none' : d.due < TODAY ? 'over' : d.due === TODAY ? 'today' : 'later';
const find = id => DATA.deals.find(x => x.id === id);
const me = () => DATA.me;
// 誰の画面として見るか。メンバーは自分。管理者・開発者は切り替えられ、空なら全員分
const who = () => (me().admin && S.viewAs !== null) ? S.viewAs : me().name;
const mineOf = d => who() ? d.owner === who() : true;
const rk = (r, label) => `<span class="rk r${esc(r)}">${esc(label || r)}</span>`;
const pct = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '—';
const sum = a => a.reduce((x, y) => x + y, 0);
function dueHtml(d) { const s = dueState(d); if (s === 'over') return `<span class="red">${md(d.due)} 期限切れ</span>`; if (s === 'today') return '<span class="amber">今日</span>'; if (s === 'none') return '<span class="small">期限なし</span>'; return `<span>${md(d.due)}</span>`; }
let toastTimer;
function toast(msg, stay) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); if (!stay) toastTimer = setTimeout(() => t.classList.remove('show'), 3600); }
function actOn(d) { const a = DATA.act[d] || {}; const t = [0, 0, 0, 0, 0]; Object.values(a).forEach(v => v.forEach((x, i) => t[i] += x || 0)); return t; }
const appsOn = d => sum(Object.values(DATA.daily[d] || {}));
const attendOn = d => sum(DATA.seminars.filter(s => s.at.slice(0, 10) === d).map(s => s.attend));
const apoOn = d => actOn(d)[4];   // 商談アポ獲得＝「活動入力」の G列「商談」

// ───── 画面 ─────
function nav() {
  const item = (v, label, extra = '') => `<button type="button" class="navbtn ${S.view === v || (v === 'board' && S.view === 'detail') ? 'on' : ''}" data-act="nav" data-v="${v}">${label}${extra}</button>`;
  return `<nav class="side" aria-label="メニュー">
    <div class="brand">セルコン 見込みボード</div>
    <div class="src">スプシ【AIOマスター】と同期</div>
    ${canBoss() ? `<div class="navgroup">管理者</div>${item('boss', BOSS.label)}${me().admin ? item('admin', '管理ボード（全チーム）') : ''}` : ''}
    <div class="navgroup">毎日</div>
    ${item('today', '今日やること', DATA.notices.length ? `<span class="badge">${DATA.notices.length}</span>` : '')}
    ${item('board', '見込みボード')}
    ${item('inbox', '受信（お客様の返信）', inboxList().length ? `<span class="badge">${inboxList().length}</span>` : '')}
    ${item('bulk', 'セミナー後の一括メール')}
    <div class="navgroup">数字</div>
    ${item('teiryo', '定量（週別・チーム）')}
    ${item('seminar', 'セミナー（月・週・日別）')}
    <div class="navgroup">設定</div>
    ${item('connect', 'Google・AI連携')}
    <div class="small" style="padding:4px 12px 0">${S.syncing ? 'ドライブ・Gmailを確認中…' : DATA.sync && DATA.sync.at ? `取り込み ${new Date(DATA.sync.at).getHours()}:${pad(new Date(DATA.sync.at).getMinutes())}` : ''}</div>
    ${me().admin ? `<label class="field" style="margin-top:auto;padding:16px 12px 0">表示する人（管理者・開発者）
      <select data-chg="viewas"><option value="" ${who() === '' ? 'selected' : ''}>全員</option>${DATA.members.concat(DATA.deals.map(d => d.owner)).filter((x, i, a) => x && x !== '未設定' && a.indexOf(x) === i).map(n => `<option ${who() === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}
    <div style="${me().admin ? '' : 'margin-top:auto;'}padding:12px 12px 0" class="small">${esc(me().name || (me().admin ? '管理者・開発者' : '名前未設定'))}<br>${esc(me().email)}</div>
    <div style="padding:8px 12px 0"><button type="button" class="btn sm" data-act="reload">最新にする</button></div>
  </nav>`;
}

const staffNames = () => DATA.members.concat(DATA.deals.map(d => d.owner)).filter((x, i, a) => x && x !== '未設定' && a.indexOf(x) === i);
function ownerSelect(d) {
  const names = staffNames();
  return `<select data-chg="downer" data-id="${d.id}" aria-label="担当">${d.owner === '未設定' ? '<option value="" selected>未設定</option>' : ''}${names.map(n => `<option ${d.owner === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
}
function unassignedSection() {
  const l = DATA.deals.filter(d => isOpen(d) && d.owner === '未設定');
  if (!l.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>担当が決まっていない案件 ${l.length}件</h2><p>担当を選ぶとスプシの「担当」列に入り、その人の「今日やること」に出ます。</p></div>
    ${l.slice(0, 8).map(d => `<div class="row">${rk(d.rank, d.yomi)}<div class="grow"><button type="button" class="link" data-act="open" data-id="${d.id}">${esc(d.company)}</button><div class="small">商談日 ${md(d.date) || '不明'}${d.na ? ' ・ ' + esc(d.na) : ''}</div></div>
      ${me().name ? `<button type="button" class="btn p" data-act="take" data-id="${d.id}">自分が担当</button>` : ''}<label class="small" style="display:flex;align-items:center;gap:6px">担当${ownerSelect(d)}</label></div>`).join('')}
    ${l.length > 8 ? `<div class="small" style="margin-top:8px">ほか ${l.length - 8}件は見込みボードの「全員」で確認できます。</div>` : ''}</section>`;
}
const MCP_URL = 'https://selcon-board-mcp.vercel.app/mcp';
function mcpBadge() {
  const st = S.mcp;
  if (st === undefined) { S.mcp = null; if (typeof fetch !== 'function') { S.mcp = { ready: false, down: true }; return mcpBadge(); } fetch(MCP_URL.replace(/\/mcp$/, '/api/status')).then(r => r.json()).then(j => { S.mcp = j; render(); }).catch(() => { S.mcp = { ready: false, down: true }; render(); }); }
  if (!st) return ' <span class="tag">確認中…</span>';
  if (st.ready) return ' <span class="tag" style="background:#E6F4EA;color:#137333">使えます</span>';
  return ` <span class="tag" style="background:#FEF7E0;color:#B06000">${st.down ? '接続を確認できません' : '準備中：Google ログインの設定待ち'}</span>`;
}
function inboxList() { return (DATA.inbox || []).filter(m => { const d = find(m.dealId); return me().admin && who() !== me().name ? (!d || mineOf(d)) : m.mine; }); }
function inboxRow(m) {
  return `<div class="row"><div class="grow"><button type="button" class="link" data-act="open" data-id="${m.dealId}">${esc(m.company)}</button>
      <span class="small">　${md(m.at)} ${esc(m.at.slice(11, 16))} ・ ${esc(m.from)}${m.mine ? '' : ` ・ <b>${esc(m.owner)}さんの Gmail</b>（返信済みかどうかは本人が開いたときに確認）`}</span>
      <div class="na"><b>${esc(m.subject)}</b>${m.snippet ? `<br>${esc(m.snippet)}` : ''}</div></div>
      ${m.url ? `<a class="btn" href="${esc(m.url)}" target="_blank" rel="noopener">Gmailで開く</a>` : ''}
      <button type="button" class="btn p" data-act="in-next" data-n="${esc(m.id)}">次回アクションにする</button>
      <button type="button" class="btn" data-act="in-done" data-n="${esc(m.id)}">対応済み</button>
      <button type="button" class="btn" data-act="in-ignore" data-n="${esc(m.id)}" title="別チーム・別の用件のメールなど">関係ない</button></div>`;
}
const AI_OK = { call: 1, wait: 1, schedule: 1, send: 1 };
function aiDraftSection(due) {
  const list = (DATA.aiDrafts || []).filter(m => m.mine || (me().admin && who() !== me().name && mineOf(find(m.dealId) || {})));
  const can = due.filter(d => AI_OK[(naKind(d) || {}).k] && d.due < TODAY && d.email && !list.some(m => m.dealId === d.id));
  if (!list.length && !can.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>AI が下書きした追いかけメール ${list.length}件</h2><p>期限切れの次回アクションのうち「架電・連絡／返事待ち／日程調整／資料送付」は、AI が Gmail に下書きを作ります（毎日1回・送信はしません）。中身を見て、よければ Gmail から送ってください。</p></div>
    ${list.map(m => `<div class="row"><div class="grow"><button type="button" class="link" data-act="open" data-id="${m.dealId}">${esc(m.company)}</button> <span class="tag">${esc(m.kind)}</span><div class="na">「${esc(m.subject)}」 ・ 宛先 ${esc(m.to)}</div></div>
      <a class="btn p" href="${esc(m.url)}" target="_blank" rel="noopener">Gmail で下書きを見る</a>
      <button type="button" class="btn" data-act="aid-done" data-n="${esc(m.id)}" data-s="1">送った</button>
      <button type="button" class="btn" data-act="aid-done" data-n="${esc(m.id)}" data-s="">不要</button></div>`).join('')}
    ${can.length && me().name ? `<div class="tools" style="margin-top:8px"><button type="button" class="btn" data-act="aid-make" ${S.aiMaking ? 'disabled' : ''}>${S.aiMaking ? '作成中…' : `いま下書きを作る（対象 ${can.length}件）`}</button><span class="small">宛先のメールが分かる案件だけ作ります。</span></div>` : ''}</section>`;
}
function inboxSection() {
  const l = inboxList(); if (!l.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>お客様から返信 ${l.length}件</h2><p>Gmail に届いた、案件の会社からのメールです。</p></div>
    ${l.slice(0, 3).map(inboxRow).join('')}${l.length > 3 ? `<div class="tools" style="margin-top:8px"><button type="button" class="btn" data-act="nav" data-v="inbox">ほか ${l.length - 3}件を見る</button></div>` : ''}</section>`;
}
function viewInbox() {
  const l = inboxList();
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">${esc(who() || '全員')}</div><h1>受信（お客様の返信）</h1></div>
      <div class="tools"><button type="button" class="btn" data-act="sync" ${S.syncing ? 'disabled' : ''}>${S.syncing ? '確認中…' : '今すぐ取り込む'}</button></div></div>
    <p class="na">自分の Gmail の受信トレイ（直近7日）から、案件の会社のアドレス・ドメインから来たメールを拾っています。出すのは、このボードから送ったメールへの返信と、自分が担当の案件の会社からのメールだけです（別チーム宛ての案内などは出しません）。Gmail で返信したもの・このボードからその会社にメールを送ったものは、自動で「対応済み」になります。「次回アクションにする」で、その案件の次回アクションが「返信に対応」（今日）になります。</p>
    <section class="sec"><div class="sec-h"><h2>未対応 ${l.length}件</h2></div>${l.map(inboxRow).join('') || '<div class="empty">未対応の返信はありません。</div>'}</section>
    ${doneInbox().length ? `<section class="sec"><div class="sec-h"><h2>対応済み（直近14日）</h2><p>Gmail で返信したもの・ボードからメールを送ったもの・「対応済み」「関係ない」を押したものです。</p></div>
      ${doneInbox().map(m => `<div class="row" style="opacity:.75"><div class="grow"><button type="button" class="link" data-act="open" data-id="${m.dealId}">${esc(m.company)}</button>
        <span class="small">　${md(m.at)} ${esc(m.at.slice(11, 16))} ・ ${esc(m.from)}${m.mine ? '' : ` ・ ${esc((DATA.inbox.find(x => x.id === m.id) || {}).owner || '')}`}</span><div class="na">${esc(m.subject)}</div></div>
        <span class="tag" style="${m.how === '関係ない' ? '' : 'background:#E6F4EA;color:#137333'}">✓ ${esc(m.how)}${m.closedAt ? '（' + esc(m.closedAt) + '）' : ''}</span>
        ${m.url ? `<a class="btn" href="${esc(m.url)}" target="_blank" rel="noopener">Gmailで開く</a>` : ''}</div>`).join('')}</section>` : ''}
  </div>`;
}
function doneInbox() { return (DATA.inboxDone || []).filter(m => { const d = find(m.dealId); return me().admin && who() !== me().name ? (!d || mineOf(d)) : m.mine; }); }
function noticeSection() {
  if (!DATA.notices.length) return '';
  return `<section class="sec alert"><div class="sec-h"><h2>アドレスエラー</h2><p>送ったメールが届きませんでした。Slack にも同じ通知が届いています。</p></div>
    ${DATA.notices.map(n => `<div class="row"><div class="grow"><button type="button" class="link" data-act="open" data-id="${n.dealId}">${esc(n.company)}</button><div class="na">宛先「${esc(n.to)}」（${esc(n.subject)}）</div></div>
      <button type="button" class="btn" data-act="notice-done" data-n="${esc(n.id)}">確認した</button></div>`).join('')}</section>`;
}
function proposalSection(ids, inDetail) {
  const ps = DATA.proposals.filter(p => ids.includes(p.dealId));
  if (!ps.length) return '';
  const rows = ps.map(p => { const d = find(p.dealId); if (!d) return ''; return `<div class="row">${inDetail ? '' : rk(d.rank, d.yomi)}
      <div class="grow">${inDetail ? '' : `<button type="button" class="link" data-act="open" data-id="${d.id}">${esc(d.company)}</button>`}<div class="na">${esc(p.text)}（${md(p.due)}まで）</div><div class="small">商談議事録から AI が提案${d.na ? ' ・ 今の次回アクション：' + esc(d.na) : ''}</div></div>
      <button type="button" class="btn p" data-act="p-adopt" data-p="${esc(p.id)}">採用</button><button type="button" class="btn" data-act="p-edit" data-p="${esc(p.id)}">直して採用</button><button type="button" class="btn" data-act="p-reject" data-p="${esc(p.id)}">不採用</button></div>`; }).join('');
  return `<section class="sec" style="border-color:#C9D6F5"><div class="sec-h"><h2>AI の提案（議事録から）</h2><p>採用すると次回アクションとスプシに入ります。要らないものは「不採用」。設定で自動採用にもできます。</p></div>${rows}</section>`;
}

function viewToday() {
  const mine = DATA.deals.filter(d => mineOf(d) && isOpen(d));
  const due = mine.filter(d => d.na && d.due && d.due <= TODAY).sort((a, b) => prio(b) - prio(a));
  const top = due.filter(d => prio(d) >= PRIO_TOP);
  const blank = mine.filter(d => !d.na);
  const thanks = DATA.deals.filter(d => mineOf(d) && d.thanks === 'draft');
  const over = due.filter(d => d.due < TODAY).length;
  const dueRows = due.filter(kindOk).filter(d => !S.onlyTop || prio(d) >= PRIO_TOP).map(d => `<div class="row" ${prio(d) >= PRIO_TOP ? 'style="border-left:4px solid var(--red);padding-left:10px"' : ''}>${rk(d.rank, d.yomi)}${prio(d) >= PRIO_TOP ? '<span class="tag" style="background:#FCE8E6;color:#C5221F">優先</span>' : ''}
      <div class="grow"><button type="button" class="link" data-act="open" data-id="${d.id}">${esc(d.company)}</button> ${kindTag(d)}${(DATA.aiDrafts || []).some(m => m.dealId === d.id) ? ' <span class="tag" style="background:#E8F0FE;color:#1967D2">AI が下書き済み</span>' : ''}<div class="na">${esc(d.na)}</div>${d.dueRaw ? `<div class="small">スプシの次回アクション日：${esc(d.dueRaw)}</div>` : ''}</div>
      ${S.editDue === d.id ? `<input type="date" value="${d.due}" data-chg="due" data-id="${d.id}" aria-label="新しい期限">` : dueHtml(d)}
      <button type="button" class="btn" data-act="mail-new" data-kind="follow" data-id="${d.id}">メールを作る</button>
      <button type="button" class="btn" data-act="done" data-id="${d.id}">完了</button>
      <button type="button" class="btn" data-act="editdue" data-id="${d.id}">${S.editDue === d.id ? 'やめる' : '期限を変える'}</button></div>`).join('') || '<div class="empty">今日やる次回アクションはありません。</div>';
  const blankRows = blank.map(d => `<div class="row">${rk(d.rank, d.yomi)}
      <div style="flex:0 1 220px"><button type="button" class="link" data-act="open" data-id="${d.id}">${esc(d.company)}</button><div class="small">商談日 ${md(d.date) || '不明'}${d.dueRaw ? ' ・ ' + esc(d.dueRaw) : ''}</div></div>
      <label class="field" style="flex:1 1 240px">次回アクション内容<input type="text" id="na-${d.id}" placeholder="例：再商談の日程を決める"></label>
      <label class="field">次回アクション日（空なら自動）<input type="date" id="due-${d.id}"></label>
      <button type="button" class="btn p" style="align-self:flex-end" data-act="savena" data-id="${d.id}">保存</button></div>`).join('') || '<div class="empty">未記入の案件はありません。</div>';
  const thanksRows = thanks.map(d => `<div class="row"><div class="grow"><button type="button" class="link" data-act="open" data-id="${d.id}">${esc(d.company)}</button>
      <div class="small">${md(d.date)} の商談 ・ 議事録あり ・ 送信前</div></div>
      <button type="button" class="btn p" data-act="mail-new" data-kind="thanks" data-id="${d.id}">下書きを作って確認</button>
      <button type="button" class="btn" data-act="thanks-done" data-id="${d.id}" title="Gmail などで送ったとき">送信済み</button></div>`).join('') || '<div class="empty">送信前のお礼メールはありません。</div>';
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">${md(TODAY)}（${wd(TODAY)}） ・ ${esc(who() || '全員')}</div><h1>今日やること</h1></div>
      <div class="tools"><button type="button" class="btn p" data-act="nav" data-v="teiryo">今日の数字を入れる</button></div></div>
    ${noticeSection()}
    ${inboxSection()}
    ${aiDraftSection(due)}
    ${proposalSection(mine.map(d => d.id))}
    ${unassignedSection()}
    <div class="kpis">
      <div class="kpi"><div class="k">期限切れ</div><div class="v" style="color:var(--red)">${over}</div></div>
      <div class="kpi"><div class="k">今日が期限</div><div class="v">${due.length - over}</div></div>
      <div class="kpi"><div class="k">次回アクション未記入</div><div class="v" style="color:var(--amber)">${blank.length}</div></div>
      <div class="kpi"><div class="k">担当の進行中案件</div><div class="v">${mine.length}</div></div>
    </div>
    <section class="sec"><div class="sec-h"><h2>期限切れ・今日が期限</h2><p>優先度の高い順（ヨミ・受注金額・遅れた日数・種類から自動で点数化）。種類は次回アクション内容から自動で分けています。</p></div>
      <div class="tools" style="margin:0 0 8px"><b>${due.length}件のうち、優先して対応：<span class="red">${top.length}件</span></b><button type="button" class="btn sm ${S.onlyTop ? 'on' : ''}" data-act="only-top">${S.onlyTop ? 'すべて表示' : '優先だけ表示'}</button></div>
      ${kindChips(due)}${dueRows}</section>
    <section class="sec warn"><div class="sec-h"><h2>次回アクション未記入</h2><p>書くとスプシにも入ります。日付が空なら確度ごとの日数で入ります（A 3営業日・B 7・C 14・長期とネタ 30日）。</p></div>${blankRows}</section>
    <section class="sec"><div class="sec-h"><h2>お礼メール</h2></div>${thanksRows}</section>
  </div>`;
}

// 次回アクションの種類（「次回アクション内容」の最初の一文から自動で分ける。上にあるものほど優先）
const NA_KINDS = [
  { k: 'schedule', label: '日程調整', c: '#E37400', re: /日程|リスケ|TimeRex|商談設定|予約/ },
  { k: 'event', label: 'イベント・交流会', c: '#8E44AD', re: /イベント|交流会|勉強会|セミナー|マエカク|登壇/ },
  { k: 'onboard', label: '受注後の立ち上げ', c: '#1E8E3E', re: /キックオフ|初期設定|サポートチーム|管理画面|販売先共有|アカウント|運用担当/, won: true },
  { k: 'meeting', label: '再商談・打合せ', c: '#1A73E8', re: /再商談|商談(?!録画)|打ち?合わ?せ|打合せ|面談|ミーティング|MTG|すり合わせ/i },
  { k: 'send', label: '資料・メール送付', c: '#00897B', re: /送付|送信|送る|再送|資料|メール|クーポン|動画|パンフ|共有|案内/ },
  { k: 'call', label: '架電・連絡', c: '#D93025', re: /架電|電話|連絡|状況確認|フォロー|挨拶|声がけ/ },
  { k: 'wait', label: '先方の返事待ち', c: '#9AA0A6', re: /返事待ち|返答待ち|返信待ち|待ち|結論|先方|いただ(く|ける)|次第/ },
  { k: 'check', label: '社内確認・回答', c: '#5F6368', re: /社内|確認|開発|回答|報告|協議|検討/ },
];
const NA_OTHER = { k: 'other', label: 'その他', c: '#BDC1C6' };
// 期限切れ・今日の次回アクションの優先度（自動）：ヨミ・金額・遅れた日数・種類で点数をつける
const RANK_W = { A: 40, B: 28, C: 12, 長期: 4, ネタ: 2, 未設定: 8 }, KIND_W = { meeting: 10, schedule: 10, onboard: 12, call: 6, send: 6, event: 3, check: 4, wait: -6, other: 0 };
function prio(d) {
  const k = naKind(d), late = d.due ? Math.max(0, daysSince(d.due)) : 0;
  return (RANK_W[d.rank] || 0) + Math.min(20, amt(d.amount) / 25) + Math.min(14, late) + (k ? KIND_W[k.k] || 0 : 0);
}
const PRIO_TOP = 40;   // この点以上を「優先して対応」に出す
function naKind(d) {
  if (!d.na) return null;
  // 「受注後の立ち上げ」は受注の案件だけ（キックオフは別）
  const ok = x => !x.won || d.rank === '受注' || /キックオフ/.test(d.na);
  const first = String(d.na).split(/[。\n／]/).map(x => x.trim()).filter(Boolean)[0] || d.na;
  return NA_KINDS.find(x => ok(x) && x.re.test(first)) || NA_KINDS.find(x => ok(x) && x.re.test(d.na)) || NA_OTHER;
}
// メールのひな形（スプシ「商談メールひな形」）。種類：お礼・追いかけ・結論の確認・日程調整・資料送付・その他
const TPL_BY_NA = { call: '追いかけ', wait: '結論の確認', schedule: '日程調整', send: '資料送付' };
const tplKind = (d, kind) => kind === 'thanks' ? 'お礼' : (TPL_BY_NA[(naKind(d) || {}).k] || '追いかけ');
const tpls = () => (DATA.templates || []).filter(t => !/^一括/.test(t.kind));
const bulkTpls = k => (DATA.templates || []).filter(t => t.kind === k);
function pickTpl(owner, kind) {
  const f = (o, k) => tpls().find(t => t.owner === o && t.kind === k);
  return f(owner, kind) || (['追いかけ', '結論の確認'].includes(kind) ? f(owner, '追いかけ') || f(owner, '結論の確認') : null) || f('共通', kind) || null;
}
function fillTpl(str, d) {
  const ctx = { 会社名: d.company || '', ご担当者名: d.person || '', 自分の名前: me().name || '', 提案商材: d.product && d.product !== '—' ? d.product : '', 次回アクション: d.na || '',
    商談日: d.date ? `${+d.date.slice(5, 7)}月${+d.date.slice(8, 10)}日` : '', 日程調整URL: (DATA.tplUrls || {})[me().name] || '' };
  return String(str || '').replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (m, k) => ctx[k] ? ctx[k] : (k in ctx ? `[${k}]` : m));
}
function tplOptions(m) {
  const mine = me().name, all = tpls(), o = t => `<option value="${t.id}"${String(m.tpl) === String(t.id) ? ' selected' : ''}>${esc(t.kind)}：${esc(t.name)}</option>`;
  const sortK = a => a.slice().sort((x, y) => (y.kind === m.tk) - (x.kind === m.tk));
  const grp = (label, list) => list.length ? `<optgroup label="${esc(label)}">${sortK(list).map(o).join('')}</optgroup>` : '';
  return grp('自分のひな形', all.filter(t => t.owner === mine)) + grp('共通', all.filter(t => t.owner === '共通'))
    + grp('ほかのメンバー', all.filter(t => t.owner !== mine && t.owner !== '共通').map(t => Object.assign({}, t, { name: t.name + '（' + t.owner + '）' })))
    + `<option value="ai"${m.tpl === 'ai' ? ' selected' : ''}>ひな形を使わず AI / 定型文で作る</option>`;
}
function mailFromTpl(id) {
  const m = S.mail, d = find(m.dealId), t = tpls().find(x => String(x.id) === String(id));
  if (!t) return false;
  Object.assign(m, { tpl: t.id, subject: fillTpl(t.subject, d), body: fillTpl(t.body, d), by: 'tpl', loading: false });
  return true;
}
function mailFromAi(useTpl) {
  const m = S.mail, d = find(m.dealId), id = d.id;
  const tpl = useTpl ? { subject: $('mail-sub') ? $('mail-sub').value : m.subject, body: $('mail-body') ? $('mail-body').value : m.body } : null;
  if (!useTpl) m.tpl = 'ai';
  if ($('mail-to')) m.to = $('mail-to').value;
  m.loading = true; render();
  api({ op: 'draft', row: id, company: d.company, kind: m.kind, aiKind: (naKind(d) || {}).k, tpl }).then(r => { if (S.mail && S.mail.dealId === id) { Object.assign(S.mail, { subject: r.subject, body: d.person ? String(r.body).replace('[ご担当者名]', d.person) : r.body, by: r.by, loading: false }); render(); } })
    .catch(err => { if (S.mail) { Object.assign(S.mail, { loading: false }); render(); } toast('下書きを作れませんでした：' + err.message); });
}
const kindTag = d => { const k = naKind(d); return k ? `<span class="tag" style="border:1px solid ${k.c};color:${k.c};background:transparent">${k.label}</span>` : ''; };
const kindOk = d => !S.kindFilter || (naKind(d) || {}).k === S.kindFilter;
function kindChips(list) {
  const cnt = {}; list.forEach(d => { const k = naKind(d); if (k) cnt[k.k] = (cnt[k.k] || 0) + 1; });
  const ks = NA_KINDS.concat([NA_OTHER]).filter(k => cnt[k.k]);
  if (!ks.length) return '';
  return `<div class="tools" style="gap:6px;margin:0 0 10px"><button type="button" class="btn ${!S.kindFilter ? 'on' : ''}" data-act="kind" data-k="">すべて ${list.length}</button>${ks.map(k => `<button type="button" class="btn ${S.kindFilter === k.k ? 'on' : ''}" data-act="kind" data-k="${k.k}" style="border-color:${k.c}">${k.label} ${cnt[k.k]}</button>`).join('')}</div>`;
}
const ownerOk = d => S.ownerFilter === 'me' ? mineOf(d) : S.ownerFilter === 'all' ? true : d.owner === S.ownerFilter;
// 各ヨミの中は次回アクション日の近い順（昇順・期限切れが上）。日付のないものは一番下
const byDueDesc = (a, b) => !a.due !== !b.due ? (a.due ? -1 : 1) : a.due !== b.due ? (a.due < b.due ? -1 : 1) : (a.company < b.company ? -1 : 1);
function viewBoard() {
  let ds = DATA.deals.filter(isOpen).filter(ownerOk).filter(kindOk);
  if (S.onlyOverdue) ds = ds.filter(d => dueState(d) === 'over');
  if (S.onlyBlank) ds = ds.filter(d => dueState(d) === 'blank');
  const scope = DATA.deals.filter(ownerOk);
  const card = d => {
    const b = dueState(d) === 'blank';
    return `<button type="button" class="card ${b ? 'blank' : ''}" draggable="true" data-drag="${d.id}" data-act="open" data-id="${d.id}">
      <div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(d.company)}</b>${COLS[3].ranks.includes(d.rank) ? `<span class="tag">${esc(d.yomi)}</span>` : ''}</div>
      <div class="na ${b ? 'amber' : ''}">${b ? '次回アクション未記入' : kindTag(d) + ' ' + esc(d.na)}</div>
      <div class="meta"><span>${b ? `商談日 ${md(d.date) || '不明'}` : dueHtml(d)}</span><span>${esc(d.product)}${d.amount ? ' ・ ' + esc(amtLabel(d.amount)) : ''}${S.ownerFilter !== 'me' ? ' ・ ' + esc(d.owner) : ''}</span></div></button>`;
  };
  const col = c => { const list = ds.filter(d => c.ranks.includes(d.rank)).sort(byDueDesc); return `<section class="col col${c.key}" data-drop="${c.key}" aria-label="${c.label}">
      <div class="col-h">${rk(c.ranks[0], c.key === 'other' ? '他' : c.key)}<h2>${c.label}</h2><span class="small" style="margin-left:auto">${list.length}件</span></div>
      ${list.map(card).join('') || '<div class="small" style="padding:8px 4px">該当なし</div>'}</section>`; };
  return `<div class="wrap" style="max-width:none">
    <div class="head"><div><div class="eyebrow">スプシ「商談議事録」と同期</div><h1>見込みボード</h1></div>
      <div class="tools">
        <label class="small" style="display:flex;align-items:center;gap:6px">担当<select data-chg="owner"><option value="me" ${S.ownerFilter === 'me' ? 'selected' : ''}>自分${who() ? '（' + esc(who()) + '）' : ''}</option><option value="all" ${S.ownerFilter === 'all' ? 'selected' : ''}>全員</option>${staffNames().concat(DATA.deals.some(d => d.owner === '未設定') ? ['未設定'] : []).map(n => `<option value="${esc(n)}" ${S.ownerFilter === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
        <label class="small" style="display:flex;align-items:center;gap:6px">種類<select data-chg="kind"><option value="">すべて</option>${NA_KINDS.concat([NA_OTHER]).map(k => `<option value="${k.k}" ${S.kindFilter === k.k ? 'selected' : ''}>${k.label}</option>`).join('')}</select></label>
        <button type="button" class="btn ${S.onlyOverdue ? 'on' : ''}" data-act="f-over" aria-pressed="${S.onlyOverdue}">期限切れだけ</button>
        <button type="button" class="btn ${S.onlyBlank ? 'on' : ''}" data-act="f-blank" aria-pressed="${S.onlyBlank}">未記入だけ</button>
      </div></div>
    ${teamAmount()}
    <div class="scroll"><div class="cols">${COLS.map(col).join('')}</div></div>
    <p class="small" style="margin:0">カードをドラッグすると確度が変わり、スプシの「ヨミ」も書き換わります。受注 ${scope.filter(d => d.rank === '受注').length}件・失注 ${scope.filter(d => d.rank === '失注').length}件はボードに出ません。担当はスプシの「担当」列、なければセミナー申込の「アポ獲得担当」から推定（未設定 ${DATA.deals.filter(d => d.owner === '未設定').length}件）。</p>
  </div>`;
}

// チームの合計受注金額：商談議事録のヨミが Bヨミ以上（受注・Aヨミ・Bヨミ）の「受注金額（万円）」の合計。担当の絞り込みに関係なくチーム全体
function teamAmount() {
  const R = ['受注', 'A', 'B'], L = { 受注: '受注', A: 'Aヨミ', B: 'Bヨミ' };
  const pick = r => DATA.deals.filter(d => d.rank === r), tot = R.flatMap(pick), sm = l => sum(l.map(d => amt(d.amount)));
  const blank = tot.filter(d => !amt(d.amount)).length;
  const kpi = r => { const l = pick(r); return `<div class="kpi"><div class="k">${L[r]}</div><div class="v" style="font-size:20px">${man(sm(l))}</div><div class="small">${l.length}件</div></div>`; };
  return `<div class="kpis" style="margin-bottom:12px">
      <div class="kpi" style="border-color:var(--blue)"><div class="k">チーム合計（Bヨミ以上）</div><div class="v" style="color:var(--blue)">${man(sm(tot))}</div><div class="small">${tot.length}件（受注＋Aヨミ＋Bヨミ）${blank ? `・金額未記入 ${blank}件` : ''}</div></div>
      ${R.map(kpi).join('')}</div>`;
}
function viewDetail() {
  const d = find(S.detail);
  if (!d) { S.view = 'board'; return viewBoard(); }
  const st = dueState(d);
  const thanksBox = d.thanks === 'sent' ? '<p class="small" style="margin:0">送信済み</p>'
    : `<div class="na">${d.minutes ? '議事録からお礼メールの下書きを作れます。' : '議事録が入ると、議事録からお礼メールを作れます。'}</div><div class="tools" style="margin-top:10px"><button type="button" class="btn ${d.thanks === 'draft' ? 'p' : ''}" data-act="mail-new" data-kind="thanks" data-id="${d.id}">お礼メールを作る</button><button type="button" class="btn" data-act="thanks-done" data-id="${d.id}" title="Gmail などで送ったとき">送信済みにする</button></div>`;
  return `<div class="wrap">
    <button type="button" class="link" style="font-weight:400;font-size:13px" data-act="back">← 戻る</button>
    <div class="head" style="align-items:center;justify-content:flex-start">
      <h1 style="margin:0">${esc(d.company)}</h1>
      <label class="small" style="display:flex;align-items:center;gap:6px">ヨミ<select data-chg="rank" data-id="${d.id}">${YOMI.map(([y, r]) => `<option value="${y}" ${d.rank === r ? 'selected' : ''}>${y}</option>`).join('')}${YOMI.some(([, r]) => r === d.rank) ? '' : `<option value="" selected>${esc(d.yomi)}</option>`}</select></label>
      <label class="small" style="display:flex;align-items:center;gap:6px">担当${ownerSelect(d)}</label>${d.ownerSet || d.owner === '未設定' ? '' : '<span class="small amber">推定（スプシの担当は空）</span>'}
      <span class="small">商談日：${md(d.date) || '不明'} ・ スプシ ${d.id} 行目</span>
    </div>
    <div class="split">
      <div style="flex:999 1 420px;min-width:0;display:flex;flex-direction:column;gap:18px">
        ${proposalSection([d.id], true)}
        <section class="box main"><h2>次回アクション</h2>
          <div class="tools" style="align-items:flex-end">
            <label class="field" style="flex:1 1 280px">次回アクション内容<input type="text" id="dna" value="${esc(d.na)}" placeholder="例：再商談の日程を決める"></label>
            <label class="field">次回アクション日（空なら自動）<input type="date" id="ddue" value="${d.due}"></label>
            <button type="button" class="btn" data-act="dsave" data-id="${d.id}">保存</button>
            <button type="button" class="btn p" data-act="ddone" data-id="${d.id}">完了にする</button>
          </div>
          ${d.dueRaw ? `<div class="small" style="margin-top:8px">スプシの次回アクション日の欄：${esc(d.dueRaw)}</div>` : ''}
          ${st === 'over' ? `<div class="red small" style="margin-top:8px">期限を${daysSince(d.due)}日過ぎています</div>` : ''}
          ${st === 'blank' ? '<div class="amber small" style="margin-top:8px">次回アクションが未記入です。</div>' : ''}
          <div class="tools" style="margin-top:12px"><button type="button" class="btn" data-act="mail-new" data-kind="follow" data-id="${d.id}">追いかけメールを作る</button>${d.minutes ? `<button type="button" class="btn" data-act="propose" data-id="${d.id}">AI に次回アクションを提案してもらう</button>` : ''}</div>
          ${d.done.length ? `<div class="small" style="margin-top:14px">これまで</div><div style="font-size:13px;color:#3A3F47;margin-top:4px;line-height:1.8">${d.done.map(x => `${md(x.date)} 完了　${esc(x.text)}`).join('<br>')}</div>` : ''}
        </section>
        ${d.files && d.files.length ? `<section class="box"><h2>議事録（ドライブ）</h2>${d.files.map(f => `<div class="ev"><span class="d">${md(f.d)}</span><div><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}</a></div></div>`).join('')}</section>` : ''}
        <section class="box"><h2>経緯（ボード・ドライブ・Gmail）</h2>
          ${d.events.map(e => `<div class="ev"><span class="d">${md(e.d)}</span><div><b>${esc(e.t)}</b>　${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.s)}</a>` : esc(e.s)} <span class="tag ${e.src === 'Gmail' ? 'mail' : e.src === 'ドライブ' ? 'sheet' : ''}">${esc(e.src)}</span></div></div>`).join('') || '<div class="small">まだありません</div>'}
        </section>
      </div>
      <div style="flex:1 1 300px;min-width:0;display:flex;flex-direction:column;gap:18px">
        <section class="box"><h2>スプシの情報</h2>
          <dl class="facts">
            <dt>提案商材</dt><dd>${esc(d.product)}</dd><dt>受注金額</dt><dd>${d.amount ? esc(amtLabel(d.amount)) + (/MAX/i.test(d.amount) && /MIN/i.test(d.amount) ? `<div class="small">最小 ${esc(man(Number((String(d.amount).match(/MINI?\D*?(\d+(?:\.\d+)?)/i) || [])[1]) || 0))}</div>` : '') : '—'}</dd>
            <dt>仕事内容</dt><dd>${esc(d.job || '—')}</dd><dt>社員数</dt><dd>${esc(d.size || '—')}</dd><dt>都道府県</dt><dd>${esc(d.pref || '—')}</dd>
            <dt>議事録</dt><dd>${d.minutes ? '商談議事録あり' : 'なし'}${d.kickoff ? '・キックオフ議事録あり' : ''}</dd>
            <dt>メモ（理由）</dt><dd style="white-space:normal;line-height:1.6">${esc(d.memo || '—')}</dd>
          </dl></section>
        <section class="box"><h2>お礼メール</h2>${thanksBox}</section>
      </div>
    </div></div>`;
}

// 週は月曜はじまり。S.week は今週から何週前か（0＝今週）
const monOf = d => addDays(d, -((new Date(d + 'T00:00:00').getDay() + 6) % 7));
const weekDays = mon => Array.from({ length: 7 }, (_, i) => addDays(mon, i));
function weekTotals(days) {
  const a = [0, 1, 2].map(i => sum(days.map(d => actOn(d)[i])));
  return { call: a[0], conn: a[1], shu: a[2], apps: sum(days.map(appsOn)), attend: sum(days.map(attendOn)), apo: sum(days.map(apoOn)) };
}
const tRow = (label, t, cls = '') => `<tr class="${cls}"><td>${label}</td><td class="n">${t.call || '—'}</td><td class="n">${t.conn || '—'}</td><td class="n">${t.call ? pct(t.conn, t.call) : '—'}</td><td class="n">${t.apps}</td><td class="n">${t.attend}</td><td class="n">${t.apo}</td></tr>`;
function viewTeiryo() {
  const off = S.week || 0, thisMon = monOf(TODAY), mon = addDays(thisMon, -7 * off), week = weekDays(mon), sun = week[6];
  const label = off === 0 ? '今週' : off === 1 ? '先週' : `${off}週前`;
  const rows = week.map(d => d > TODAY ? `<tr class="small"><td>${md(d)}（${wd(d)}）</td><td class="n" colspan="6">—</td></tr>` : tRow(`${md(d)}（${wd(d)}）`, weekTotals([d]), d === TODAY ? 'today' : '')).join('')
    + tRow('<b>週の合計</b>', weekTotals(week.filter(d => d <= TODAY)), 'total');
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(thisMon, -7 * i));
  const wrows = weeks.map((m, i) => tRow(`<button type="button" class="link" data-act="week" data-w="${i}">${md(m)}〜${md(addDays(m, 6))}</button>${i === 0 ? '（今週）' : ''}`, weekTotals(weekDays(m).filter(d => d <= TODAY)), i === off ? 'today' : '')).join('');
  const wsum = i => sum(week.map(d => actOn(d)[i]));
  const people = Array.from(new Set([].concat(DATA.members, ...week.map(d => Object.keys(DATA.act[d] || {}))))).filter(Boolean);
  const prow = people.map(p => { const t = [0, 0, 0, 0, 0]; week.forEach(d => ((DATA.act[d] || {})[p] || []).forEach((x, i) => t[i] += x || 0));
    return `<tr><td>${esc(p)}</td><td class="n">${t[0]}</td><td class="n">${t[1]}</td><td class="n">${pct(t[1], t[0])}</td><td class="n">${t[2]}</td><td class="n">${sum(week.map(d => (DATA.daily[d] || {})[p] || 0))}</td><td class="n">${t[4]}</td></tr>`; }).join('');
  const mine = ((DATA.act[TODAY] || {})[who()] || []).concat([0, 0, 0, 0, 0]).slice(0, 5);
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">チームで記入 ・ その日に何件取れたか</div><h1>定量（週別・チーム）</h1></div>
      <button type="button" class="btn p" data-act="report">日報用にコピー</button></div>
    <div class="tools" style="margin-bottom:12px"><button type="button" class="btn" data-act="week" data-w="${off + 1}">← 前の週</button>
      <b style="font-size:15px">${label}　${md(mon)}（月）〜${md(sun)}（日）</b>
      <button type="button" class="btn" data-act="week" data-w="${Math.max(0, off - 1)}" ${off === 0 ? 'disabled' : ''}>次の週 →</button>${off ? '<button type="button" class="btn" data-act="week" data-w="0">今週に戻る</button>' : ''}</div>
    <div class="kpis k6">
      <div class="kpi"><div class="k">${label} 架電</div><div class="v">${wsum(0)}</div></div><div class="kpi"><div class="k">通電</div><div class="v">${wsum(1)}</div></div>
      <div class="kpi"><div class="k">通電率</div><div class="v">${pct(wsum(1), wsum(0))}</div></div><div class="kpi"><div class="k">セミナー集客</div><div class="v">${sum(week.map(appsOn))}</div></div>
      <div class="kpi"><div class="k">セミナー参加</div><div class="v">${sum(week.map(attendOn))}</div></div><div class="kpi"><div class="k">商談アポ獲得</div><div class="v" style="color:var(--green)">${sum(week.map(apoOn))}</div></div>
    </div>
    ${who() ? `<section class="box"><h2>今日の数字（${esc(who())}）</h2>
      <div class="tools" style="align-items:flex-end">
        <label class="field">架電数<input type="number" min="0" id="t-call" value="${mine[0]}"></label><label class="field">通電数<input type="number" min="0" id="t-conn" value="${mine[1]}"></label>
        <label class="field">セミナー集客数<input type="number" min="0" id="t-shu" value="${mine[2]}"></label><label class="field">商談アポ獲得数<input type="number" min="0" id="t-meet" value="${mine[4]}"></label><label class="field">資料送付数<input type="number" min="0" id="t-doc" value="${mine[3]}"></label>
        <button type="button" class="btn p" data-act="t-save">保存</button>
      </div><div class="small" style="margin-top:8px">スプシ「活動入力」の今日の${esc(who())}さんの行に入ります。商談アポ獲得数は G列「商談」に入ります。</div></section>` : '<p class="small" style="margin:0">今日の数字を入れるときは、左の「表示する人」でメンバーを選んでください。</p>'}
    <section class="sec" style="padding-bottom:6px"><div class="sec-h"><h2>日別（チーム合計・${label}）</h2><p>架電・通電は「活動入力」、セミナー集客は申込フォームの申込日、参加は開催日、商談アポ獲得は「活動入力」の G列「商談」から数えています。</p></div>
      <div class="scroll"><table><thead><tr><th>日付</th><th class="n">架電</th><th class="n">通電</th><th class="n">通電率</th><th class="n">セミナー集客</th><th class="n">セミナー参加</th><th class="n">商談アポ獲得</th></tr></thead><tbody>${rows}</tbody></table></div></section>
    <section class="sec" style="padding-bottom:6px"><div class="sec-h"><h2>週別（チーム合計・直近8週）</h2><p>月曜〜日曜で区切っています。週を押すと、上の表がその週になります。</p></div>
      <div class="scroll"><table><thead><tr><th>週</th><th class="n">架電</th><th class="n">通電</th><th class="n">通電率</th><th class="n">セミナー集客</th><th class="n">セミナー参加</th><th class="n">商談アポ獲得</th></tr></thead><tbody>${wrows}</tbody></table></div></section>
    <section class="sec" style="padding-bottom:6px"><div class="sec-h"><h2>担当者別（${label}）</h2></div>
      <div class="scroll"><table><thead><tr><th>担当</th><th class="n">架電</th><th class="n">通電</th><th class="n">通電率</th><th class="n">集客（活動入力）</th><th class="n">申込（紹介元）</th><th class="n">商談アポ獲得</th></tr></thead><tbody>${prow}</tbody></table></div></section>
  </div>`;
}

function semPeopleTable(keys) {
  keys = [].concat(keys);
  const st = p => p.part === '参加' ? '<span class="green">参加</span>' : p.part === '不参加' ? '<span class="red">不参加</span>' : p.maekaku ? esc('マエカク：' + p.maekaku) : '<span class="amber">未確認</span>';
  const td = 'style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"';
  const body = keys.map(k => { const l = (DATA.semPeople || {})[k] || [];
    return `<tr><td colspan="6" style="background:#EEF1F6;font-weight:700">${md(k.slice(0, 10))}（${wd(k.slice(0, 10))}） ${esc(k.slice(11))} の回 ・ ${l.length}名</td></tr>`
      + l.map(p => `<tr><td ${td} title="${esc(p.company)}">${esc(p.company)}</td><td ${td}>${esc(p.person)}</td><td ${td} title="${esc(p.email)}">${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}</td><td ${td}>${p.phone ? `<a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${esc(p.phone)}</a>` : ''}</td><td>${st(p)}</td>
        <td class="small">${esc(p.chase)}${p.meet ? '<br>商談 ' + md(p.meet) : ''}${p.bulk ? '<br>' + esc(p.bulk).replace(/\n/g, '<br>') : ''}</td></tr>`).join(''); }).join('');
  return `<table style="table-layout:fixed;width:100%;background:#fff"><colgroup><col style="width:25%"><col style="width:12%"><col style="width:25%"><col style="width:13%"><col style="width:8%"><col style="width:17%"></colgroup>
    <thead><tr><th>会社名・屋号</th><th>名前</th><th>メールアドレス</th><th>電話番号</th><th>参加</th><th>追いかけ・一括メール</th></tr></thead><tbody>${body}</tbody></table>`;
}
// ───── セミナー後の一括メール ─────
// 参加 → 商談打診、不参加 → リスケ。開催が終わった回の申込者から選ぶ。送ったら申込フォームの「一括メール」に記録して、二重に送らない
const BULK = [{ k: '一括：商談打診', part: '参加', label: '商談打診（参加した人）' }, { k: '一括：リスケ', part: '不参加', label: 'リスケ（参加しなかった人）' }];
const nowKey = () => { const d = new Date(); return TODAY + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function bulkRows(kind) {
  const b = BULK.find(x => x.k === kind), from = (S.bulk && S.bulk.from) || addDays(TODAY, -7), lbl = kind.replace('一括：', '');
  return Object.entries(DATA.semPeople || {}).filter(([k]) => k.slice(0, 10) >= from && k <= nowKey()).sort((a, b) => a[0] < b[0] ? 1 : -1)
    .flatMap(([k, l]) => l.filter(p => p.part === b.part).map(p => Object.assign({ k }, p, {
      why: (p.bulk || '').includes(lbl) ? '送信済み' : !p.email ? 'メールなし' : !p.person ? '名前なし' : kind === '一括：商談打診' && (p.meet || /商談設定済/.test(p.chase)) ? '商談設定済み' : '' })));
}
function bulkFill(str, p) {
  const sei = (p.person || '').split(/[\s　]+/)[0] || p.person || '';
  const ctx = { 会社名: p.company === '（会社名なし）' ? '' : p.company, 名前: p.person || '', 姓: sei, ご担当者名: p.person || '', 自分の名前: me().name || '', セミナー日: p.k.slice(0, 10).replace(/-/g, '/') };
  return String(str || '').replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (m, k) => ctx[k] ? ctx[k] : (k in ctx ? `[${k}]` : m));
}
function viewBulk() {
  const B = S.bulk = S.bulk || { kind: BULK[0].k, from: addDays(TODAY, -7), off: {} }, b = BULK.find(x => x.k === B.kind);
  const rows = bulkRows(B.kind), tl = bulkTpls(B.kind), tp = tl.find(t => String(t.id) === String(B.tpl)) || tl[0];
  const key = p => p.row, on = p => !p.why && !B.off[key(p)], pick = rows.filter(on), first = pick[0];
  const unknown = Object.entries(DATA.semPeople || {}).filter(([k]) => k.slice(0, 10) >= B.from && k <= nowKey()).reduce((n, [, l]) => n + l.filter(p => !['参加', '不参加'].includes(p.part)).length, 0);
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">スプシ「セミナー申込フォーム」の「参加有無」から ・ 自分の Gmail から 1 通ずつ送ります</div><h1>セミナー後の一括メール</h1></div></div>
    <div class="tools" style="margin-bottom:12px">${BULK.map(x => `<button type="button" class="btn ${x.k === B.kind ? 'p' : ''}" data-act="bulk-kind" data-k="${x.k}">${x.label}<span style="margin-left:6px;font-size:12px;opacity:.85">${bulkRows(x.k).filter(p => !p.why).length}件</span></button>`).join('')}
      <label class="small" style="margin-left:auto">開催日が <input type="date" data-chg="bulkfrom" value="${B.from}"> 以降の回</label></div>
    ${unknown ? `<p class="small amber" style="margin:0 0 10px">「参加有無」が空の申込者が ${unknown}名います。スプシで「参加」か「不参加」を入れると、ここに出ます。</p>` : ''}
    <section class="sec"><div class="sec-h"><h2>送り先（${b.part}）${pick.length}件</h2><p>チェックを外した人には送りません。送信済み・メールなし・商談設定済みの人は最初から外しています。</p></div>
      <div class="scroll"><table><thead><tr><th></th><th>開催回</th><th>会社名・屋号</th><th>名前</th><th>メールアドレス</th><th>電話番号</th><th>状態</th></tr></thead><tbody>
      ${rows.map(p => `<tr${p.why ? ' style="opacity:.55"' : ''}><td><input type="checkbox" data-bulk="${key(p)}" ${on(p) ? 'checked' : ''} ${p.why ? 'disabled' : ''} aria-label="送る"></td><td class="small">${md(p.k.slice(0, 10))} ${esc(p.k.slice(11))}</td><td>${esc(p.company)}</td><td>${esc(p.person)}</td><td>${esc(p.email)}</td><td>${esc(p.phone)}</td><td class="small">${p.why ? esc(p.why) : ''}</td></tr>`).join('') || `<tr><td colspan="7" class="empty">この期間に「${b.part}」の人はいません</td></tr>`}
      </tbody></table></div></section>
    <section class="sec"><div class="sec-h"><h2>文面</h2><p>スプシ「商談メールひな形」の種類「${esc(B.kind)}」から選びます。{{姓}} {{名前}} {{会社名}} {{セミナー日}} は一人ずつ入ります。</p></div>
      ${tl.length ? `<label class="field" style="margin:0 18px">ひな形<select data-chg="bulktpl">${tl.map(t => `<option value="${t.id}" ${t === tp ? 'selected' : ''}>${esc(t.name)}${t.owner !== '共通' ? '（' + esc(t.owner) + '）' : ''}</option>`).join('')}</select></label>
        <div class="small" style="margin:6px 18px 0">送信元：<b>${esc(tp.from || me().email)}</b>${tp.from && tp.from.toLowerCase() !== me().email ? '（Gmail の「他のアドレスからメールを送信」に登録してある必要があります）' : ''}${DATA.tplUrl ? ` ・ <a href="${esc(DATA.tplUrl)}" target="_blank" rel="noopener">文面を直す（スプシ）</a>` : ''}</div>
        ${first ? `<div style="margin:10px 18px 0;border:1px solid var(--line);border-radius:8px;padding:12px;background:#FAFBFC"><div class="small">見本（${esc(first.company)} ${esc(first.person)} 様あて）</div><b>${esc(bulkFill(tp.subject, first))}</b><pre style="white-space:pre-wrap;font:inherit;margin:8px 0 0">${esc(bulkFill(tp.body, first))}</pre></div>` : ''}
        <div class="tools" style="margin:12px 18px 16px">
          <button type="button" class="btn" data-act="bulk-test" ${first ? '' : 'disabled'}>自分に 1 通テスト送信</button>
          ${B.confirm ? `<span class="red small">${pick.length}件に送ります。送ったあとは取り消せません。</span><button type="button" class="btn p" data-act="bulk-send">送信する（${pick.length}件）</button><button type="button" class="btn" data-act="bulk-cancel">やめる</button>`
            : `<button type="button" class="btn p" data-act="bulk-confirm" ${pick.length ? '' : 'disabled'}>${pick.length}件に送る…</button>`}
        </div>` : `<p class="na" style="margin:0 18px 16px">ひな形がありません。スプシ「商談メールひな形」に種類「${esc(B.kind)}」の行を足してください。</p>`}
    </section>
  </div>`;
}
function viewSeminar() {
  const all = DATA.seminars, ym = TODAY.slice(0, 7), unit = S.semUnit || 'day';
  const mon = all.filter(s => s.at.slice(0, 7) === ym), past = mon.filter(s => s.at.slice(0, 10) < TODAY);
  const t = k => sum(mon.map(s => s[k])), tp = k => sum(past.map(s => s[k]));
  // 月別・週別（月曜はじまり）・日別にまとめる。参加率は開催済みの回だけで計算
  const keyOf = s => unit === 'month' ? s.at.slice(0, 7) : unit === 'week' ? monOf(s.at.slice(0, 10)) : s.at.slice(0, 10);
  const endOf = k => unit === 'month' ? k + '-31' : unit === 'week' ? addDays(k, 6) : k;
  const g = {};
  all.forEach(s => { const k = keyOf(s), x = g[k] = g[k] || { k, n: 0, apps: 0, attend: 0, absent: 0, unknown: 0, meet: 0, papps: 0, pattend: 0, times: [] };
    x.n++; ['apps', 'attend', 'absent', 'unknown', 'meet'].forEach(f => x[f] += s[f]); x.times.push(s.at.slice(11));
    if (s.at.slice(0, 10) < TODAY) { x.papps += s.apps; x.pattend += s.attend; } });
  const curKey = unit === 'month' ? ym : unit === 'week' ? monOf(TODAY) : TODAY;
  const recentFrom = unit === 'month' ? addDays(TODAY, -183).slice(0, 7) : unit === 'week' ? addDays(monOf(TODAY), -7 * 11) : addDays(TODAY, -30);
  const recentLabel = unit === 'month' ? '直近6か月' : unit === 'week' ? '直近12週' : '直近30日';
  let list = Object.values(g);
  if (S.semFilter === 'future') list = list.filter(x => endOf(x.k) >= TODAY).sort((a, b) => a.k < b.k ? -1 : 1);
  else { if (S.semFilter === 'recent') list = list.filter(x => x.k >= recentFrom && x.k <= curKey); list.sort((a, b) => a.k < b.k ? 1 : -1); }
  const label = x => unit === 'month' ? `${x.k.slice(0, 4)}年${+x.k.slice(5)}月` : unit === 'week' ? `${md(x.k)}（月）〜${md(addDays(x.k, 6))}（日）` : `${md(x.k)}（${wd(x.k)}）<span class="small"> ${x.times.sort().join('・')}</span>`;
  const rows = list.map(x => { const w = v => x.apps ? (v / x.apps * 100) + '%' : '0';
    const ppl = unit === 'day' ? Object.keys(DATA.semPeople || {}).filter(k => k.slice(0, 10) === x.k).sort() : [];
    const opened = S.semOpen === x.k;
    return `<tr class="${x.k === curKey ? 'today' : ''}"><td>${label(x)}</td>${unit === 'day' ? `<td>${ppl.length ? `<button type="button" class="btn sm ${opened ? 'on' : ''}" data-act="sem-open" data-k="${x.k}" style="min-width:96px">${opened ? '閉じる' : '参加者を見る'}</button>` : ''}</td>` : `<td class="n">${x.n}</td>`}<td class="n">${x.apps}</td><td class="n">${x.attend}</td><td class="n">${x.absent}</td><td class="n">${x.unknown}</td><td class="n">${x.papps ? pct(x.pattend, x.papps) : '—'}</td><td class="n">${x.meet}</td>
      <td><div class="bar" aria-hidden="true"><span class="b-att" style="width:${w(x.attend)}"></span><span class="b-abs" style="width:${w(x.absent)}"></span><span class="b-unk" style="width:${w(x.unknown)}"></span></div></td></tr>
      ${opened ? `<tr><td colspan="9" style="background:#F8F9FB;padding:10px 12px">${semPeopleTable(ppl)}</td></tr>` : ''}`; }).join('')
    || `<tr><td colspan="9" class="small">該当する回はありません</td></tr>`;
  const tot = list.reduce((a, x) => { ['n', 'apps', 'attend', 'absent', 'unknown', 'meet', 'papps', 'pattend'].forEach(f => a[f] += x[f]); return a; }, { n: 0, apps: 0, attend: 0, absent: 0, unknown: 0, meet: 0, papps: 0, pattend: 0 });
  const totRow = list.length > 1 ? `<tr class="total"><td>合計（表示中）</td>${unit === 'day' ? '<td></td>' : `<td class="n">${tot.n}</td>`}<td class="n">${tot.apps}</td><td class="n">${tot.attend}</td><td class="n">${tot.absent}</td><td class="n">${tot.unknown}</td><td class="n">${tot.papps ? pct(tot.pattend, tot.papps) : '—'}</td><td class="n">${tot.meet}</td><td></td></tr>` : '';
  const unitName = { month: '月別', week: '週別', day: '日別' }[unit];
  const seg = (items, cur, act) => `<div class="tools">${items.map(([k, l]) => `<button type="button" class="btn ${cur === k ? 'on' : ''}" data-act="${act}" data-k="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">スプシ「セミナー申込フォーム」の参加希望日ごと</div><h1>セミナー（${unitName}）</h1></div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">
        ${seg([['month', '月別'], ['week', '週別'], ['day', '日別']], unit, 'semunit')}
        ${seg([['future', 'これから'], ['recent', recentLabel], ['all', 'すべて']], S.semFilter, 'sem')}</div></div>
    <div class="kpis k6">
      <div class="kpi"><div class="k">${+ym.slice(5)}月 申込</div><div class="v">${t('apps')}</div></div><div class="kpi"><div class="k">参加</div><div class="v" style="color:var(--green)">${t('attend')}</div></div>
      <div class="kpi"><div class="k">不参加</div><div class="v">${t('absent')}</div></div><div class="kpi"><div class="k">未確認</div><div class="v" style="color:var(--amber)">${t('unknown')}</div></div>
      <div class="kpi"><div class="k">参加率（開催済み）</div><div class="v">${pct(tp('attend'), tp('apps'))}</div></div><div class="kpi"><div class="k">商談設定済</div><div class="v">${t('meet')}</div></div>
    </div>
    <section class="sec" style="padding-bottom:6px"><div class="sec-h"><h2>${unitName}の参加者数・不参加数</h2>
      <p>${unit === 'week' ? '週は月曜〜日曜で区切っています。' : unit === 'day' ? '同じ日に複数の回があるときは、まとめて1行にしています。' : ''}参加率は開催済みの回だけで計算しています。</p>
      <div class="legend" style="margin-top:8px"><span><i class="b-att"></i>参加</span><span><i class="b-abs"></i>不参加</span><span><i class="b-unk"></i>未確認（参加有無が空欄）</span></div></div>
      <div class="scroll"><table><thead><tr><th>${unit === 'month' ? '月' : unit === 'week' ? '週' : '開催日'}</th>${unit === 'day' ? '<th>参加者</th>' : '<th class="n">回数</th>'}<th class="n">申込</th><th class="n">参加</th><th class="n">不参加</th><th class="n">未確認</th><th class="n">参加率</th><th class="n">商談設定済</th><th>内訳</th></tr></thead><tbody>${rows}${totRow}</tbody></table></div></section>
  </div>`;
}

// 金額：商談議事録の「受注金額」は万円（「MAX：432／MINI：259.2」のように複数あるときは最初の数字）
// 受注金額（万円）。「MAX：432／MINI：259.2」のように幅があるときは MAX の数字
const amt = v => { const t = String(v || '').replace(/,/g, ''), mx = t.match(/MAX\D*?(\d+(?:\.\d+)?)/i); if (mx) return Number(mx[1]); const m = t.match(/\d+(\.\d+)?/); return m ? Number(m[0]) : 0; };
// 万円の表示。1億以上は「1億615万円」（億のときは万の端数を丸める）
const man = n => { n = Math.round((Number(n) || 0) * 10) / 10; if (Math.abs(n) < 10000) return n.toLocaleString('ja-JP') + '万円';
  const oku = Math.floor(n / 10000), rest = Math.round(n - oku * 10000); return oku + '億' + (rest ? rest.toLocaleString('ja-JP') + '万' : '') + '円'; };
// カードの金額：「MAX：432／MINI：259.2」は「最大432万円」、数字だけなら「432万円」
const amtLabel = v => { const t = String(v || ''); if (!t.trim()) return ''; const n = amt(t); if (!n) return t.replace(/\s*\n\s*/g, '／'); return (/MAX/i.test(t) ? '最大' : '') + man(n); };
const yen2man = v => { const n = Number(String(v || '').replace(/[^\d.]/g, '')); return n ? n / 10000 : 0; };
const isBiz = d => { const w = new Date(d + 'T00:00:00').getDay(); return w !== 0 && w !== 6; };
// 今月の着地見込み（考え方は画面にも書く）
const WIN = { A: 0.7, B: 0.3 };
function forecast() {
  const ym = TODAY.slice(0, 7), first = ym + '-01', days = [];
  for (let d = first; d.slice(0, 7) === ym; d = addDays(d, 1)) days.push(d);
  const biz = days.filter(isBiz), past = biz.filter(d => d <= TODAY), rest = biz.length - past.length;
  const pace = x => past.length ? Math.round(x / past.length * biz.length) : x;
  const head = DATA.monthlyHead, cur = DATA.monthly[ym] || [], mv = k => cur[head.indexOf(k)];
  // セミナー集客：申込フォームの申込日（今月）
  const shu = sum(days.filter(d => d <= TODAY).map(appsOn));
  // 商談：商談議事録の商談日が今月で今日まで＋申込フォームで今月の残りに決まっている商談
  const held = DATA.deals.filter(d => d.date && d.date.slice(0, 7) === ym && d.date <= TODAY).length;
  const booked = sum(days.filter(d => d > TODAY).map(d => DATA.mdays[d] || 0));
  // 受注：今月の実績（月次集計）＋ A・B ヨミのうち次回アクション日が今月中のもの × 確度
  const wonN = Number(String(mv('受注数') || '').replace(/[^\d]/g, '')) || 0, wonM = yen2man(mv('受注金額'));
  const cand = DATA.deals.filter(d => ['A', 'B'].includes(d.rank) && d.due && d.due.slice(0, 7) === ym);
  const expN = sum(cand.map(d => WIN[d.rank])), expM = sum(cand.map(d => WIN[d.rank] * amt(d.amount)));
  return { biz: biz.length, past: past.length, rest, shu: { now: shu, land: pace(shu) }, meet: { now: held, booked, land: held + booked, pace: pace(held) },
    won: { now: wonN, land: Math.round((wonN + expN) * 10) / 10, cand: cand.length, a: cand.filter(d => d.rank === 'A').length, b: cand.filter(d => d.rank === 'B').length },
    money: { now: wonM, land: wonM + expM } };
}
function salesCard() {
  const won = DATA.deals.filter(d => d.rank === '受注');
  const rows = [['A', 'Aヨミ'], ['B', 'Bヨミ'], ['C', 'Cヨミ'], ['長期', '長期'], ['ネタ', 'ネタ'], ['未設定', '未設定']].map(([r, l]) => { const l2 = DATA.deals.filter(d => d.rank === r); return { l, n: l2.length, m: sum(l2.map(d => amt(d.amount))) }; }).filter(x => x.n);
  const f = forecast(), ym = TODAY.slice(0, 7), head = DATA.monthlyHead, cur = DATA.monthly[ym] || [], mv = k => cur[head.indexOf(k)];
  const kpi = (k, now, land, note) => `<div class="kpi"><div class="k">${k}</div><div class="v">${land}</div><div class="small">実績 ${now}${note ? ' ・ ' + note : ''}</div></div>`;
  return `<section class="sec"><div class="sec-h"><h2>セルコン：今月（${+ym.slice(5)}月）の着地見込み</h2><p>営業日 ${f.past}/${f.biz}日経過（土日を除く。祝日・年末年始は数えていません）</p></div>
      <div class="kpis">
        ${kpi('セミナー集客', f.shu.now + '名', f.shu.land + '名', '今のペースで月末まで')}
        ${kpi('商談数', f.meet.now + '件', f.meet.land + '件', `予定 ${f.meet.booked}件を足す`)}
        ${kpi('受注数', f.won.now + '件', f.won.land + '件', `A ${f.won.a}・B ${f.won.b}件を確度で`)}
        ${kpi('受注金額', man(f.money.now), man(f.money.land), '同上')}
      </div>
      <div class="small" style="margin-top:8px;line-height:1.7">考え方：セミナー集客は今月の申込（申込日）÷経過営業日×月の営業日。商談数は商談議事録の今月の商談（今日まで）＋申込フォームで今月の残りの日に決まっている商談。受注は今月の受注実績（月次集計）＋ Aヨミ・Bヨミのうち次回アクション日が今月中の案件 × 確度（A ${WIN.A * 100}%・B ${WIN.B * 100}%）。受注金額は商談議事録の「受注金額」（万円）で計算しています。</div></section>
    <section class="sec"><div class="sec-h"><h2>セルコン：受注・ヨミ</h2></div>
      <div class="kpis">
        <div class="kpi"><div class="k">今月の受注</div><div class="v" style="color:var(--green)">${esc(mv('受注数') || '0')}件</div><div class="small">${man(yen2man(mv('受注金額')))}（月次集計）</div></div>
        <div class="kpi"><div class="k">受注の累計</div><div class="v">${won.length}件</div><div class="small">${man(sum(won.map(d => amt(d.amount))))}（商談議事録）</div></div>
        <div class="kpi"><div class="k">A・Bヨミ</div><div class="v">${DATA.deals.filter(d => ['A', 'B'].includes(d.rank)).length}件</div><div class="small">${man(sum(DATA.deals.filter(d => ['A', 'B'].includes(d.rank)).map(d => amt(d.amount))))}</div></div>
      </div>
      <div class="scroll" style="margin-top:10px"><table><thead><tr><th>ヨミ</th><th class="n">件数</th><th class="n">金額（受注金額の合計）</th><th class="n">うち金額未記入</th></tr></thead><tbody>
        ${rows.map(x => `<tr><td>${x.l}</td><td class="n">${x.n}</td><td class="n">${x.m ? man(x.m) : '—'}</td><td class="n">${DATA.deals.filter(d => (d.rank === x.l.replace('ヨミ', '')) && !amt(d.amount)).length || '—'}</td></tr>`).join('')}
        <tr class="total"><td>受注</td><td class="n">${won.length}</td><td class="n">${man(sum(won.map(d => amt(d.amount))))}</td><td class="n">${won.filter(d => !amt(d.amount)).length || '—'}</td></tr>
      </tbody></table></div>
      <div class="small" style="margin-top:6px">金額は「MAX：432／MINI：259.2」のように幅があるときは MAX の数字で数えています。</div></section>`;
}
// メンバー（ボードを使う人）の追加・変更（管理者だけ）
function membersCard() {
  if (!S.mem) { S.mem = { loading: true, list: [] }; api({ op: 'members' }).then(r => { S.mem = { list: r.list }; render(); }).catch(e => { S.mem = { list: [], err: String(e.message || e) }; render(); }); }
  const m = S.mem;
  if (m.loading) return '<section class="sec"><div class="sec-h"><h2>メンバー</h2></div><div class="small">読み込み中…</div></section>';
  return `<section class="sec"><div class="sec-h"><h2>メンバー（このボードを使う人）</h2><p>ここに入れた人は、ボードを開くとその担当名で「今日やること」などが出ます。管理者にすると、この管理ボードと全員の受信が見られます。writeup.co.jp のアドレスだけ登録できます。</p></div>
    ${m.err ? `<p class="red">${esc(m.err)}</p>` : ''}
    <div class="scroll"><table><thead><tr><th>担当名（スプシの「担当」と同じ書き方）</th><th>メールアドレス</th><th>管理者</th><th></th></tr></thead><tbody>
      ${m.list.map((x, i) => `<tr><td><input type="text" data-mem="${i}" data-f="name" value="${esc(x.name)}" placeholder="例：金﨑（管理者だけの人は空でOK）" style="width:100%"></td>
        <td><input type="email" data-mem="${i}" data-f="email" value="${esc(x.email)}" placeholder="name@writeup.co.jp" style="width:100%"></td>
        <td style="text-align:center"><input type="checkbox" data-mem="${i}" data-f="admin" ${x.admin ? 'checked' : ''} aria-label="管理者"></td>
        <td style="white-space:nowrap">${x.saved !== false && x.email ? `<button type="button" class="btn sm" data-act="mem-invite" data-n="${i}" title="ボードの URL とはじめ方を、自分の Gmail から送ります">招待メール</button> ` : ''}<button type="button" class="btn sm" data-act="mem-del" data-n="${i}">削除</button></td></tr>`).join('')}
    </tbody></table></div>
    <div class="tools" style="margin-top:10px"><button type="button" class="btn" data-act="mem-add">＋ メンバーを追加</button><button type="button" class="btn p" data-act="mem-save">保存</button>
      ${DATA.appUrl ? `<button type="button" class="btn" data-act="mem-url">ボードの URL をコピー</button>` : ''}</div>
    <div class="small" style="margin-top:6px;line-height:1.7">追加のしかた：「＋ メンバーを追加」→ 担当名とメールを入れる →「保存」→「招待メール」を押す（ボードの URL とはじめ方が、自分の Gmail から届きます）。URL は writeup.co.jp の人なら誰でも開けるので、Slack で URL を送っても大丈夫です。</div></section>`;
}
function memRead() { document.querySelectorAll('[data-mem]').forEach(el => { const x = S.mem.list[+el.dataset.mem]; if (x) x[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value.trim(); }); }
// 小口さんのページ：セルコン全体の数字（着地見込み・チーム合計・担当別・止まっている案件）を1枚に。小口さん本人と管理者が見られる
const BOSS = { id: 'koguchi', label: '小口さんのページ' };
const isBoss = () => String(me().email || '').split('@')[0] === BOSS.id;
const canBoss = () => isBoss() || me().admin;
function bossOwners() {
  const ym = TODAY.slice(0, 7), sm = l => sum(l.map(d => amt(d.amount)));
  const names = staffNames().concat(DATA.deals.some(d => d.owner === '未設定') ? ['未設定'] : []);
  return names.map(n => {
    const mine = DATA.deals.filter(d => d.owner === n), open = mine.filter(isOpen), by = r => mine.filter(d => d.rank === r);
    const up = mine.filter(d => ['受注', 'A', 'B'].includes(d.rank));
    return { n, won: by('受注'), a: by('A'), b: by('B'), up, upM: sm(up), meet: mine.filter(d => d.date && d.date.slice(0, 7) === ym && d.date <= TODAY).length,
      over: open.filter(d => dueState(d) === 'over').length, blank: open.filter(d => dueState(d) === 'blank').length, open: open.length, sm };
  }).filter(x => DATA.members.includes(x.n) || x.up.length || x.open || x.meet);   // メンバーは案件がなくても出す
}
function viewBoss() {
  const rows = bossOwners(), cell = (l, sm) => l.length ? `${l.length}件<div class="small">${man(sm(l))}</div>` : '<span class="small">—</span>';
  const tot = k => sum(rows.map(x => typeof x[k] === 'number' ? x[k] : x[k].length));
  const open = DATA.deals.filter(isOpen), stalled = open.filter(d => d.date && daysSince(d.date) >= 14 && ['A', 'B'].includes(d.rank)).sort((a, b) => daysSince(b.date) - daysSince(a.date));
  const hot = open.filter(d => ['A', 'B'].includes(d.rank) && d.due && d.due >= TODAY && d.due <= addDays(TODAY, 7)).sort((a, b) => a.due < b.due ? -1 : 1);
  const dealRow = (d, right) => `<div class="row">${rk(d.rank, d.yomi)}<div class="grow"><button type="button" class="link" data-act="open" data-id="${d.id}">${esc(d.company)}</button><div class="na">${kindTag(d)} ${esc(d.na || '次回アクション未記入')}</div></div><span class="small" style="text-align:right">担当 ${esc(d.owner)}${d.amount ? ' ・ ' + man(amt(d.amount)) : ''}<br>${right}</span></div>`;
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">セルコン全体の数字 ・ スプシ「商談議事録」「月次集計」「セミナー申込フォーム」から</div><h1>${BOSS.label}</h1></div>
      <div class="tools"><button type="button" class="btn" data-act="nav" data-v="board">見込みボード</button><button type="button" class="btn" data-act="nav" data-v="teiryo">定量</button><button type="button" class="btn" data-act="nav" data-v="seminar">セミナー</button></div></div>
    ${teamAmount()}
    ${salesCard()}
    <section class="sec"><div class="sec-h"><h2>担当別</h2><p>担当名を押すと、その人の見込みボードを開きます。金額は受注金額（万円、幅があるときは MAX）。</p></div>
      <div class="scroll"><table><thead><tr><th>担当</th><th class="n">受注</th><th class="n">Aヨミ</th><th class="n">Bヨミ</th><th class="n">Bヨミ以上の合計</th><th class="n">今月の商談</th><th class="n">期限切れ</th><th class="n">次回アクション未記入</th></tr></thead><tbody>
        ${rows.map(x => `<tr><td><button type="button" class="link" data-act="boss-owner" data-n="${esc(x.n)}">${esc(x.n)}</button></td><td class="n">${cell(x.won, x.sm)}</td><td class="n">${cell(x.a, x.sm)}</td><td class="n">${cell(x.b, x.sm)}</td>
          <td class="n"><b>${x.up.length ? man(x.upM) : '—'}</b></td><td class="n">${x.meet || '—'}</td><td class="n ${x.over ? 'red' : ''}">${x.over || '—'}</td><td class="n ${x.blank ? 'amber' : ''}">${x.blank || '—'}</td></tr>`).join('')}
        <tr class="total"><td>合計</td><td class="n">${tot('won')}件</td><td class="n">${tot('a')}件</td><td class="n">${tot('b')}件</td><td class="n"><b>${man(tot('upM'))}</b></td><td class="n">${tot('meet')}</td><td class="n">${tot('over')}</td><td class="n">${tot('blank')}</td></tr>
      </tbody></table></div>
      <div class="small" style="margin-top:6px">担当はスプシの「担当」列、空ならセミナー申込の「アポ獲得担当」などから推定しています。</div></section>
    <section class="sec"><div class="sec-h"><h2>この1週間に動く A・Bヨミ（次回アクション日が今日〜${md(addDays(TODAY, 7))}）</h2></div>
      ${hot.map(d => dealRow(d, `次回 ${md(d.due)}`)).join('') || '<div class="empty">ありません</div>'}</section>
    <section class="sec"><div class="sec-h"><h2>止まっている案件（A・Bヨミで商談から14日以上）</h2></div>
      ${stalled.map(d => dealRow(d, `商談 ${md(d.date)}（${daysSince(d.date)}日前）${dueState(d) === 'over' ? ' ・ <span class="red">期限切れ</span>' : dueState(d) === 'blank' ? ' ・ <span class="amber">未記入</span>' : ''}`)).join('') || '<div class="empty">ありません</div>'}</section>
  </div>`;
}
// 不具合（直近 7 日）。サーバー・画面のエラーと自動チェックの結果。1 時間ごとに新しいものだけメールで届く
function bugCard() {
  const l = DATA.errors || [], real = l.filter(e => e.level !== 'user'), w = x => x.replace(/^doGet:/, 'ボードを開く：').replace(/^api:/, 'サーバー：').replace(/^screen:/, '画面：').replace(/^check:/, '自動チェック：');
  const lv = e => e.level === 'user' ? '<span class="small">使い方</span>' : e.level === 'warn' ? '<span class="amber small">遅い</span>' : '<span class="red small">エラー</span>';
  return `<section class="sec"><div class="sec-h"><h2>不具合（直近7日）${real.length ? ` <span class="red">${real.length}件</span>` : ''}</h2>
      <p>ボードを開けない・保存できない・画面のエラー・読み込みが遅いを自動で記録しています。1時間ごとの自動チェック${DATA.bugCheckAt ? `（最終 ${esc(DATA.bugCheckAt.slice(5, 16))}）` : '（まだ動いていません）'}で、新しいものがあればメールで知らせます。</p></div>
    ${l.length ? `<div class="scroll"><table style="table-layout:fixed;width:100%"><colgroup><col style="width:13%"><col style="width:13%"><col style="width:20%"><col style="width:46%"><col style="width:8%"></colgroup>
      <thead><tr><th>日時</th><th>人</th><th>場所</th><th>内容</th><th>種類</th></tr></thead><tbody>
      ${l.slice(0, 40).map(e => `<tr><td class="small">${esc(e.at.slice(5, 16))}</td><td class="small">${esc((e.who || '').split('@')[0])}</td><td class="small">${esc(w(e.where))}</td><td class="small" title="${esc(e.view)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.msg)}</td><td>${lv(e)}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">この7日間、エラーはありません</div>'}</section>`;
}
function viewAdmin() {
  const head = DATA.monthlyHead, cur = DATA.monthly[TODAY.slice(0, 7)] || [];
  const mv = k => cur[head.indexOf(k)] || '—';
  const open = DATA.deals.filter(isOpen), c = r => open.filter(d => r.includes(d.rank)).length;
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">管理者だけ ・ A・B・CS のボードをまとめて表示</div><h1>管理ボード（全チーム）</h1></div></div>
    <div class="three">
      <section class="box main"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2>セルコン（AIOマスター）</h2><button type="button" class="btn sm" data-act="nav" data-v="board">開く</button></div>
        <div class="small" style="margin-bottom:10px">今月（スプシ「月次集計」より）</div>
        <div class="mini">
          <div><div class="k">架電</div><div class="v">${esc(mv('架電数'))}</div></div><div><div class="k">通電</div><div class="v">${esc(mv('通電数'))}</div></div><div><div class="k">セミナー集客</div><div class="v">${esc(mv('セミナー集客'))}</div></div>
          <div><div class="k">セミナー参加</div><div class="v">${esc(mv('セミナー参加'))}</div></div><div><div class="k">商談</div><div class="v">${esc(mv('商談数'))}</div></div><div><div class="k">受注</div><div class="v" style="color:var(--green)">${esc(mv('受注数'))}</div></div>
        </div><div class="small" style="margin-top:10px">受注金額 ${esc(mv('受注金額'))}</div>
        <div style="border-top:1px solid #ECEEF2;margin-top:12px;padding-top:12px" class="mini">
          <div><div class="k">Aヨミ</div><div class="v" style="color:#8A3B00">${c(['A'])}</div></div><div><div class="k">Bヨミ</div><div class="v" style="color:#163A94">${c(['B'])}</div></div><div><div class="k">Cヨミ</div><div class="v">${c(['C'])}</div></div>
          <div><div class="k">長期・ネタ</div><div class="v">${c(['長期', 'ネタ', '未設定'])}</div></div><div><div class="k">期限切れ</div><div class="v" style="color:var(--red)">${open.filter(d => dueState(d) === 'over').length}</div></div><div><div class="k">未記入</div><div class="v" style="color:var(--amber)">${open.filter(d => dueState(d) === 'blank').length}</div></div>
        </div></section>
      <section class="box"><h2>もう一方のチーム</h2><p class="na">別のボードとして独立。大元のスプシをもらったら、ここに同じ形で出します。</p><span class="tag">未接続</span></section>
      ${csCard()}
    </div>
    <section class="sec"><div class="sec-h"><h2>セルコンの数字</h2><p>着地見込み・受注とヨミ・担当別・止まっている案件は「${BOSS.label}」にまとめました。</p></div><div class="tools" style="margin:0 18px 16px"><button type="button" class="btn p" data-act="nav" data-v="boss">${BOSS.label}を開く</button></div></section>
    ${membersCard()}
    ${bugCard()}
    ${DATA.cs && DATA.cs.overdueList && DATA.cs.overdueList.length ? `<section class="sec"><div class="sec-h"><h2>CS：期限切れのタスク（古い順）</h2></div>${DATA.cs.overdueList.map(t => `<div class="row"><div class="grow"><b>${esc(t.title)}</b></div><span class="small">${esc(t.who || '担当なし')} ・ <span class="red">${md(t.due)}</span></span></div>`).join('')}</section>` : ''}
    ${Object.keys(DATA.fails).length ? `<section class="sec alert"><div class="sec-h"><h2>スプシのメール自動送信で失敗が出ています</h2><p>申込フォームの自動メールの欄に「送信失敗」が入っている件数です。</p></div>
      ${Object.entries(DATA.fails).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="row"><div class="grow"><b>${esc(k)}</b></div><span class="red">${n}件</span></div>`).join('')}</section>` : ''}
  </div>`;
}

function csCard() {
  const c = DATA.cs;
  if (!c) return '<section class="box"><h2>CS タスクボード</h2><p class="na">読み込めませんでした。</p></section>';
  const open = `<a class="btn sm" href="${esc(c.url)}" target="_blank" rel="noopener">開く</a>`;
  if (c.error) return `<section class="box"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2>CS タスクボード</h2>${open}</div><p class="na red">${esc(c.error)}</p></section>`;
  const mem = Object.entries(c.byMember).sort((a, b) => b[1].overdue - a[1].overdue || b[1].open - a[1].open).slice(0, 6);
  return `<section class="box"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2>CS タスクボード</h2>${open}</div>
    <div class="mini">
      <div><div class="k">未完了</div><div class="v">${c.open}</div></div><div><div class="k">期限切れ</div><div class="v" style="color:var(--red)">${c.overdue}</div></div><div><div class="k">今日が期限</div><div class="v" style="color:var(--amber)">${c.today}</div></div>
      <div><div class="k">確認待ち</div><div class="v">${c.review}</div></div><div><div class="k">今週完了</div><div class="v" style="color:var(--green)">${c.doneWeek}</div></div><div><div class="k">リマインド</div><div class="v" style="color:var(--sub)">${c.remind}</div></div>
    </div>
    ${mem.length ? `<div style="border-top:1px solid #ECEEF2;margin-top:12px;padding-top:8px">${mem.map(([n, v]) => `<div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 0"><span>${esc(n)}</span><span>${v.open}件${v.overdue ? ` ・ <span class="red">期限切れ ${v.overdue}</span>` : ''}</span></div>`).join('')}</div>` : ''}
    <div class="small" style="margin-top:8px">${c.latestReport ? '最新の週次報告：' + md(c.latestReport) : '週次報告はまだありません'} ・ リマインドは件数から外しています</div></section>`;
}

function viewConnect() {
  return `<div class="wrap">
    <div class="head"><div><div class="eyebrow">設定</div><h1>Google・AI連携</h1></div></div>
    <section class="box main"><h2>Google（Gmail・ドライブ・スプシ）</h2><p class="na" style="margin:0"><b class="green">連携済み</b>　このボードを開いたときの承認で、${esc(me().email)} の Gmail・ドライブ・スプシを使えるようになっています。メールはこのアカウントから送られます。</p></section>
    <section class="box"><h2>ドライブの議事録・Gmailの返信を取り込む</h2>
      <p class="na">ボードを開くたびに（15分に1回まで）自動で確認します。</p>
      <ul class="na" style="margin:0 0 10px;padding-left:20px;line-height:1.8">
        <li><b>ドライブ</b>：直近14日に更新された Google ドキュメントのうち、名前に「議事録」「Gemini」「メモ」「文字起こし」「Notes」が入っているもの。名前か本文の頭に案件の社名があれば、その案件に付けます。スプシの「商談議事録」が空なら本文を入れ、AI が次回アクションを提案します。</li>
        <li><b>Gmail</b>：受信トレイ（直近7日）のうち、案件の会社のアドレス・ドメインから来たメール。「受信」に出ます。</li></ul>
      <div class="tools"><button type="button" class="btn p" data-act="sync" ${S.syncing ? 'disabled' : ''}>${S.syncing ? '確認中…' : '今すぐ取り込む'}</button><span class="small">${DATA.sync && DATA.sync.at ? `前回 ${md(ymd(new Date(DATA.sync.at)))} ${new Date(DATA.sync.at).getHours()}:${pad(new Date(DATA.sync.at).getMinutes())}` : 'まだ取り込んでいません'}</span></div></section>
    <section class="box"><h2>メールの書き方を覚える</h2>
      <p class="na">送信済みメール（社外あて・最近90日の数件）から書き方の特徴をまとめて覚え、下書きをその書き方で作ります。メールの本文は保存しません。</p>
      <div class="tools"><button type="button" class="btn p" data-act="style">${me().styled ? '覚え直す' : '書き方を覚える'}</button><span class="small">${me().styled ? '覚えた書き方で下書きを作っています' : 'まだ覚えていません'}</span></div></section>
    <section class="box"><h2>スプシへの自動入力</h2>
      <label class="ck"><input type="checkbox" data-chg="autofill" ${me().autoFill !== false ? 'checked' : ''}>議事録などからスプシ（商談議事録）に自動で書き込む</label>
      <p class="small" style="margin:8px 0 0">オフにすると、ドライブの議事録はリンクを付けるだけになり、スプシには自分で入力できます（AI の提案の自動採用も止まります）。自分の分だけに効きます。</p></section>
    <section class="box"><h2>期限切れの追いかけメールを AI が下書き</h2>
      <label class="ck"><input type="checkbox" data-chg="aidraft" ${me().aiDraft !== false ? 'checked' : ''}>期限切れの次回アクション（架電・連絡／返事待ち／日程調整／資料送付）の追いかけメールを、毎日1回 Gmail に下書きする</label>
      <p class="small" style="margin:8px 0 0">送信はしません。下書きができたら「今日やること」に出ます。${me().slack ? 'Slack にも知らせます。' : 'Slack への通知は、通知先の設定がまだのため止まっています。'}</p></section>
    <section class="box"><h2>AI の提案の扱い</h2>
      <label class="ck"><input type="checkbox" data-chg="auto" ${me().auto ? 'checked' : ''}>議事録からの提案を自動で採用する（自分の案件だけ）</label>
      <p class="small" style="margin:8px 0 0">オフのときは「今日やること」に提案が出て、採用・不採用を自分で選びます。</p></section>
    <section class="box"><h2>使っている AI とつなぐ（MCP）</h2>
      <p class="na" style="margin:0 0 10px">Claude・ChatGPT から、このボードの案件や数字を聞けます（読むだけ。書き込みはしません）。${mcpBadge()}</p>
      <div class="tools" style="margin-bottom:10px"><input type="text" id="mcp-url" readonly value="${MCP_URL}" style="flex:1 1 320px;font-family:monospace" aria-label="コネクタに追加する URL" onclick="this.select()"><button type="button" class="btn" data-act="mcp-copy">URL をコピー</button></div>
      <ul class="na" style="margin:0;padding-left:20px;line-height:1.8">
        <li><b>Claude</b>：設定 → コネクタ → カスタムコネクタを追加 → 上の URL を貼る →「連携」を押して、writeup.co.jp の Google アカウントでログイン</li>
        <li><b>ChatGPT</b>：設定 → コネクタ（アプリ）から MCP サーバーとして URL を追加（プランや管理者の設定によっては使えません）</li>
        <li>聞けること：今日やること／社名で案件を探す／案件の詳細（議事録・経緯・返信）／ヨミ別×担当別の一覧／定量（日・週・月）／セミナー（日・週・月）</li>
        <li>見えるのは、ログインした人がスプシで見られる内容だけです。</li></ul></section>
    <section class="box"><h2>通知</h2><p class="na" style="margin:0">Slack への通知は<b>アドレスエラーだけ</b>です。期限や未記入はこのボードの「今日やること」に出ます。</p></section>
  </div>`;
}

function mailModal() {
  const m = S.mail; if (!m) return '';
  return `<div class="modal-bg" data-act="mail-bg"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mm">
    <h2 id="mm">${m.kind === 'thanks' ? 'お礼メールを確認して送信' : '追いかけメール'}</h2>
    <div class="tools" style="align-items:flex-end;gap:8px"><label class="field" style="flex:1;margin:0">ひな形<select data-chg="mailtpl">${tplOptions(m)}</select></label>
      ${!m.loading && m.by === 'tpl' && me().llm ? '<button type="button" class="btn" data-act="mail-ai">AI で [ ] を議事録から埋める</button>' : ''}</div>
    <div class="small" style="margin-top:4px">${DATA.tplUrl ? `<a href="${esc(DATA.tplUrl)}" target="_blank" rel="noopener">ひな形を追加・直す（スプシ「商談メールひな形」）</a>` : 'スプシに「商談メールひな形」シートを作ると、自分のひな形を選べます'}</div>
    ${m.loading ? '<p class="na">下書きを作っています…</p>' : `<div class="small">${m.by === 'tpl' ? `ひな形から作った下書きです。<b>[ ]</b> のところを埋めてください。` : m.by === 'template' ? '定型文の下書きです（AI の設定があると、議事録とあなたの書き方で作ります）。' : '議事録とあなたの書き方から作った下書きです。'}自由に直してから送ってください。</div>
    <label class="field">宛先<input type="text" id="mail-to" value="${esc(m.to)}" placeholder="name@example.co.jp"></label>
    <label class="field">件名<input type="text" id="mail-sub" value="${esc(m.subject)}"></label>
    <label class="field">本文<textarea id="mail-body">${esc(m.body)}</textarea></label>
    <label class="ck"><input type="checkbox" id="mail-next" checked>送ったあと「返信の確認」を次回アクションにする（${md(addBiz(TODAY, 3))}）</label>
    <div class="small">送信元：${esc(me().email)}。届かなかったときだけ Slack とボードに通知します。</div>`}
    <div class="tools" style="justify-content:flex-end"><button type="button" class="btn" data-act="mail-cancel">やめる</button>${m.loading ? '' : '<button type="button" class="btn p" data-act="mail-send">送信する</button>'}</div>
  </div></div>`;
}
function copyModal() {
  if (!S.copy) return '';
  return `<div class="modal-bg" data-act="copy-bg"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="cm">
    <h2 id="cm">日報用の数字</h2><textarea id="copy-text" style="min-height:220px">${esc(S.copy)}</textarea>
    <div class="tools" style="justify-content:flex-end"><button type="button" class="btn" data-act="copy-close">閉じる</button><button type="button" class="btn p" data-act="copy-do">コピー</button></div></div></div>`;
}
function namePicker() {
  const opts = (DATA.members.length ? DATA.members : ['金﨑', '小池', '相原', 'アルバイト']).map(n => `<button type="button" class="btn" data-act="pick" data-n="${esc(n)}">${esc(n)}</button>`).join('');
  return `<main style="padding:40px"><div class="wrap" style="max-width:560px"><h1>はじめに</h1><p class="na">${esc(me().email)} はまだ名簿にありません。スプシでの担当名を選んでください（あとから管理者が名簿に登録できます）。</p><div class="tools">${opts}</div></div></main>`;
}

function render() {
  try { renderMain(); }
  catch (e) {
    reportBug('render', e, S.view);
    $('app').innerHTML = `<main style="padding:40px"><h1>画面を表示できませんでした</h1><p class="na">管理者に自動で知らせました。「もう一度」を押すか、ページを読み込み直してください。</p><p class="small">${esc(String(e && e.message || e))}</p><button type="button" class="btn p" data-act="reload">もう一度</button> <button type="button" class="btn" data-act="nav" data-v="today">今日やることへ</button></main>`;
  }
}
function renderMain() {
  const app = $('app');
  if (S.loading && !DATA) { app.innerHTML = `<main style="padding:40px" class="na">スプシを読み込んでいます…${S.slow ? '<p class="small amber">いつもより時間がかかっています。もう少し待っても変わらなければ、ページを読み込み直してください（管理者に自動で知らせました）。</p>' : ''}</main>`; return; }
  if (S.error && !DATA) { app.innerHTML = `<main style="padding:40px"><h1>読み込めませんでした</h1><p class="na">${esc(S.error)}</p><p class="small">管理者に自動で知らせました。少し待って「もう一度」を押してください。</p><button type="button" class="btn p" data-act="reload">もう一度</button></main>`; return; }
  if (!me().name && !me().admin && !isBoss()) { app.innerHTML = namePicker(); return; }
  if (me().admin && S.viewAs === null && !me().name) { S.viewAs = ''; if (S.view === 'today' && !(window.__GAS && window.__GAS.view)) S.view = isBoss() ? 'boss' : 'admin'; }
  if (S.view === 'admin' && !me().admin) S.view = canBoss() ? 'boss' : 'today';
  if (S.view === 'boss' && !canBoss()) S.view = 'today';
  const v = { today: viewToday, board: viewBoard, detail: viewDetail, inbox: viewInbox, teiryo: viewTeiryo, seminar: viewSeminar, admin: viewAdmin, boss: viewBoss, bulk: viewBulk, connect: viewConnect }[S.view] || viewToday;
  app.innerHTML = `<div class="layout">${nav()}<main>${v()}${S.error ? `<p class="red small">${esc(S.error)}</p>` : ''}</main></div>${mailModal()}${copyModal()}`;
}

// ───── 操作 ─────
function openDeal(id) { if (S.view !== 'detail') S.prev = S.view; S.view = 'detail'; S.detail = id; window.scrollTo(0, 0); }
const dealReq = (d, extra) => Object.assign({ op: 'deal', row: d.id, company: d.company }, extra);
const savedMsg = r => r && r.auto ? `日付が空なので ${md(r.due)} にしました。スプシにも入りました` : '保存しました。スプシにも入りました';

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const a = t.dataset.act;
  if ((a === 'mail-bg' || a === 'copy-bg') && e.target !== t) return;
  const d = t.dataset.id ? find(+t.dataset.id) : null;
  switch (a) {
    case 'reload': reload(); return;
    case 'pick': act({ op: 'setName', name: t.dataset.n }, 'よろしくお願いします'); return;
    case 'nav': S.view = t.dataset.v; S.editDue = null; window.scrollTo(0, 0); break;
    case 'bulk-kind': S.bulk.kind = t.dataset.k; S.bulk.tpl = null; S.bulk.confirm = false; break;
    case 'bulk-confirm': S.bulk.confirm = true; break;
    case 'bulk-cancel': S.bulk.confirm = false; break;
    case 'bulk-test': case 'bulk-send': {
      const B = S.bulk, tl = bulkTpls(B.kind), tp = tl.find(x => String(x.id) === String(B.tpl)) || tl[0];
      const pick = bulkRows(B.kind).filter(p => !p.why && !B.off[p.row]), test = a === 'bulk-test';
      if (!tp || !pick.length) return;
      B.confirm = false;
      act({ op: 'bulkSend', kind: B.kind, tpl: tp.id, test, rows: pick.map(p => ({ row: p.row, email: p.email })) },
        r => test ? `テストを ${r.from} から自分あてに送りました。Gmail で確かめてください` : `${r.sent}件送りました${r.skipped.length ? `（送らなかった ${r.skipped.length}件：${[...new Set(r.skipped.map(x => x.why))].join('・')}）` : ''}`);
      return;
    }
    case 'boss-owner': S.view = 'board'; S.ownerFilter = t.dataset.n; S.kindFilter = ''; S.onlyOverdue = S.onlyBlank = false; window.scrollTo(0, 0); break;
    case 'open': openDeal(+t.dataset.id); break;
    case 'back': S.view = S.prev || 'board'; break;
    case 'editdue': S.editDue = S.editDue === d.id ? null : d.id; break;
    case 'done': act({ op: 'complete', row: d.id, company: d.company }, '完了にしました。次にやることを書いてください'); return;
    case 'savena': act(dealReq(d, { na: $('na-' + d.id).value, due: $('due-' + d.id).value }), savedMsg); return;
    case 'dsave': act(dealReq(d, { na: $('dna').value, due: $('ddue').value }), savedMsg); return;
    case 'ddone': act({ op: 'complete', row: d.id, company: d.company }, '完了にしました。次にやることを書いてください'); return;
    case 'propose': act({ op: 'propose', row: d.id, company: d.company }, 'AI の提案を作りました'); return;
    case 'week': S.week = +t.dataset.w; break;
    case 'f-over': S.onlyOverdue = !S.onlyOverdue; break;
    case 'f-blank': S.onlyBlank = !S.onlyBlank; break;
    case 'notice-done': act({ op: 'notice', id: t.dataset.n }, '確認済みにしました'); return;
    case 'p-adopt': act({ op: 'proposal', id: t.dataset.p, action: 'adopt' }, '採用しました。スプシにも入りました'); return;
    case 'p-reject': act({ op: 'proposal', id: t.dataset.p, action: 'reject' }, '不採用にしました'); return;
    case 'p-edit': { const p = DATA.proposals.find(x => x.id === t.dataset.p); DATA.proposals = DATA.proposals.filter(x => x !== p);
      api({ op: 'proposal', id: p.id, action: 'reject' }).catch(() => {});   // 直して使うので、提案そのものは閉じる
      openDeal(p.dealId); render(); $('dna').value = p.text; $('ddue').value = p.due; $('dna').focus(); toast('内容を直して「保存」を押してください'); return; }
    case 'mail-new': {
      const kind = t.dataset.kind;
      const tk = tplKind(d, kind), tp = pickTpl(me().name, tk);
      S.mail = { dealId: d.id, kind, tk, to: d.email || '', subject: '', body: '', loading: true, tpl: tp ? tp.id : 'ai' };
      if (tp) { mailFromTpl(tp.id); render(); } else mailFromAi(false);
      return;
    }
    case 'mail-ai': mailFromAi(true); return;
    case 'mail-bg': case 'mail-cancel': S.mail = null; break;
    case 'mail-send': {
      const m = S.mail, dd = find(m.dealId);
      const req = { op: 'mail', row: dd.id, company: dd.company, kind: m.kind, to: $('mail-to').value.trim(), subject: $('mail-sub').value.trim(), body: $('mail-body').value, next: $('mail-next').checked };
      if (!req.to || !req.subject || !req.body.trim()) { toast('宛先・件名・本文を入れてください'); return; }
      S.mail = null; render();
      act(req, r => r && r.bounce ? 'アドレスエラー：宛先の形が正しくないため送れませんでした。Slack に通知しました' : `${dd.company} にメールを送りました`); return;
    }
    case 't-save': act({ op: 'activity', as: who(), calls: $('t-call').value, conn: $('t-conn').value, shu: $('t-shu').value, meet: $('t-meet').value, docs: $('t-doc').value }, '保存しました。スプシ「活動入力」にも入りました'); return;
    case 'report': { const x = actOn(TODAY);
      S.copy = `【${md(TODAY)}（${wd(TODAY)}） セルコン 日報の数字】\n架電：${x[0]}件\n通電：${x[1]}件（通電率 ${x[0] ? pct(x[1], x[0]) : '—'}）\nセミナー集客：${appsOn(TODAY)}件\nセミナー参加：${attendOn(TODAY)}名\n商談アポ獲得：${apoOn(TODAY)}件\n資料送付：${x[3]}件`; break; }
    case 'copy-bg': case 'copy-close': S.copy = null; break;
    case 'copy-do': { const ta = $('copy-text'); ta.select(); const done = () => toast('コピーしました');
      try { navigator.clipboard.writeText(ta.value).then(done, () => { document.execCommand('copy'); done(); }); } catch (_) { document.execCommand('copy'); done(); } return; }
    case 'sem': S.semFilter = t.dataset.k; break;
    case 'semunit': S.semUnit = t.dataset.k; break;
    case 'sem-open': S.semOpen = S.semOpen === t.dataset.k ? null : t.dataset.k; break;
    case 'style': act({ op: 'learnStyle' }, '書き方を覚えました。次の下書きから使います'); return;
    case 'sync': syncNow(true); return;
    case 'kind': S.kindFilter = t.dataset.k || ''; break;
    case 'only-top': S.onlyTop = !S.onlyTop; break;
    case 'aid-done': act({ op: 'aiDraftDone', id: t.dataset.n, sent: !!t.dataset.s }, t.dataset.s ? '送ったことにしました' : '下書きを不要にしました（Gmail の下書きは残っているので、要らなければ消してください）'); return;
    case 'aid-make': S.aiMaking = true; render(); api({ op: 'aiDrafts' }).then(r => { S.aiMaking = false; toast(r.made ? `下書きを ${r.made} 件作りました。Gmail の下書きを確認してください` + (me().slack ? '（Slack にも知らせました）' : '') : (r.noMail && r.noMail.length ? '宛先のメールが分からず作れませんでした：' + r.noMail.slice(0, 3).join('、') : '作れる案件がありませんでした（同じ案件は5日に1回まで）')); return reload(true); }).catch(e => { S.aiMaking = false; render(); toast('作れませんでした：' + String(e.message || e).replace(/^Error: /, '')); }); return;
    case 'mem-add': memRead(); S.mem.list.push({ name: '', email: '', admin: false, saved: false }); break;
    case 'mem-invite': { memRead(); const x = S.mem.list[+t.dataset.n]; act({ op: 'invite', email: x.email, name: x.name }, `${x.name || x.email} さんに招待メールを送りました`); return; }
    case 'mem-url': { const u = DATA.appUrl; try { navigator.clipboard.writeText(u).then(() => toast('ボードの URL をコピーしました'), () => toast(u)); } catch (_) { toast(u); } return; }
    case 'mem-del': memRead(); S.mem.list.splice(+t.dataset.n, 1); break;
    case 'mem-save': memRead(); api({ op: 'members', action: 'save', list: S.mem.list }).then(r => { S.mem = { list: r.list }; toast('メンバーを保存しました'); reload(true); }).catch(e => toast('保存できませんでした：' + String(e.message || e).replace(/^Error: /, ''))); return;
    case 'thanks-done': act({ op: 'thanksDone', row: d.id, company: d.company }, `${d.company} のお礼メールを送信済みにしました`); return;
    case 'mcp-copy': { const el = $('mcp-url'); el.select(); try { navigator.clipboard.writeText(MCP_URL).then(() => toast('URL をコピーしました'), () => { document.execCommand('copy'); toast('URL をコピーしました'); }); } catch (_) { document.execCommand('copy'); toast('URL をコピーしました'); } return; }
    case 'take': act(dealReq(d, { owner: me().name }), `${d.company} を自分の担当にしました。スプシにも入りました`); return;
    case 'in-next': act({ op: 'inbox', id: t.dataset.n, action: 'next' }, '次回アクションを「返信に対応」（今日）にしました。スプシにも入りました'); return;
    case 'in-ignore': act({ op: 'inbox', id: t.dataset.n, action: 'ignore' }, '受信から外しました（この案件とは関係ないメール）'); return;
    case 'in-done': act({ op: 'inbox', id: t.dataset.n, action: 'done' }, '対応済みにしました'); return;
  }
  render();
});
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.chg;
  if (t.dataset.bulk && S.bulk) { if (t.checked) delete S.bulk.off[t.dataset.bulk]; else S.bulk.off[t.dataset.bulk] = 1; S.bulk.confirm = false; render(); return; }
  if (!k) return;
  const d = t.dataset.id ? find(+t.dataset.id) : null;
  if (k === 'owner') { S.ownerFilter = t.value; render(); }
  if (k === 'kind') { S.kindFilter = t.value; render(); }
  if (k === 'bulkfrom') { S.bulk.from = t.value || addDays(TODAY, -7); S.bulk.confirm = false; render(); return; }
  if (k === 'bulktpl') { S.bulk.tpl = t.value; render(); return; }
  if (k === 'mailtpl' && S.mail) { const keep = { to: $('mail-to') ? $('mail-to').value : S.mail.to }; if (t.value === 'ai') mailFromAi(false); else { mailFromTpl(t.value); Object.assign(S.mail, keep); render(); } return; }
  if (k === 'downer') { const dd = find(+t.dataset.id); if (t.value && dd) act(dealReq(dd, { owner: t.value }), `担当を ${t.value} にしました。スプシにも入りました`); return; }
  if (k === 'viewas') { S.viewAs = t.value; S.ownerFilter = 'me'; render(); }
  if (k === 'due') { S.editDue = null; act(dealReq(d, { due: t.value }), `期限を ${md(t.value)} にしました`); }
  if (k === 'rank' && t.value) act(dealReq(d, { yomi: t.value }), `ヨミを「${t.value}」にしました。スプシにも入りました`);
  if (k === 'aidraft') act({ op: 'aiDraftOn', on: t.checked }, t.checked ? 'AI の下書きをオンにしました' : 'AI の下書きをオフにしました');
  if (k === 'autofill') act({ op: 'autoFill', on: t.checked }, t.checked ? 'スプシへの自動入力をオンにしました' : 'スプシへの自動入力をオフにしました。スプシは自分で入力できます');
  if (k === 'auto') act({ op: 'auto', on: t.checked }, t.checked ? '自動採用をオンにしました' : '自動採用をオフにしました');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (S.mail || S.copy)) { S.mail = null; S.copy = null; render(); } });
let dragId = null;
document.addEventListener('dragstart', e => { const c = e.target.closest('[data-drag]'); if (c) { dragId = +c.dataset.drag; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(dragId)); } });
document.addEventListener('dragover', e => { const col = e.target.closest('[data-drop]'); if (col && dragId) { e.preventDefault(); document.querySelectorAll('.col.over').forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
document.addEventListener('dragleave', e => { const col = e.target.closest('[data-drop]'); if (col && !col.contains(e.relatedTarget)) col.classList.remove('over'); });
document.addEventListener('drop', e => { const col = e.target.closest('[data-drop]'); if (col && dragId) { e.preventDefault(); const map = { A: 'Aヨミ', B: 'Bヨミ', C: 'Cヨミ', other: '長期ヨミ' }; const dd = find(dragId); dragId = null; document.querySelectorAll('.col.over').forEach(x => x.classList.remove('over'));
  if (!(col.dataset.drop === 'other' && COLS[3].ranks.includes(dd.rank)) && !COLS.find(c => c.key === col.dataset.drop).ranks.includes(dd.rank)) act(dealReq(dd, { yomi: map[col.dataset.drop] }), `ヨミを「${map[col.dataset.drop]}」にしました。スプシにも入りました`); } });
document.addEventListener('dragend', () => { dragId = null; document.querySelectorAll('.col.over').forEach(x => x.classList.remove('over')); });

reload().then(() => { if (DATA) syncNow(false); });

